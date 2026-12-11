IF OBJECT_ID('dbo.spReport_Sales_Vs_Target_New', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReport_Sales_Vs_Target_New];
GO

CREATE PROCEDURE [dbo].[spReport_Sales_Vs_Target_New]      
(
 @pUserId numeric (18,0)
,@pFromDate date
,@pToDate Date
,@pReportGroupBy varchar (100)
,@pParameterString varchar (Max)
,@pFilter varchar (100)
)
As
Begin
	
		--Set @pUserId=(Case when @pParameterString='' then @pUserId 
		--else  convert(numeric(18,0),@pParameterString) end)
		
		Create Table #TempTeamUser
		(
		 UserId int
		,ReportingToId int
		,DesignationName varchar (50)
		,Level int
		)
		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

		Create Table #TempUserMaster
		(
		 AutoId int identity (1,1)
		,ERPEmployeeId numeric (18,0)
		,UserId numeric (18,0)
		,UserName varchar (100)
		,Level int
		)
		Insert Into #TempUserMaster 
		Select ERPEmployeeId,U.UserId,AM.FirstName+' '+AM.LastName as UserName,U.Level From tblUsers AM 
		Inner Join #TempTeamUser U on AM.UserId=U.UserId 
		Where U.Level<=2--Convert(numeric(18,0),'0'+Replace(@pReportGroupBy,'LEVEL-',''))
		

		Create Table #TempSubTeamUser
		(
		 UserId int
		,ReportingToId int
		,DesignationName varchar (50)
		,Level int
		)

		Create Table #TempSubUserMaster
		(
		 AutoId int identity (1,1)
		,ERPEmployeeId numeric (18,0)
		,UserId numeric (18,0)
		,UserName varchar (100)
		,Level int
		)
		
		Declare @StartId int=1
		DEclare @EndId int=(Select Count(1) From #TempUserMaster) 

		Declare @UserName varchar (100)
		Declare @ERPEmployeeId numeric (18,0)
		Declare @Level int
		Declare @DrillDownFlag int


		Declare @SubStartId int
		Declare @SubEndId int
		Declare @UserId int

		Declare @SQLQuery varchar (Max)

		Create Table #TempResult
		(
			 ReportToUserName varchar (100)
			,ReportToUserId numeric (18,0)
			,SalesQty numeric (18,2)
			,TargetQty numeric (18,2)
			,PendingTarget numeric (18,2)
			,AchievePer numeric (18,2)
			,ExecutiveId numeric (18,0)
			,ExecutiveName varchar (100)
			,Branch varchar (100)
			,Size varchar (100)
			,Level int
			,DrillDownFlag int
		)
		While @StartId<=@EndId
		Begin

			Select @UserId=UserId,@UserName=UserName,@ERPEmployeeId=ERPEmployeeId,@Level=Level From #TempUserMaster where AutoId=@StartId

			Truncate Table #TempSubTeamUser

			Insert into #TempSubTeamUser (UserId,ReportingToId,DesignationName,Level)
			Exec ETSSP_GetTopToBottomHierarchyWiseUserList @UserId
			
			Truncate Table #TempSubUserMaster

			Insert Into #TempSubUserMaster 
			Select ERPEmployeeId,U.UserId,AM.FirstName+' '+AM.LastName as UserName,U.Level From tblUsers AM 
			Inner Join #TempSubTeamUser U on AM.UserId=U.UserId 

			Select  @DrillDownFlag=(Case when Isnull(Max(Level),0)>1 Then 1 Else 0 End) From #TempSubTeamUser
		
			Set @SQLQuery='
			Insert into #TempResult	
			Select 
				 '''+@UserName+''' as ReportToUserName
				,'+Convert(varchar(20),@UserId)+' as ReportToUserId
				,sum(v.quantity) as SalesQty
				,sum(v.ProjectionQty) as TargetQty
				,sum(v.quantity)-sum(v.ProjectionQty) as PendingTarget
				,Cast((case when sum(v.quantity)>0 and sum(v.ProjectionQty)>0 then (sum(v.quantity)/sum(v.ProjectionQty))*100 else 0 end) as numeric (18,2)) as AchievePer
				,v.RepresentativeAccountMasterId
				,v.Executive,v.branch,v.Itg_Size
				,'+Convert(varchar(20),@Level)+' as Level
				,'+Convert(varchar(20),@DrillDownFlag)+' as DrillDownFlag
			From FFMSReports..rpt_tblSalesTargetnew V
			WHERE 
			V.RepresentativeAccountMasterId in (Select ERPEmployeeId From #TempSubUserMaster)
			and Convert(date,V.FromDate)>='''+Convert(varchar(20),@pFromDate)+''' 
			and Convert(date,V.ToDate)<='''+Convert(varchar(20),@pToDate)+''' 
				
			Group by
			 V.RepresentativeAccountMasterId
			,V.Executive,V.branch,V.Itg_Size
			'
			Print (@SQLQuery)
			Exec  (@SQLQuery)

			--Set @SubStartId=1
			--Set @SubEndId=(Select count(1) From #TempSubUserMaster)
			
			--While @SubStartId<=@SubEndId
			--Begin 
				
			--	Select @ERPEmployeeId=ERPEmployeeId From #TempSubUserMaster where AutoId=@SubStartId

			--	Set @SQLQuery='
			--	Insert into #TempResult	
			--	Select 
			--		 '''+@UserName+''' as ReportToUserName
			--		,'+Convert(varchar(20),@UserId)+' as ReportToUserId
			--		,sum(SI.TargetAmt) as TargetAmt
			--		,sum(SI.CollectionAmt) as CollectionAmt
			--		,sum(SI.TargetAmt-SI.CollectionAmt) as PendingAmt
			--		,Cast((case when sum(SI.TargetAmt)>0 and sum(SI.CollectionAmt)>0 then (sum(SI.CollectionAmt)/sum(SI.TargetAmt))*100 else 0 end) as numeric (18,2)) as AchievePer
			--		,SI.ExecutiveId
			--		,SI.ExecutiveName
			--		,'+Convert(varchar(20),@Level)+' as Level
			--	From FFMSReports..rpt_tblCollectionTarget SI
			--	WHERE 
			--	SI.ExecutiveId='+Convert(varchar(20),@ERPEmployeeId)+' 
			--	and Convert(date,si.DocumentDate)>='''+Convert(varchar(20),@pFromDate)+''' 
			--	and Convert(date,si.DocumentDate)<='''+Convert(varchar(20),@pToDate)+''' 
			--	Group by
			--	 SI.ExecutiveId
			--	,SI.ExecutiveName
			--	'
			--	Print (@SQLQuery)
			--	Exec  (@SQLQuery)

			--	Set @SubStartId=@SubStartId+1

			--End

			Set @StartId=@StartId+1

		End
		if @pReportGroupBy='None'
		begin
		Select 
			 '' as TableName
			,0 as ReferenceId
			,upper(SI.ReportToUserName) as Column1
			,'Total Target: '+Convert(varchar(20),cast(sum(SI.TargetQty)as int))+' | Total Sales: '+Convert(varchar(20),cast(sum(SI.SalesQty)as int))+'' as Column2
			,'Pending Target :  ' + convert(varchar(20),cast(sum(SI.TargetQty-SI.SalesQty)as int)) as Value1
			,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(SI.TargetQty)>0 and sum(SI.SalesQty)>0 then (sum(SI.SalesQty)/sum(SI.TargetQty))*100 else 0 end)as int)) as Value2
			,case when DrillDownFlag=0 then 'Branch' else 'None' end as ReportGroupBy
			,'None' as BackReportGroupBy
			,ReportToUserId as ParameterString	
			,'' as BackParameterString	
			, case when DrillDownFlag=0 then 1 else DrillDownFlag end  AS DrillDownFlag
			,0 AS ReportViewFlag
			,'None' as Filter
			,0 as PopUpScreenFlag
			,0 as ERPEmployeeId
		From #TempResult as SI
		Where SI.Level=(Case When @pParameterString='' Then 1 Else 2 end) ---and @pReportGroupBy='None'
		Group by 
			 SI.ReportToUserName
			,SI.ReportToUserId
			,SI.DrillDownFlag
	end
if @pReportGroupBy='Branch'
	begin
		Select 
			 '' as TableName
			,0 as ReferenceId
			, si.Branch as Column1
			,'Total Target: '+Convert(varchar(20),cast(sum(SI.TargetQty)as int))+' | Total Sales: '+Convert(varchar(20),cast(sum(SI.SalesQty)as int))+'' as Column2
			,'Pending Target :  ' + convert(varchar(20),cast(sum(SI.TargetQty-SI.SalesQty)as int)) as Value1
			,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(SI.TargetQty)>0 and sum(SI.SalesQty)>0 then (sum(SI.SalesQty)/sum(SI.TargetQty))*100 else 0 end)as int)) as Value2
			,'Size' as ReportGroupBy
			,'Branch' as BackReportGroupBy
			,'V.branch='''+si.Branch+'''' as ParameterString	
			,ReportToUserId as BackParameterString	
			, 1  AS DrillDownFlag
			,0 AS ReportViewFlag
			,'None' as Filter
			,0 as PopUpScreenFlag
			,0 as ERPEmployeeId
		From #TempResult as SI
		--Where  @pReportGroupBy='Branch'
		Group by 
			 SI.ReportToUserName,si.Branch
			,SI.ReportToUserId
			,SI.DrillDownFlag
 end
if @pReportGroupBy='Size'
begin
		Select 
			 '' as TableName
			,0 as ReferenceId
			, si.Size + ' - ' +si.Branch as Column1
			,'Total Target: '+Convert(varchar(20),cast(sum(SI.TargetQty)as int))+' | Total Sales: '+Convert(varchar(20),cast(sum(SI.SalesQty)as int))+'' as Column2
			,'Pending Target :  ' + convert(varchar(20),cast(sum(SI.TargetQty-SI.SalesQty)as int)) as Value1
			,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(SI.TargetQty)>0 and sum(SI.SalesQty)>0 then (sum(SI.SalesQty)/sum(SI.TargetQty))*100 else 0 end)as int)) as Value2
			,'Branch' as ReportGroupBy
			,'Size' as BackReportGroupBy
			,'V.branch='''+si.Branch+''' and V.Itg_Size='''+si.Size+'''' as ParameterString	
			,'V.branch='''+si.Branch+''''  as BackParameterString	
			, 1  AS DrillDownFlag
			,0 AS ReportViewFlag
			,'None' as Filter
			,0 as PopUpScreenFlag
			,0 as ERPEmployeeId
		From #TempResult as SI
		Where  @pReportGroupBy='Size'
		Group by 
			 SI.ReportToUserName,si.Branch,si.Size
			,SI.ReportToUserId
			,SI.DrillDownFlag
			 
end
/*
If (@pReportGroupBy='Level-1' or @pReportGroupBy='None')
Begin

			Select 
				 '' as TableName
				,0 as ReferenceId
				,upper(SI.ReportToUserName) as Column1
				,'Total Target: '+Convert(varchar(20),cast(sum(SI.TargetQty)as int))+' | Total Sales: '+Convert(varchar(20),cast(sum(SI.SalesQty)as int))+'' as Column2
			,'Pending Target :  ' + convert(varchar(20),cast(sum(SI.TargetQty-SI.SalesQty)as int)) as Value1
			,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(SI.TargetQty)>0 and sum(SI.SalesQty)>0 then (sum(SI.SalesQty)/sum(SI.TargetQty))*100 else 0 end)as int)) as Value2
				,'Level-2' as ReportGroupBy
				,@pReportGroupBy as BackReportGroupBy
				,ReportToUserId as ParameterString	
				,'' as BackParameterString	
				,1 AS DrillDownFlag
				,0 AS ReportViewFlag
				,'None' as Filter
				,0 as PopUpScreenFlag
				,0 as ERPEmployeeId
			From #TempResult as SI
			Where SI.Level=1
			Group by 
			 SI.ReportToUserName
			,SI.ReportToUserId
			
End
Else If @pReportGroupBy='Level-2'
Begin

			Select 
				 '' as TableName
				,0 as ReferenceId
				,upper(SI.ReportToUserName) as Column1
				,'Total Target: '+Convert(varchar(20),cast(sum(SI.TargetQty)as int))+' | Total Sales: '+Convert(varchar(20),cast(sum(SI.SalesQty)as int))+'' as Column2
			,'Pending Target :  ' + convert(varchar(20),cast(sum(SI.TargetQty-SI.SalesQty)as int)) as Value1
			,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(SI.TargetQty)>0 and sum(SI.SalesQty)>0 then (sum(SI.SalesQty)/sum(SI.TargetQty))*100 else 0 end)as int)) as Value2
				,'Level-2' as ReportGroupBy
				,'Level-1' as BackReportGroupBy
				,ReportToUserId as ParameterString	
				,'' as BackParameterString	
				,1 AS DrillDownFlag
				,0 AS ReportViewFlag
				,'None' as Filter
				,0 as PopUpScreenFlag
				,0 as ERPEmployeeId
			From #TempResult as SI
			Where SI.Level=2
			Group by 
			 SI.ReportToUserName
			,SI.ReportToUserId

End
Else If @pReportGroupBy='Level-3'
Begin

			Select 
				 '' as TableName
				,0 as ReferenceId
				,upper(SI.ReportToUserName) as Column1
				,'Total Target: '+Convert(varchar(20),cast(sum(SI.TargetQty)as int))+' | Total Sales: '+Convert(varchar(20),cast(sum(SI.SalesQty)as int))+'' as Column2
			,'Pending Target :  ' + convert(varchar(20),cast(sum(SI.TargetQty-SI.SalesQty)as int)) as Value1
			,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(SI.TargetQty)>0 and sum(SI.SalesQty)>0 then (sum(SI.SalesQty)/sum(SI.TargetQty))*100 else 0 end)as int)) as Value2
				,'Level-3' as ReportGroupBy
				,'Level-2' as BackReportGroupBy
				,ReportToUserId as ParameterString	
				,'' as BackParameterString	
				,1 AS DrillDownFlag
				,0 AS ReportViewFlag
				,'None' as Filter
				,0 as PopUpScreenFlag
				,0 as ERPEmployeeId
			From #TempResult as SI
			Where SI.Level=3
			Group by 
			 SI.ReportToUserName
			,SI.ReportToUserId
		
End

Else If @pReportGroupBy='Level-4'
Begin

			Select 
				 '' as TableName
				,0 as ReferenceId
				,upper(SI.ReportToUserName) as Column1
				,'Total Target: '+Convert(varchar(20),cast(sum(SI.TargetQty)as int))+' | Total Sales: '+Convert(varchar(20),cast(sum(SI.SalesQty)as int))+'' as Column2
			,'Pending Target :  ' + convert(varchar(20),cast(sum(SI.TargetQty-SI.SalesQty)as int)) as Value1
			,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(SI.TargetQty)>0 and sum(SI.SalesQty)>0 then (sum(SI.SalesQty)/sum(SI.TargetQty))*100 else 0 end)as int)) as Value2
				,'Level-4' as ReportGroupBy
				,'Level-3' as BackReportGroupBy
				,ReportToUserId as ParameterString	
				,'' as BackParameterString	
				,1 AS DrillDownFlag
				,0 AS ReportViewFlag
				,'None' as Filter
				,0 as PopUpScreenFlag
				,0 as ERPEmployeeId
			From #TempResult as SI
			Where SI.Level=4
			Group by 
			 SI.ReportToUserName
			,SI.ReportToUserId
			
End

			
Else If @pReportGroupBy='Level-5'
Begin

			Select 
				 '' as TableName
				,0 as ReferenceId
				,upper(SI.ReportToUserName) as Column1
				,'Total Target: '+Convert(varchar(20),cast(sum(SI.TargetQty)as int))+' | Total Sales: '+Convert(varchar(20),cast(sum(SI.SalesQty)as int))+'' as Column2
			,'Pending Target :  ' + convert(varchar(20),cast(sum(SI.TargetQty-SI.SalesQty)as int)) as Value1
			,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(SI.TargetQty)>0 and sum(SI.SalesQty)>0 then (sum(SI.SalesQty)/sum(SI.TargetQty))*100 else 0 end)as int)) as Value2
				,'Level-5' as ReportGroupBy
				,'Level-4' as BackReportGroupBy
				,ReportToUserId as ParameterString	
				,'' as BackParameterString	
				,1 AS DrillDownFlag
				,0 AS ReportViewFlag
				,'None' as Filter
				,0 as PopUpScreenFlag
				,0 as ERPEmployeeId
			From #TempResult as SI
			Where SI.Level=5
			Group by 
			 SI.ReportToUserName
			,SI.ReportToUserId

End
	
Else If @pReportGroupBy='Level-6'
Begin

			Select 
				 '' as TableName
				,0 as ReferenceId
				,upper(SI.ReportToUserName) as Column1
				,'Total Target: '+Convert(varchar(20),cast(sum(SI.TargetQty)as int))+' | Total Sales: '+Convert(varchar(20),cast(sum(SI.SalesQty)as int))+'' as Column2
			,'Pending Target :  ' + convert(varchar(20),cast(sum(SI.TargetQty-SI.SalesQty)as int)) as Value1
			,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(SI.TargetQty)>0 and sum(SI.SalesQty)>0 then (sum(SI.SalesQty)/sum(SI.TargetQty))*100 else 0 end)as int)) as Value2
				,'Level-6' as ReportGroupBy
				,'Level-5' as BackReportGroupBy
				,ReportToUserId as ParameterString	
				,'' as BackParameterString	
				,1 AS DrillDownFlag
				,0 AS ReportViewFlag
				,'None' as Filter
				,0 as PopUpScreenFlag
				,0 as ERPEmployeeId
			From #TempResult as SI
			Where SI.Level=6
			Group by 
			 SI.ReportToUserName
			,SI.ReportToUserId

End
*/

			Drop Table #TempResult
			Drop Table #TempSubTeamUser
			Drop Table #TempSubUserMaster
			Drop Table #TempTeamUser
			Drop Table #TempUserMaster

End

--Exec spReport_Collection_Vs_Target '42','20230601','20230630','None','33','None'
GO

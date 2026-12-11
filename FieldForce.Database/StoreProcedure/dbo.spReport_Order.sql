IF OBJECT_ID('dbo.spReport_Order', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReport_Order];
GO

CREATE Proc [dbo].[spReport_Order]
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
		Set @pUserId=(case when @pUserId in (90,11) then 11 else @pUserId end)

		Create Table #TempTeamUser
		(
		 UserId int
		,ReportingToId int
		,DesignationName varchar (50)
		,Level int
		)
	
		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

		Create Table #TempAccountMaster
		(
		AccountMasterId numeric (18,0)
		)
		Insert into #TempAccountMaster 
		Select ERPAccountMasterId From tblAccountMaster AM
		Where 
		(@pUserId = 0 OR AM.HandledByUserId in (Select UserId From #TempTeamUser))  

		Declare @FilterWhere varchar (Max)
		Set @FilterWhere=(Case When @pFilter='None' Then '' 						   
							   Else '' End)

	Create Table #TempOS
	(
		 OrderId numeric (18,0)
		,OrderDetailsId numeric (18,0)
		,CategoryMasterId numeric (18,0)
		,CategoryName varchar (30)
		,PartyAccountMasterId numeric (18,0)
		,PartyAccountName varchar (100)
		,CityName varchar (50)
		,StateName varchar (50)
		,UserId numeric (18,0)
		,UserName varchar (100)
		,UserCityName varchar (100)
		,OrderDate date
		,ProductName varchar (100)
		,Quantity numeric (18,2)
		,Unit varchar (20)
		,Rate numeric (18,2)
		,Amount numeric (18,2)
		,Remarks varchar (500)	
		,DistributorName varchar (100)
	)
	
	Declare @SQLQuery varchar (Max)

	Set @SQLQuery='
	Insert Into #TempOS	
	SELECT 
		 SI.OrderId
		,SID.OrderDetailsId
		,SI.CategoryMasterId
		,CTM.CategoryName
		,SI.AccountMasterId as PartyAccountMasterId
		,AM.AccountName as PartyAccountName
		,City.CityName
		,SM.StateName
		,SI.CreateBy  as UserId
		,U.FirstName+'' ''+U.LastName as UserName 
		,WCM.CityName+'', ''+WSM.StateName as UserCityName
		,SI.OrderDate
		,P.ProductName
		,SID.Quantity
		,SID.Unit
		,SID.Rate
		,SID.Amount
		,SI.Remarks	
		,Isnull(AM1.AccountName,'''') as DistributorName
	FROM tblOrder SI
	Inner Join tblOrderDetails SID on SI.OrderId=SID.OrderId and SID.IsActive=1
	Inner Join tblAccountMaster AM on SI.AccountMasterId=AM.AccountMasterId
	Inner Join tblCategoryMaster CTM on SI.CategoryMasterId=CTM.CategoryMasterId
	Inner Join tblProduct P on SID.ProductId=P.ProductId
	Inner Join tblCityMaster City on AM.CityId=City.CityID
	Inner Join tblStateMaster SM on City.StateId=SM.StateId
	Inner Join tblUsers U on SI.CreateBy=U.UserId
	Inner Join tblCityMaster WCM on U.HQCityId=WCM.CityID
	Inner Join tblStateMaster WSM on WCM.StateId=WSM.StateId
	Left Join tblAccountMaster AM1 on SI.DistributorAccountMasterId=AM1.AccountMasterId
	Where
	SI.OrderDate>='''+Convert(varchar(20),@pFromDate)+''' and
	SI.OrderDate<='''+Convert(varchar(20),@pToDate)+''' and
	SI.CreateBy in (Select UserId From #TempTeamUser)
	'+(Case When len(@pParameterString)>0 Then 'and '+@pParameterString else '' end)+'
	'+(Case When len(@FilterWhere)>0 Then 'and '+@FilterWhere else '' end)+''

	Print (@SQLQuery)
	Exec  (@SQLQuery)


If @pReportGroupBy='Executive Wise'	
Begin 
	
	Select 
		 '' as TableName
		,0 as ReferenceId
		,OS.UserName as Column1
		,OS.UserCityName as Column2
		,Convert(varchar(20),sum(OS.Amount)) as Value1
		,'Rs' as Value2
		,'Party Wise' as ReportGroupBy
		,'Executive Wise' as BackReportGroupBy
		,'SI.CreateBy='+CONVERT(varchar(20),OS.UserId) as ParameterString	
		,'' as BackParameterString	
		,1 AS DrillDownFlag
		,0 AS ReportViewFlag
		,@pFilter as Filter
		,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
	 OS.UserId
	,OS.UserName
	,OS.UserCityName

End	

If @pReportGroupBy='Party Wise'	
Begin 
	
	
	Select 
		 '' as TableName
		,0 as ReferenceId
		,OS.PartyAccountName as Column1
		,OS.CityName+', '+OS.StateName as Column2
		,+Convert(varchar(20),sum(OS.Amount))+''as Value1
		,'Rs' as Value2
		,'Order Wise' as ReportGroupBy
		,'Executive Wise' as BackReportGroupBy
		,'SI.AccountMasterId='+CONVERT(varchar(20),OS.PartyAccountMasterId) as ParameterString	
		,'SI.CreateBy='+CONVERT(varchar(20),OS.UserId) as BackParameterString	
		,1 AS DrillDownFlag
		,0 AS ReportViewFlag
		,@pFilter as Filter
		,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
	 OS.UserId
	,OS.UserName
	,OS.PartyAccountName 
	,OS.CityName+', '+OS.StateName
	,OS.PartyAccountMasterId
	
End	

If @pReportGroupBy='Order Wise'	
Begin 
	
	Select 
		 '' as TableName
		,0 as ReferenceId
		,OS.OrderId
		,Convert(varchar(10),OS.OrderDate,105) as Column1
		,(Case When Isnull(OS.DistributorName,'')=OS.PartyAccountName Then 'Party: '+OS.PartyAccountName 
			   When Isnull(OS.DistributorName,'')<>'' and  Isnull(OS.DistributorName,'')<>OS.PartyAccountName Then  'Party: '+OS.PartyAccountName+' | Dist.: '+OS.DistributorName 
			   Else 'Party: '+OS.PartyAccountName 
			   end)  as Column2
		,+Convert(varchar(20),sum(OS.Amount))+''as Value1
		,'Rs' as Value2
		,'Item Wise' as ReportGroupBy
		,'Order Wise' as BackReportGroupBy
		,'SI.OrderId='+CONVERT(varchar(20),OS.OrderId) as ParameterString	
		,'SI.AccountMasterId='+CONVERT(varchar(20),OS.UserId) as BackParameterString	
		,1 AS DrillDownFlag
		,0 AS ReportViewFlag
		,@pFilter as Filter
		,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
		 OS.UserId
		,OS.UserName
		,OS.PartyAccountMasterId
		,OS.PartyAccountName
		,Convert(varchar(10),OS.OrderDate,105) 
		,OS.OrderId
		,DistributorName
		
		
		
End	

If @pReportGroupBy='Item Wise'	
Begin 
	
	Select 
		 '' as TableName
		,0 as ReferenceId
		,OS.OrderId
		,OS.OrderDetailsId
		,OS.ProductName as Column1
		,'Qty : '+Convert(varchar(20),sum(OS.Quantity))+' '+OS.Unit+' | Price : '+Convert(varchar(20),OS.Rate) as Column2
		,+Convert(varchar(20),sum(OS.Amount))+''as Value1
		,'Rs' as Value2
		,'Item Wise' as ReportGroupBy
		,'Order Wise' as BackReportGroupBy
		,'SI.OrderId='+CONVERT(varchar(20),OS.OrderId) as ParameterString	
		,'SI.OrderId='+CONVERT(varchar(20),OS.OrderId) as BackParameterString	
		,0 AS DrillDownFlag
		,0 AS ReportViewFlag
		,@pFilter as Filter
		,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
	 OS.UserId
	,OS.UserName
	,OS.PartyAccountMasterId
	,OS.PartyAccountName
	,OS.OrderId
	,OS.ProductName 
	,OS.Unit
	,OS.OrderDetailsId
	,OS.Rate
	
		
End	
		
	Drop Table #TempOS
	

End

--Exec spReport_Order 14,'20241001','20241030','Executive Wise','','None'
GO

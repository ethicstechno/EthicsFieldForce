IF OBJECT_ID('dbo.spReport_Sales_Vs_Target', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReport_Sales_Vs_Target];
GO

CREATE   PROCEDURE [dbo].[spReport_Sales_Vs_Target]      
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
	ERPEmployeeId numeric (18,0)
	)
		Insert into #TempUserMaster 
	Select ERPEmployeeId From tblUsers AM 
	Where am.IsActive=1 and 
	AM.UserId in (Select UserId From #TempTeamUser)  

		Declare @FilterWhere varchar (Max)
		Set @FilterWhere=(Case When @pFilter='None' Then '' Else '' End)

		Create Table #TempOS
		(
	TableName varchar(100) NULL,
	DivisionMasterId numeric(18, 0) NULL,
	DivisionName varchar(100) NULL,
	FromDate date NULL,
	ToDate date NULL,
	RepresentativeAccountMasterId numeric(18, 0) NULL,
	Executive varchar(100) NULL,
	Itg_Size varchar(10) NULL,
	Itg_Category varchar(100) NULL,
	quantity numeric(18, 0) NULL,
	sqftqty numeric(18, 2) NULL,
	ExtraAMt1 numeric(18, 2) NULL,
	ItemAmount numeric(18, 2) NULL,
	ProjectionQty numeric(18, 0) NULL,
	ProjectionQtysqft numeric(18, 2) NULL,
	ProjectionAmt numeric(18, 2) NULL,
	Branch varchar(100) null

		)
		Declare @SQLQuery varchar (Max)

Set @SQLQuery='
	Insert into #TempOS	
select distinct si.TableName,si.DivisionMasterId,si.DivisionName,si.FromDate,si.ToDate,si.RepresentativeAccountMasterId
,si.Executive,si.Itg_Size,si.Itg_Category,si.quantity,si.sqftqty,si.ExtraAMt1,si.ItemAmount,si.ProjectionQty,si.ProjectionQtysqft,si.ProjectionAmt,si.branch
	From FFMSReports..rpt_tblSalesTarget SI
	inner join #TempUserMaster am on si.RepresentativeAccountMasterId=am.ERPEmployeeId
	where Convert(date,si.FromDate)>='''+Convert(varchar(20),@pFromDate)+''' 
	and Convert(date,si.ToDate)<='''+Convert(varchar(20),@pToDate)+''' 
	'+(Case When len(@pParameterString)>0 Then 'and '+@pParameterString else '' end)+'
	'+(Case When len(@FilterWhere)>0 Then 'and '+@FilterWhere else '' end)+'

'

Print (@SQLQuery)
	Exec  (@SQLQuery)

If @pReportGroupBy='Executive Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,OS.Executive as Column1
	,'Target Qty: '+Convert(varchar(20),cast(sum(os.ProjectionQty)as int))+' | Sales Qty: '+Convert(varchar(20),cast(sum(os.Quantity)as int))+' ' as Column2
	,'Pending  :  ' + convert(varchar(20),cast(sum(os.ProjectionQty-os.Quantity)as int)) as Value1
	,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(os.ProjectionQty)>0 and sum(os.Quantity)>0 then (sum(os.Quantity)/sum(os.ProjectionQty))*100 else 0 end)as int)) as Value2
	,'Branch Wise' as ReportGroupBy
	,'Executive Wise' as BackReportGroupBy
	,'SI.Executive='''+OS.Executive+'''' as ParameterString	
	, '' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
	 OS.Executive
	
End	

If @pReportGroupBy='Branch Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	, os.Branch as Column1
	,'Target Qty: '+Convert(varchar(20),cast(sum(os.ProjectionQty)as int))+' | Sales Qty: '+Convert(varchar(20),cast(sum(os.Quantity)as int))+' ' as Column2
	,'Pending  :  ' + convert(varchar(20),cast(sum(os.ProjectionQty-os.Quantity)as int)) as Value1
	,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(os.ProjectionQty)>0 and sum(os.Quantity)>0 then (sum(os.Quantity)/sum(os.ProjectionQty))*100 else 0 end)as int)) as Value2
	,'Size Wise' as ReportGroupBy
	,'Branch Wise' as BackReportGroupBy
	,'SI.Executive='''+OS.Executive+''' and  SI.branch='''+os.Branch+'''' as ParameterString	
	, 'SI.Executive='''+OS.Executive+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
	 OS.Executive,os.Branch
	
End	

If @pReportGroupBy='Size Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	, os.Branch+ ' - ' + os.Itg_Size  as Column1
	,'Target Qty: '+Convert(varchar(20),cast(sum(os.ProjectionQty)as int))+' | Sales Qty: '+Convert(varchar(20),cast(sum(os.Quantity)as int))+' ' as Column2
	,'Pending  :  ' + convert(varchar(20),cast(sum(os.ProjectionQty-os.Quantity)as int)) as Value1
	,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(os.ProjectionQty)>0 and sum(os.Quantity)>0 then (sum(os.Quantity)/sum(os.ProjectionQty))*100 else 0 end)as int)) as Value2
	,'Branch Wise' as ReportGroupBy
	,'Size Wise' as BackReportGroupBy
	,'SI.Executive='''+OS.Executive+''' and  SI.branch='''+os.Branch+''' and si.Itg_Size='''+os.Itg_Size+''''  as ParameterString	
	, 'SI.Executive='''+OS.Executive+''' and  SI.branch='''+os.Branch+'''' as BackParameterString	
	,0 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
	 OS.Executive,os.Branch,os.Itg_Size
	
End	

Drop Table #TempOS

End
GO

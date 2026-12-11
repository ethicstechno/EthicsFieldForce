IF OBJECT_ID('dbo.spReport_Sales_Vs_Target_Old', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReport_Sales_Vs_Target_Old];
GO

CREATE   PROCEDURE [dbo].[spReport_Sales_Vs_Target_Old]      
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
	Where 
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
	SalesCordinationId numeric(18, 0) NULL,
	SalesCordinationName varchar(100) NULL,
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
	,ReportingToLevelId1 numeric (18,0) null 
,ReportingToLevelName1 varchar (100) null
,ReportingToLevelId2 numeric (18,0) Null
,ReportingToLevelName2 varchar (100)  Null 
,ReportingToLevelId3 numeric (18,0) Null 
,ReportingToLevelName3 varchar (100)  Null
,ReportingToLevelId4 numeric (18,0) Null 
,ReportingToLevelName4 varchar (100)  Null
,ReportingToLevelId5 numeric (18,0) Null
,ReportingToLevelName5 varchar (100)  Null
,ReportingToLevelId6 numeric (18,0) Null
,ReportingToLevelName6 varchar (100)  Null
,ReportingToLevelId7 numeric (18,0) Null
,ReportingToLevelName7 varchar (100)  Null
,ReportingToLevelId8 numeric (18,0) Null
,ReportingToLevelName8 varchar (100)  Null
,ReportingToLevelId9 numeric (18,0) Null
,ReportingToLevelName9 varchar (100)  Null
,ReportingToLevelId10 numeric (18,0) Null
,ReportingToLevelName10 varchar (100)  Null
		)
		Declare @SQLQuery varchar (Max)

Set @SQLQuery='
	Insert into #TempOS	
select distinct si.TableName,si.DivisionMasterId,si.DivisionName,si.FromDate,si.ToDate,si.RepresentativeAccountMasterId
,si.Executive,si.SalesCordinatorId,si.SalesCordinatorName,si.Itg_Size,si.Itg_Category,si.quantity,si.sqftqty,si.ExtraAMt1,si.ItemAmount,si.ProjectionQty,si.ProjectionQtysqft,si.ProjectionAmt,si.branch
,si.ReportingToLevelId1,si.ReportingToLevelName1,si.ReportingToLevelId2,si.ReportingToLevelName2,si.ReportingToLevelId3,si.ReportingToLevelName3
,si.ReportingToLevelId4,si.ReportingToLevelName4,si.ReportingToLevelId5,si.ReportingToLevelName5,si.ReportingToLevelId6,si.ReportingToLevelName6
,si.ReportingToLevelId7,si.ReportingToLevelName7,si.ReportingToLevelId8,si.ReportingToLevelName8,si.ReportingToLevelId9,si.ReportingToLevelName9
,si.ReportingToLevelId10,si.ReportingToLevelName10

	From FFMSReports..rpt_tblSalesTargetnew SI
	inner join #TempUserMaster am on si.RepresentativeAccountMasterId=am.ERPEmployeeId or si.SalesCordinatorId=am.ERPEmployeeId
	where Convert(date,si.FromDate)>='''+Convert(varchar(20),@pFromDate)+''' 
	and Convert(date,si.ToDate)<='''+Convert(varchar(20),@pToDate)+'''  ---and si.RepresentativeAccountMasterId=17724

	'+(Case When len(@pParameterString)>0 Then 'and '+@pParameterString else '' end)+'
	'+(Case When len(@FilterWhere)>0 Then 'and '+@FilterWhere else '' end)+'

'

Print (@SQLQuery)
	Exec  (@SQLQuery)

If @pReportGroupBy='LEVEL_01 (Executive)'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,os.ReportingToLevelName2 as Column1
	--,(case when os.ReportingToLevelName2=os.Executive then ReportingToLevelName2 end) as Column1
	,'Target Qty: '+Convert(varchar(20),cast(sum(os.ProjectionQty)as int))+' | Sales Qty: '+Convert(varchar(20),cast(sum(os.Quantity)as int))+' ' as Column2
	,'Pending  :  ' + convert(varchar(20),cast(sum(os.ProjectionQty-os.Quantity)as int)) as Value1
	,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(os.ProjectionQty)>0 and sum(os.Quantity)>0 then (sum(os.Quantity)/sum(os.ProjectionQty))*100 else 0 end)as int)) as Value2
	,'LEVEL_02 (Executive)' as ReportGroupBy
	,'LEVEL_01 (Executive)' as BackReportGroupBy
	,'SI.ReportingToLevelName2='''+OS.ReportingToLevelName2+'''' as ParameterString	
	, '' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
	os.ReportingToLevelName2--,os.Executive
	
End	

If @pReportGroupBy='LEVEL_02 (Executive)'	
Begin 
	Select 
	 '' as TableName
	,0 as ReferenceId
	,OS.ReportingToLevelName3 as Column1
	,'Target Qty: '+Convert(varchar(20),cast(sum(os.ProjectionQty)as int))+' | Sales Qty: '+Convert(varchar(20),cast(sum(os.Quantity)as int))+' ' as Column2
	,'Pending  :  ' + convert(varchar(20),cast(sum(os.ProjectionQty-os.Quantity)as int)) as Value1
	,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(os.ProjectionQty)>0 and sum(os.Quantity)>0 then (sum(os.Quantity)/sum(os.ProjectionQty))*100 else 0 end)as int)) as Value2
	,'LEVEL_03 (Executive)' as ReportGroupBy
	,'LEVEL_02 (Executive)' as BackReportGroupBy
	,'SI.ReportingToLevelName3='''+OS.ReportingToLevelName3+''' and SI.ReportingToLevelName2='''+OS.ReportingToLevelName2+'''' as ParameterString	
	, 'SI.ReportingToLevelName2='''+OS.ReportingToLevelName2+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS where os.ReportingToLevelName3<>''
	Group by 
	 OS.ReportingToLevelName3,os.ReportingToLevelName2
	 union all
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
	From #TempOS OS where os.ReportingToLevelName3=''
	Group by 
	 OS.Executive,os.Branch

	
End	

If @pReportGroupBy='LEVEL_03 (Executive)'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,OS.ReportingToLevelName4 as Column1
	,'Target Qty: '+Convert(varchar(20),cast(sum(os.ProjectionQty)as int))+' | Sales Qty: '+Convert(varchar(20),cast(sum(os.Quantity)as int))+' ' as Column2
	,'Pending  :  ' + convert(varchar(20),cast(sum(os.ProjectionQty-os.Quantity)as int)) as Value1
	,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(os.ProjectionQty)>0 and sum(os.Quantity)>0 then (sum(os.Quantity)/sum(os.ProjectionQty))*100 else 0 end)as int)) as Value2
	,'LEVEL_04 (Executive)' as ReportGroupBy
	,'LEVEL_03 (Executive)' as BackReportGroupBy
	,'SI.ReportingToLevelName4='''+OS.ReportingToLevelName4+''' and SI.ReportingToLevelName3='''+OS.ReportingToLevelName3+''' and SI.ReportingToLevelName2='''+OS.ReportingToLevelName2+'''' as ParameterString	
	, 'SI.ReportingToLevelName3='''+OS.ReportingToLevelName3+''' and SI.ReportingToLevelName2='''+OS.ReportingToLevelName2+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS where os.ReportingToLevelName4<>''
	Group by 
	 OS.ReportingToLevelName4,os.ReportingToLevelName3,os.ReportingToLevelName2
	  union all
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
	From #TempOS OS where os.ReportingToLevelName4='' and os.ReportingToLevelName5='' and os.ReportingToLevelName6=''
	Group by 
	 OS.Executive,os.Branch
	
End	


If @pReportGroupBy='LEVEL_04 (Executive)'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,OS.ReportingToLevelName5 as Column1
	,'Target Qty: '+Convert(varchar(20),cast(sum(os.ProjectionQty)as int))+' | Sales Qty: '+Convert(varchar(20),cast(sum(os.Quantity)as int))+' ' as Column2
	,'Pending  :  ' + convert(varchar(20),cast(sum(os.ProjectionQty-os.Quantity)as int)) as Value1
	,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(os.ProjectionQty)>0 and sum(os.Quantity)>0 then (sum(os.Quantity)/sum(os.ProjectionQty))*100 else 0 end)as int)) as Value2
	,'LEVEL_05 (Executive)' as ReportGroupBy
	,'LEVEL_04 (Executive)' as BackReportGroupBy
	,'SI.ReportingToLevelName5='''+OS.ReportingToLevelName5+''' and SI.ReportingToLevelName4='''+OS.ReportingToLevelName4+''' and SI.ReportingToLevelName3='''+OS.ReportingToLevelName3+''' and SI.ReportingToLevelName2='''+OS.ReportingToLevelName2+'''' as ParameterString	
	, 'SI.ReportingToLevelName4='''+OS.ReportingToLevelName4+''' and SI.ReportingToLevelName3='''+OS.ReportingToLevelName3+''' and SI.ReportingToLevelName2='''+OS.ReportingToLevelName2+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS where os.ReportingToLevelName5<>''
	Group by 
	 os.ReportingToLevelName5, OS.ReportingToLevelName4,os.ReportingToLevelName3,os.ReportingToLevelName2
	 union all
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
	From #TempOS OS where os.ReportingToLevelName5=''  and os.ReportingToLevelName6=''
	Group by 
	 OS.Executive,os.Branch
	
End	

If @pReportGroupBy='LEVEL_05 (Executive)'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,OS.ReportingToLevelName6 as Column1
	,'Target Qty: '+Convert(varchar(20),cast(sum(os.ProjectionQty)as int))+' | Sales Qty: '+Convert(varchar(20),cast(sum(os.Quantity)as int))+' ' as Column2
	,'Pending  :  ' + convert(varchar(20),cast(sum(os.ProjectionQty-os.Quantity)as int)) as Value1
	,'Achieve %  :  ' + convert(varchar(20),cast((case when sum(os.ProjectionQty)>0 and sum(os.Quantity)>0 then (sum(os.Quantity)/sum(os.ProjectionQty))*100 else 0 end)as int)) as Value2
	,'Branch Wise' as ReportGroupBy
	,'LEVEL_05 (Executive)' as BackReportGroupBy
	,'SI.ReportingToLevelName6='''+OS.ReportingToLevelName6+''' and SI.ReportingToLevelName5='''+OS.ReportingToLevelName5+''' and SI.ReportingToLevelName4='''+OS.ReportingToLevelName4+''' and SI.ReportingToLevelName3='''+OS.ReportingToLevelName3+''' and SI.ReportingToLevelName2='''+OS.ReportingToLevelName2+'''' as ParameterString	
	, 'SI.ReportingToLevelName5='''+OS.ReportingToLevelName5+''' and SI.ReportingToLevelName4='''+OS.ReportingToLevelName4+''' and SI.ReportingToLevelName3='''+OS.ReportingToLevelName3+''' and SI.ReportingToLevelName2='''+OS.ReportingToLevelName2+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS where os.ReportingToLevelName6<>''
	Group by 
	 os.ReportingToLevelName6,os.ReportingToLevelName5, OS.ReportingToLevelName4,os.ReportingToLevelName3,os.ReportingToLevelName2
	 union all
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
	From #TempOS OS where os.ReportingToLevelName6=''
	Group by 
	 OS.Executive,os.Branch
	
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

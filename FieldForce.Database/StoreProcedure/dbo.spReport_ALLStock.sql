IF OBJECT_ID('dbo.spReport_ALLStock', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReport_ALLStock];
GO

CREATE  Proc [dbo].[spReport_ALLStock]
(
 @pUserId numeric (18,0)=108
,@pFromDate date
,@pToDate Date
,@pReportGroupBy varchar (100)
,@pParameterString varchar (Max)
,@pFilter varchar (100)
)
As
Begin
exec spERP_StockDataTransfer
exec spERP_StockDataTransferStateWise

	Declare @FilterWhere varchar (Max)
		Set @FilterWhere=(Case When @pFilter='None' Then '' Else '' End)

	Create Table #TempSTK
	(
	 BranchGodownMasterId numeric (18,0)
    ,BranchName varchar (100)
	,DivisionMasterId numeric (18,0)
	,DivisionName varchar (50)
	,CategoryMasterId numeric (18,0)
	,CategoryName varchar (50)
	,Itg_Design varchar (50)
	,Itg_Size varchar (50)
	,Itg_Grade varchar (50)
	,Itg_Series varchar (50)
	,Itg_Colour varchar (50)
	,Itg_Finish varchar (50)
	,ItemMasterId numeric (18,0)
	,ItemCode varchar (50)
	,ItemName varchar (100)
	,UDF_Series_12	nvarchar (250)
	,UDF_Finish_12	nvarchar (250)
	,UDF_Colour_12 nvarchar (250)
	,AllowableQuantity numeric (18,3)
	,AllotedAvailableQuantity numeric (18,3)
	,BalanceStock numeric (18,3)
	,AverageSales numeric (18,3)
	,BatchNo varchar (30)
	,Unit varchar (20)
	,ReportType varchar(50)
	,Type varchar(50)
	)
	
	Declare @SQLQuery varchar (Max)
	Set @SQLQuery='
	Insert into #TempSTK
	Select
	 V.BranchGodownMasterId
    ,V.BranchName
	,V.DivisionMasterId
	,V.DivisionName
	,v.categorymasterid
	,v.categoryname
	,V.Itg_Design
	,V.Itg_Size
	,V.Itg_Grade
	,V.Itg_Series
	,V.Itg_Colour
	,V.Itg_Finish
	,V.ItemMasterId
	,v.ItemCode
	,v.ItemName 
	,v.UDF_Series_12	
	,v.UDF_Finish_12	
	,v.UDF_Colour_12 
	,Sum(V.AllowableQuantity) as AllowableQuantity
	,Sum(V.AllotedAvailableQuantity) as AllotedAvailableQuantity
	,Sum(V.AllowableQuantity-V.AllotedAvailableQuantity) as BalanceStock,v.averagesales
	,V.BatchNo
	,V.Unit ,v.reporttype,v.type
	From FFMSReports..rpt_tblStockReport V 
	Where V.AllowableQuantity>0 --and v.categorymasterid<>507
	
	'+(Case When len(@pParameterString)>0 Then 'and '+@pParameterString else '' end)+'
	'+(Case When len(@FilterWhere)>0 Then 'and '+@FilterWhere else '' end)+'
	
	Group by
	 V.BranchGodownMasterId
    ,V.BranchName
	,V.DivisionMasterId
	,V.DivisionName
	,v.categorymasterid
	,v.categoryname
	,V.Itg_Design
	,V.Itg_Size
	,V.Itg_Grade
	,V.Itg_Series
	,V.Itg_Colour
	,V.Itg_Finish
	,V.ItemMasterId
	,v.ItemCode
	,v.ItemName 
	,v.UDF_Series_12	
	,v.UDF_Finish_12	
	,v.UDF_Colour_12 ,v.averagesales
	,V.BatchNo
	,V.Unit ,v.reporttype,v.type
	'
	Print (@SQLQuery)
	Exec  (@SQLQuery)
	

	If @pReportGroupBy='REPORT WISE'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	 ,case when os.Type = 'OLD_DESIGN' then os.ReportType else os.Type end   as Column1
	,'Stock Qty: '+Convert(varchar(20),cast(Sum(OS.AllowableQuantity) as int))+' | Alloted Qty: '+Convert(varchar(20),cast(Sum(OS.AllotedAvailableQuantity) as int))
	+' | Average Sales Qty: '+Convert(varchar(20),cast(Sum(OS.AverageSales) as int))as Column2
	,cast(Sum(AllowableQuantity-AllotedAvailableQuantity) as int) as Value1
	,'Final Stock' as Value2
	,'Size Wise' as ReportGroupBy
	,'REPORT WISE' as BackReportGroupBy
	,'V.ReportType='''+OS.ReportType+'''' as ParameterString
	,'' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempSTK OS
	Group by 
	 OS.ReportType,os.type


	--Having Sum(AllowableQuantity-AllotedAvailableQuantity)>0	

End	

If @pReportGroupBy='Size Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	 ,OS.Itg_Size as Column1
	,'Stock Qty: '+Convert(varchar(20),cast(Sum(OS.AllowableQuantity) as int))+' | Alloted Qty: '+Convert(varchar(20),cast(Sum(OS.AllotedAvailableQuantity) as int))
	+' | Average Sales Qty: '+Convert(varchar(20),cast(Sum(OS.AverageSales) as int))as Column2
	,cast(Sum(AllowableQuantity-AllotedAvailableQuantity) as int) as Value1
	,'Final Stock' as Value2
	,'Category Wise' as ReportGroupBy
	,'Size Wise' as BackReportGroupBy
	,'V.Itg_Size='''+OS.Itg_Size+'''' as ParameterString	
	,'' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempSTK OS
	Group by 
	 OS.Itg_Size


	--Having Sum(AllowableQuantity-AllotedAvailableQuantity)>0	

End	

If @pReportGroupBy='Category Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	 ,OS.Itg_Size + ' - ' +os.CategoryName as Column1
	,'Stock Qty: '+Convert(varchar(20),cast(Sum(OS.AllowableQuantity) as int))+' | Alloted Qty: '+Convert(varchar(20),cast(Sum(OS.AllotedAvailableQuantity) as int))
	+' | Average Sales Qty: '+Convert(varchar(20),cast(Sum(OS.AverageSales) as int)) as Column2
	,cast(Sum(AllowableQuantity-AllotedAvailableQuantity) as int) as Value1
	,'Final Stock' as Value2
	,'Series Wise' as ReportGroupBy
	,'Category Wise' as BackReportGroupBy
	,'V.Itg_Size='''+OS.Itg_Size+''' and  v.CategoryName='''+os.CategoryName+'''' as ParameterString	
	,'V.Itg_Size='''+OS.Itg_Size+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempSTK OS
	Group by 
	  OS.Itg_Size
	  ,OS.CategoryName
	
	

	--Having Sum(AllowableQuantity-AllotedAvailableQuantity)>0	

End	

If @pReportGroupBy='Series Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	 ,OS.UDF_Series_12 + ' -'  + os.Itg_Size + ' - ' +os.CategoryName as Column1
	,'Stock Qty: '+Convert(varchar(20),cast(Sum(OS.AllowableQuantity) as int))+' | Alloted Qty: '+Convert(varchar(20),cast(Sum(OS.AllotedAvailableQuantity) as int)) 
	+' | Average Sales Qty: '+Convert(varchar(20),cast(Sum(OS.AverageSales) as int)) as Column2
	,cast(Sum(AllowableQuantity-AllotedAvailableQuantity) as int) as Value1
	,'Final Stock' as Value2
	,'Finish Wise' as ReportGroupBy
	,'Series Wise' as BackReportGroupBy
	,'V.Itg_Size='''+OS.Itg_Size+''' and  V.UDF_Series_12='''+OS.UDF_Series_12+''' and  v.CategoryName='''+os.CategoryName+'''' as ParameterString	
	,'V.Itg_Size='''+OS.Itg_Size+''' and  v.CategoryName='''+os.CategoryName+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempSTK OS
	Group by 
	  OS.Itg_Size
	  ,OS.UDF_Series_12
	  ,os.CategoryName
	
	

	--Having Sum(AllowableQuantity-AllotedAvailableQuantity)>0	

End	

If @pReportGroupBy='Finish Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	 ,OS.UDF_Finish_12 + ' -' + OS.UDF_Series_12 + ' -'  + os.Itg_Size + ' - ' +os.CategoryName as Column1
	,'Stock Qty: '+Convert(varchar(20),cast(Sum(OS.AllowableQuantity) as int))+' | Alloted Qty: '+Convert(varchar(20),cast(Sum(OS.AllotedAvailableQuantity)as int) )
	+' | Average Sales Qty: '+Convert(varchar(20),cast(Sum(OS.AverageSales) as int)) as Column2
	,cast(Sum(AllowableQuantity-AllotedAvailableQuantity) as int) as Value1
	,'Final Stock' as Value2
	,'Colour Wise' as ReportGroupBy
	,'Finish Wise' as BackReportGroupBy
	,' V.Itg_Size='''+OS.Itg_Size+''' and V.UDF_Series_12='''+OS.UDF_Series_12+''' and v.UDF_Finish_12='''+OS.UDF_Finish_12+''' and  v.CategoryName='''+os.CategoryName+'''' as ParameterString	
	,' V.Itg_Size='''+OS.Itg_Size+''' and V.UDF_Series_12='''+OS.UDF_Series_12+''' and  v.CategoryName='''+os.CategoryName+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempSTK OS
	Group by 
	  OS.UDF_Series_12
	 ,OS.Itg_Size
	 ,OS.UDF_Finish_12
	 ,os.CategoryName
	
	

	--Having Sum(AllowableQuantity-AllotedAvailableQuantity)>0	

End	

If @pReportGroupBy='Colour Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	 ,OS.UDF_Colour_12 +' - ' + OS.UDF_Finish_12 + ' -' + OS.UDF_Series_12 + ' -'  + os.Itg_Size  + ' - ' +os.CategoryName as Column1
	,'Stock Qty: '+Convert(varchar(20),cast(Sum(OS.AllowableQuantity) as int))+' | Alloted Qty: '+Convert(varchar(20),cast(Sum(OS.AllotedAvailableQuantity) as int))
	+' | Average Sales Qty: '+Convert(varchar(20),cast(Sum(OS.AverageSales) as int)) as Column2
	,cast(Sum(AllowableQuantity-AllotedAvailableQuantity) as int) as Value1
	,'Final Stock' as Value2
	,'Item Wise' as ReportGroupBy
	,'Colour Wise' as BackReportGroupBy
	,' V.Itg_Size='''+OS.Itg_Size+''' and V.UDF_Series_12='''+OS.UDF_Series_12+''' and v.UDF_Finish_12='''+OS.UDF_Finish_12+''' and v.UDF_Colour_12='''+OS.UDF_Colour_12+'''
	and  v.CategoryName='''+os.CategoryName+'''
	' as ParameterString	
	,' V.Itg_Size='''+OS.Itg_Size+''' and V.UDF_Series_12='''+OS.UDF_Series_12+''' and v.UDF_Finish_12='''+OS.UDF_Finish_12+''' and  v.CategoryName='''+os.CategoryName+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempSTK OS
	Group by 
	  OS.UDF_Series_12
	 ,OS.Itg_Size
	 ,OS.UDF_Finish_12
	 ,UDF_Colour_12
	,os.CategoryName
	

	--Having Sum(AllowableQuantity-AllotedAvailableQuantity)>0	

End	

If @pReportGroupBy='Item Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	 ,os.Itg_Series + ' - ' + os.Itg_Design + ' - ' + os.Itg_Colour + ' - ' + os.Itg_Size + ' - ' + os.Itg_Finish + ' - ' +os.CategoryName as Column1
	,'Stock Qty: '+Convert(varchar(20),cast(Sum(OS.AllowableQuantity) as int))+' | Alloted Qty: '+Convert(varchar(20),cast(Sum(OS.AllotedAvailableQuantity) as int))
	+' | Average Sales Qty: '+Convert(varchar(20),cast(Sum(OS.AverageSales) as int)) as Column2
	,cast(Sum(AllowableQuantity-AllotedAvailableQuantity) as int) as Value1
	,'Final Stock' as Value2
	,'Batch Wise' as ReportGroupBy
	,'Item Wise' as BackReportGroupBy
	,'V.Itg_Size='''+OS.Itg_Size+''' and V.Itg_Series='''+OS.Itg_Series+''' and v.Itg_Design='''+OS.Itg_Design+''' and v.Itg_Colour='''+OS.Itg_Colour+''' and v.Itg_Finish='''+os.Itg_Finish+''' and  v.CategoryName='''+os.CategoryName+'''' as ParameterString	
	,'V.Itg_Size='''+OS.Itg_Size+''' and V.UDF_Series_12='''+OS.UDF_Series_12+''' and v.UDF_Finish_12='''+OS.UDF_Finish_12+''' and v.UDF_Colour_12='''+OS.UDF_Colour_12+''' and  v.CategoryName='''+os.CategoryName+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempSTK OS
	Group by 
	os.Itg_Series
	,os.Itg_Design
	,os.Itg_Colour
	,os.Itg_Size
	,os.Itg_Finish
	 ,OS.UDF_Series_12
	 ,OS.UDF_Finish_12
	 ,UDF_Colour_12
	,os.CategoryName

	---Having Sum(AllowableQuantity-AllotedAvailableQuantity)>0	

End	
	

If @pReportGroupBy='Batch Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	 ,OS.ItemName as Column1
	,'Batch No: '+OS.BatchNo+' | Stock Qty: '+Convert(varchar(20),cast(Sum(OS.AllowableQuantity) as int))+' | Alloted Qty: '+Convert(varchar(20),cast(Sum(OS.AllotedAvailableQuantity)as int))
	+' | Average Sales Qty: '+Convert(varchar(20),cast(Sum(OS.AverageSales) as int)) as Column2
	,cast(Sum(AllowableQuantity-AllotedAvailableQuantity) as int) as Value1
	,'Final Stock' as Value2
	,'Item Wise' as ReportGroupBy
	,'Batch Wise' as BackReportGroupBy
	,'v.itemname='''+os.itemname+''' and OS.BatchNo='''+OS.BatchNo+'''' as ParameterString	
	,'V.Itg_Size='''+OS.Itg_Size+''' and V.Itg_Series='''+OS.Itg_Series+''' and v.Itg_Design='''+OS.Itg_Design+''' and v.Itg_Colour='''+OS.Itg_Colour+''' and v.Itg_Finish='''+os.Itg_Finish+''' and  v.CategoryName='''+os.CategoryName+'''' as BackParameterString	
	,0 AS DrillDownFlag
	,1 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempSTK OS
	Group by 
	 OS.ItemMasterId
	 ,OS.ItemName
	 ,OS.BranchGodownMasterId
	 ,OS.BranchName
	 ,OS.DivisionMasterId
	 ,OS.DivisionName
	 ,OS.BatchNo
	 ,os.CategoryName
	 ,os.Itg_Series
	,os.Itg_Design
	,os.Itg_Colour
	,os.Itg_Size
	,os.Itg_Finish

	--Having Sum(AllowableQuantity-AllotedAvailableQuantity)>0	

End	
	

		
	Drop Table #TempSTK
	

End

--Exec spReport_ContinueDesignStock 11,'20221107','20221107','Series Wise','V.Itg_Size=''600 X 600''','None'
GO

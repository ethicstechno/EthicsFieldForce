IF OBJECT_ID('dbo.spReport_CollectionTarget', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReport_CollectionTarget];
GO

CREATE  Proc [dbo].[spReport_CollectionTarget]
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

		Create Table #TempAccountMaster
		(
		AccountMasterId numeric (18,0)
		)
		Insert into #TempAccountMaster 
		Select ERPAccountMasterId From tblAccountMaster AM
		Where 
		(@pUserId = 0 OR AM.HandledByUserId in (Select UserId From #TempTeamUser))  

		Declare @FilterWhere varchar (Max)
		Set @FilterWhere=(Case When @pFilter='None' Then ''  else '' end )
		
		--(Case When @pFilter='None' Then '' 
		--					   When @pFilter='Due on Today' Then 'SI.DueDate='''+Convert(varchar(20),@pToDate)+''''
		--					   When @pFilter='Overdue' Then 'SI.DueDate<'''+Convert(varchar(20),@pToDate)+''''
		--					   When @pFilter='> 0 Days' Then  'DATEDIFF(Day,SI.DocumentDate,'''+Convert(varchar(20),@pToDate)+''')>0'
		--					   When @pFilter='> 30 Days' Then 'DATEDIFF(Day,SI.DocumentDate,'''+Convert(varchar(20),@pToDate)+''')>30'
		--					   When @pFilter='> 60 Days' Then 'DATEDIFF(Day,SI.DocumentDate,'''+Convert(varchar(20),@pToDate)+''')>60'
		--					   When @pFilter='> 90 Days' Then 'DATEDIFF(Day,SI.DocumentDate,'''+Convert(varchar(20),@pToDate)+''')>90' 
		--					   When @pFilter='> 120 Days' Then 'DATEDIFF(Day,SI.DocumentDate,'''+Convert(varchar(20),@pToDate)+''')>120' 
		--					   When @pFilter='> 150 Days' Then 'DATEDIFF(Day,SI.DocumentDate,'''+Convert(varchar(20),@pToDate)+''')>150' 
		--					   When @pFilter='> 180 Days' Then 'DATEDIFF(Day,SI.DocumentDate,'''+Convert(varchar(20),@pToDate)+''')>180' 
		--					   Else '' End)

	Create Table #TempOS
	(
		 TableName varchar (100)
		,CurrentFormId numeric (18,0)
		,CompanyMasterId numeric (18,0)
		,CompanyName varchar (100)
		,BranchGodownMasterId  numeric (18,0)
		,BranchName varchar (100)
		,BranchShortName varchar (10)
		,DivisionMasterId numeric (18,0)
		,DivisionName varchar (50)
		,CategoryMasterId numeric (18,0)
		,ShortMenuCaption varchar (100)
		,CategoryName varchar (30)
		,CategoryShortName varchar (10)
		,PartyAccountMasterId  numeric (18,0)
		,PartyName varchar (100)
		,State varchar (50)
		,RepresentativeAccountMasterId  numeric (18,0)
		,SalesExecutiveName varchar (100)
		,DocumentNo  numeric (18,0)
		,DocumentDate date
		,ReferenceNo varchar (50)
		,ReferenceDate date
		,CommonSerialId numeric (18,0)
		,GrossAmount numeric (18,2)
		,NetAmount numeric (18,2)
		,Days  numeric (18,0)
		,DueDate date
		,PaidAmount numeric (18,2)
		,OSAmount numeric (18,2)
		,CreditDebit char (2)
		,SourceFormId numeric (18,0)
		,CreditLimitAmount numeric (18,0)
		,CreditLimitDays numeric (18,0)
	)
	
	Declare @SQLQuery varchar (Max)

	Set @SQLQuery='
	Insert into #TempOS	
	SELECT 
	 SI.TableName
	,SI.CurrentFormId
	,SI.CompanyMasterId
	,SI.CompanyName
	,SI.BranchGodownMasterId
	,SI.BranchName
	,SI.BranchShortName
	,SI.DivisionMasterId
	,SI.DivisionName
	,SI.CategoryMasterId
	,SI.ShortMenuCaption
	,SI.CategoryName
	,SI.CategoryShortName
	,SI.PartyAccountMasterId
	,SI.PartyName
	,SI.State
	,SI.RepresentativeAccountMasterId
	,SI.SalesExecutiveName 
	,SI.DocumentNo
	,SI.DocumentDate
	,SI.ReferenceNo
	,SI.ReferenceDate
	,SI.CommonSerialId
	,SI.GrossAmount
	,SI.NetAmount
	,SI.Days
	,SI.DueDate
	,SI.PaidAmount
	,SI.OSAmount
	,SI.CreditDebit
	,SI.SourceFormId
	,SI.CreditLimitAmount
	,SI.CreditLimitDays 
	FROM FFMSReports..rpt_tblOutstandingReport SI
	Inner Join #TempAccountMaster AM on SI.PartyAccountMasterId=AM.AccountMasterId
	Where 
	SI.DocumentDate<='''+Convert(varchar(20),@pToDate)+''' 
	'+(Case When len(@pParameterString)>0 Then 'and '+@pParameterString else '' end)+'
	'+(Case When len(@FilterWhere)>0 Then 'and '+@FilterWhere else '' end)+''

	--Print (@SQLQuery)
	Exec  (@SQLQuery)


If @pReportGroupBy='State Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,OS.State as Column1
	,'Due Amt: '+Convert(varchar(20),sum(Case When OS.DueDate<GetDate() then OS.OSAmount else 0 end))+' | >180 Days: ' as Column2
	,Sum(Case when OS.CreditDebit='Dr' then OSAmount else -OSAmount End) as Value1
	,Convert(varchar(20),sum(Case When DATEDIFF(Day,OS.DocumentDate,Getdate())>180 then OS.OSAmount else 0 end)) as Value2
	,'Executive Wise' as ReportGroupBy
	,'State Wise' as BackReportGroupBy
	,'SI.State='''+OS.State+'''' as ParameterString	
	, '' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
	 OS.State
	
End	
If @pReportGroupBy='Executive Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,OS.SalesExecutiveName as Column1
	,'Due Amt: '+Convert(varchar(20),sum(Case When OS.DueDate<GetDate() then OS.OSAmount else 0 end))+' | >180 Days: ' as Column2
	,Sum(Case when OS.CreditDebit='Dr' then OSAmount else -OSAmount End) as Value1
	,Convert(varchar(20),sum(Case When DATEDIFF(Day,OS.DocumentDate,Getdate())>180 then OS.OSAmount else 0 end)) as Value2
	,'Party Wise' as ReportGroupBy
	,'State Wise' as BackReportGroupBy
	,'SI.State='''+OS.State+''' and SI.RepresentativeAccountMasterId='+CONVERT(varchar(20),OS.RepresentativeAccountMasterId)+'' as ParameterString	
	,'SI.State='''+OS.State+'''' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
	 OS.State
	,OS.SalesExecutiveName
	,OS.RepresentativeAccountMasterId
	
End	

If @pReportGroupBy='Party Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,PartyName as Column1
	,'Due Amt : '+Convert(varchar(20),sum(Case When OS.DueDate<GetDate() then OS.OSAmount else 0 end))+' | >180 Days : '+char(10)+
	 'Cr Limit   : '+Convert(varchar(20),Max(OS.CreditLimitAmount))+'.00 | Cr Days : '+Convert(varchar(20),Max(OS.CreditLimitDays)) as Column2
	,Sum(Case when OS.CreditDebit='Dr' then OSAmount else -OSAmount End) as Value1
	,Convert(varchar(20),sum(Case When DATEDIFF(Day,OS.DocumentDate,Getdate())>180 then OS.OSAmount else 0 end)) as Value2
	,'Bill Wise' as ReportGroupBy
	,'Executive Wise' as BackReportGroupBy
	,'SI.State='''+OS.State+''' and SI.RepresentativeAccountMasterId='+CONVERT(varchar(20),OS.RepresentativeAccountMasterId)+' and SI.PartyAccountMasterId='+CONVERT(varchar(20),OS.PartyAccountMasterId)+'' as ParameterString	
	,'SI.State='''+OS.State+''' and SI.RepresentativeAccountMasterId='+CONVERT(varchar(20),OS.RepresentativeAccountMasterId)+'' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempOS OS
	Group by 
	 State
	,RepresentativeAccountMasterId
	,SalesExecutiveName
	,PartyAccountMasterId
	,PartyName
	
End	

If @pReportGroupBy='Bill Wise'	
Begin 
	
	Select 
	 OS.TableName
	,OS.CurrentFormId as ReferenceId
	,OS.ShortMenuCaption+'/'+OS.BranchShortName+'/'+OS.CategoryShortName+'/'+Convert(varchar(20),OS.DocumentNo)+'	-	'+Convert(varchar(20),(OS.DocumentDate),103) as Column1
	,'Due Dt.: '+convert(varchar(20),(OS.DueDate),103)+' | OD Days: '+Case When (OS.DocumentDate)<Getdate() Then Convert(varchar(20),datediff(day,OS.DocumentDate,GetDate())) else '0' end as Column2
	,(Case When CreditDebit='Cr' then '-'+Convert(varchar(20),(OSAmount)) else Convert(varchar(20),(OSAmount)) end) as Value1
	,'Rs' as Value2
	,'Item Wise' as ReportGroupBy
	,'Party Wise' as BackReportGroupBy
	,'SI.'+OS.TableName+'Id='+convert(varchar(20),OS.CurrentFormId) as ParameterString	
	,'SI.State='''+OS.State+''' and SI.RepresentativeAccountMasterId='+CONVERT(varchar(20),OS.RepresentativeAccountMasterId)+' and SI.PartyAccountMasterId='+CONVERT(varchar(20),OS.PartyAccountMasterId)+'' as BackParameterString	
	,0 AS DrillDownFlag
	,1 AS ReportViewFlag
	,@pFilter as Filter
	,1 as PopUpScreenFlag
	From #TempOS OS 
	
		
End	
		
	Drop Table #TempOS
	

End

--Exec spReport_Outstanding 14,'20221106','20221106','Executive Wise','','SI.State=''GUJARAT''
GO

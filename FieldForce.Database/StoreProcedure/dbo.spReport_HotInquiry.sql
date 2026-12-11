IF OBJECT_ID('dbo.spReport_HotInquiry', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReport_HotInquiry];
GO

CREATE Proc [dbo].[spReport_HotInquiry]
(
 @pUserId numeric (18,0)
,@pFromDate date
,@pToDate Date
,@pReportGroupBy varchar (100)
,@pParameterString varchar (Max)
,@pFilter varchar (100)
,@pFilterParameterString varchar (Max)
)
As
Begin
		Create Table #TempTeamUser
		(
			 UserId int
			,ReportingToId int
			,DesignationName varchar (50)
			,Level int
			,ERPEmployeeId numeric (18,0)
		)
	
		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

		Update TU Set TU.ERPEmployeeId=U.ERPEmployeeId
		From #TempTeamUser TU
		Inner Join tblUsers U on TU.UserId=U.UserId


		Declare @FilterWhere varchar (Max)
		Set @FilterWhere=(Case When @pFilter='None' Then '' Else '' End)
		
		Create Table #TempResult
		(
			 SalesInquiryId numeric (18,0)
			,CompanyMasterId numeric (18,0)
			,BranchGodownMasterId numeric (18,0)
			,CategoryMasterId numeric (18,0)
			,DocumentDate date
			,DocumentNo  numeric (18,0)
			,PartyAccountMasterId numeric (18,0)
			,PartyName varchar (100)
			,ItemMasterId numeric (18,0)
			,ItemName varchar (100)
			,Quantity  numeric (18,3)
			,Probability varchar (100)
			,VisitTo varchar (100)
			,FollowupDetails  varchar (1000)
			,FollowupDateTime datetime
			,RepresentativeAccountMasterId numeric (18,0)
			,RepresentativeAccountName varchar (100)
			,Itg_Tiles_SizeInMM varchar (100)
		
		
		)
	
	Declare @SQLQuery varchar (Max)

	Set @SQLQuery='
	Insert Into #TempResult
	Select 
			 SI.SalesInquiryId 
			,SI.CompanyMasterId
			,SI.BranchGodownMasterId
			,SI.CategoryMasterId
			,SI.DocumentDate
			,SI.DocumentNo
			,SI.PartyAccountMasterId
			,AM1.AccountName as PartyName
			,SID.ItemMasterId
			,IM.ItemName
			,SID.Quantity
			,SF.Probability
			,SF.VisitTo
			,SF.FollowupDetails
			,SF.FollowupDateTime
			,SI.RepresentativeAccountMasterId
			,AM.AccountName as RepresentativeAccountName
			,IMPD.Itg_Tiles_SizeInMM
		From MunimDropDownmaster..VPJSalesFollow SF
		Inner Join Munim001..SalesInquiryDetails SID on SF.SalesInquiryDetailsId=SID.SalesInquiryDetailsId and SF.Probability in (''Price Negotiation (86-91)'',''Sample Order (76-85)'')
		Inner Join Munim001..SalesInquiry SI on SID.SalesInquiryId=SI.SalesInquiryID
		Inner Join Munim001..ItemMaster IM on SID.ItemMasterId=IM.ItemMasterId 
		Inner Join Munim001..AccountMaster AM on SI.RepresentativeAccountMasterId=AM.AccountMasterId
		Inner Join Munim001..AccountMaster AM1 on SI.PartyAccountMasterId=AM1.AccountMasterId
		Inner Join Munim001..ItemMasterParameterizedDetails IMPD on IM.ItemMasterId=IMPD.ItemMasterId
	Where 
	SI.RepresentativeAccountMasterId in (Select ERPEmployeeId From #TempTeamUser) 
	'+(Case When len(@pParameterString)>0 Then 'and '+@pParameterString else '' end)+'
	'+(Case When len(@FilterWhere)>0 Then 'and '+@FilterWhere else '' end)+''

	Print (@SQLQuery)
	Exec  (@SQLQuery)


If @pReportGroupBy='Executive Wise'	
Begin 
	
	Select 
		 '' as TableName
		,0 as ReferenceId
		,OS.RepresentativeAccountName as Column1
		,'Inquiry Count: '+Convert(varchar(20),sum(Isnull(1,0)))  as Column2
		,Convert(varchar(20),Sum(OS.Quantity)) as Value1
		,'Box' as Value2
		,'Size Wise' as ReportGroupBy
		,'Executive Wise' as BackReportGroupBy
		,'SI.RepresentativeAccountMasterId='+Convert(varchar(20),OS.RepresentativeAccountMasterId) as ParameterString	
		, '' as BackParameterString	
		,1 AS DrillDownFlag
		,0 AS ReportViewFlag
		,@pFilter as Filter
		,0 as PopUpScreenFlag
	From #TempResult OS
	Group by 
		 OS.RepresentativeAccountMasterId
		,OS.RepresentativeAccountName
	
	
End	
If @pReportGroupBy='Size Wise'	
Begin 
	
	Select 
		 '' as TableName
		,0 as ReferenceId
		,OS.Itg_Tiles_SizeInMM as Column1
		,'Inquiry Count: '+Convert(varchar(20),sum(Isnull(1,0)))  as Column2
		,Convert(varchar(20),Sum(OS.Quantity)) as Value1
		,'Box' as Value2
		,'Party Wise' as ReportGroupBy
		,'Executive Wise' as BackReportGroupBy
		,'SI.RepresentativeAccountMasterId='+Convert(varchar(20),OS.RepresentativeAccountMasterId)+' and IMPD.Itg_Tiles_SizeInMM='''+OS.Itg_Tiles_SizeInMM+'''' as ParameterString	
		, '' as BackParameterString	
		,1 AS DrillDownFlag
		,0 AS ReportViewFlag
		,@pFilter as Filter
		,0 as PopUpScreenFlag
	From #TempResult OS
	Group by 
		 OS.RepresentativeAccountMasterId
		,OS.RepresentativeAccountName
		,Itg_Tiles_SizeInMM
	
	
End	
If @pReportGroupBy='Party Wise'	
Begin 
	
	Select 
		 '' as TableName
		,0 as ReferenceId
		,OS.PartyName as Column1
		,'Inquiry Count: '+Convert(varchar(20),sum(Isnull(1,0)))  as Column2
		,Convert(varchar(20),Sum(OS.Quantity)) as Value1
		,'Box' as Value2
		,'Item Wise' as ReportGroupBy
		,'Party Wise' as BackReportGroupBy
		,'SI.RepresentativeAccountMasterId='+Convert(varchar(20),OS.RepresentativeAccountMasterId)+' and IMPD.Itg_Tiles_SizeInMM='''+OS.Itg_Tiles_SizeInMM+''' and SI.PartyAccountMasterId='+Convert(varchar(20),OS.PartyAccountMasterId) as ParameterString	
		, '' as BackParameterString	
		,1 AS DrillDownFlag
		,0 AS ReportViewFlag
		,@pFilter as Filter
		,0 as PopUpScreenFlag
	From #TempResult OS
	Group by 
		 OS.RepresentativeAccountMasterId
		,OS.RepresentativeAccountName
		,Itg_Tiles_SizeInMM
		,OS.PartyAccountMasterId
		,OS.PartyName
		
	
End	
If @pReportGroupBy='Item Wise'	
Begin 
	
	Select 
		 '' as TableName
		,0 as ReferenceId
		,OS.ItemName as Column1
		,'Inquiry No: '+CTM.CategoryName+'/'+Convert(varchar(20),OS.DocumentNo)+' | Inquiry Dt.: '+ Convert(varchar(10),OS.DocumentDate,103)+' | FollowUp Dt.: '+ Convert(varchar(10),OS.FollowupDateTime,103) as Column2
		,Convert(varchar(20),Sum(OS.Quantity)) as Value1
		,OS.Probability as Value2
		,'Item Wise' as ReportGroupBy
		,'Party Wise' as BackReportGroupBy
		,'SI.RepresentativeAccountMasterId='+Convert(varchar(20),OS.RepresentativeAccountMasterId)+' and IMPD.Itg_Tiles_SizeInMM='''+OS.Itg_Tiles_SizeInMM+''' and SI.PartyAccountMasterId='+Convert(varchar(20),OS.PartyAccountMasterId) as ParameterString	
		, '' as BackParameterString	
		,0 AS DrillDownFlag
		,0 AS ReportViewFlag
		,@pFilter as Filter
		,0 as PopUpScreenFlag
	From #TempResult OS 
	Inner Join Munim001..CategoryMaster CTM on OS.CategoryMasterId=CTM.CategoryMasterId
	Group by 
		 OS.RepresentativeAccountMasterId
		,OS.RepresentativeAccountName
		,Itg_Tiles_SizeInMM
		,OS.PartyAccountMasterId
		,OS.PartyName
		,OS.ItemName
		,CTM.CategoryName
		,OS.DocumentDate
		,OS.DocumentNo
		,OS.FollowupDateTime
		,OS.Probability
	
End	


		
	Drop Table #TempResult
	

End

--Exec spReport_HotInquiry 1,'20230101','20230228','Exe Wise','E.UserId=35 and E.ExpenseTypeId=2','None'
GO

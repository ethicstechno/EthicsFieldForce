IF OBJECT_ID('dbo.SpDealerDashboardDetailsGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[SpDealerDashboardDetailsGet];
GO

CREATE Proc [dbo].[SpDealerDashboardDetailsGet]
(
 @pUserId numeric (18,0)
,@pFromDate date='1990-01-01'
,@pToDate Date='1990-01-01'
,@pReportGroupBy varchar (100)
,@pParameterString varchar (Max)
,@pFilter varchar (100)
,@pFilterParameterString varchar (100)
,@TitleName varchar (100)
)
As
Begin

	Declare @UserRoleName varchar (100)
	Select @UserRoleName=UR.UserRoleName From tblUsers U
	Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
	Where U.UserId=@pUserId

	Create Table #TempTeamUser
	(
	 UserId int
	,ReportingToId int
	,DesignationName varchar (50)
	,Level int
	,ERPEmployeeId numeric (18,0)
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID


	End
		
		Update TU Set TU.ERPEmployeeId=U.ERPEmployeeId
		From #TempTeamUser TU
		Inner Join tblUsers U on TU.UserId=U.UserId

	Declare @UserRestrictionFlag bit 
	Declare @YearId int
	Select @YearId=Max(YearId) From Munim001..CompanyGroupChild where OpeningDate<=Convert(date,GetDate()) and ClosingDate>=Convert(date,GetDate())

	Declare @SQLQuery varchar (max)

	Create Table #TempMasterList
	(
	MasterId numeric (18,0)
	)
	Insert Into #TempMasterList
	Select CompanyMasterId From tblUserFormWiseDefaultSettings where UserId=@pUserId

	Print (@SQLQuery)
	Exec  (@SQLQuery)

	Declare @IsRestrictionApply int
	Select @IsRestrictionApply=Isnull(Max(1),0) From #TempMasterList

Declare @Type int=1
Declare @TotalUsersCount numeric (18,0)
Select @TotalUsersCount=Count(UserId) From tblUsers Where IsActive=1


Declare @ToDay_Count  numeric (18,0)
Declare @ToDay_Amount numeric (18,0)
Declare @ToMonth_Count  numeric (18,0)
Declare @ToMonth_Amount numeric (18,0)
Declare @Total_Count  numeric (18,0)
Declare @Total_Amount numeric (18,0)
Declare @Total_PendingOrderAmount numeric (18,0)		
Declare @TotalOutstanding numeric (18,0)
Declare @OverdueMorethan90Days numeric (18,0)
Declare @OverdueAmount numeric (18,0)
Declare @DueInNext7Days numeric (18,0)
Declare @CreditDays int


IF @TitleName='Outstanding'
Begin

	select @CreditDays=Days from Munim001..AccountMasterPaymentTerm where AccountMasterId in (Select ERPEmployeeId From #TempTeamUser) and TransactionStage=5

	Select 
		  ROW_NUMBER() OVER (Order By (Select 1)) As [Sr. No.] 
		--, SI.BranchName
		--, SI.CategoryName
		, S.ShortMenuCaption+'/'+BRM.BranchShortName+'/'+CTM.CategoryShortName+'/'+Convert(varchar(20),SI.DocumentNo) as [Document No]
		, Convert(varchar(10),SI.DocumentDate,103) as [Document Date]
		, Convert(numeric(18,2),Round(SI.NetAmount*SI.BranchCurrencyRate,2)) as [Bill Amount]
		, Isnull(SI.UnAdjustedAmount*-1,0)+Isnull(SI.AdvanceAmount*-1,0) as [OS Amount]
		, (Case When DATEDIFF(Day,SI.DocumentDate,Getdate())<Isnull(@CreditDays,0) then (SI.UnAdjustedAmount+SI.AdvanceAmount)*-1 else 0 end) as [Not Due Amount]
		, (Case When DATEDIFF(Day,SI.DocumentDate,Getdate())>=Isnull(@CreditDays,0) then (SI.UnAdjustedAmount+SI.AdvanceAmount)*-1 else 0 end) as [Overdue Amount]
		, (Case When DATEDIFF(Day,SI.DocumentDate,Getdate())>=Isnull(@CreditDays,0) then DATEDIFF(Day,SI.DocumentDate,Getdate()) else 0 end) as [OD Days]
		, (Case When DateAdd(Day,Isnull(@CreditDays,0),SI.DocumentDate)>=Getdate() and DateAdd(Day,Isnull(@CreditDays,0),SI.DocumentDate)<=DateAdd(Day,7,GetDate()) then (SI.UnAdjustedAmount+SI.AdvanceAmount)*-1 else 0 end) as [Due In Next 7 Days]
	From MunimDropDownMaster..OutstandingReportData SI WITH (NOLOCK)
	Inner Join Munim001..AccountMasterUDF AMU on SI.AccountMasterId=AMU.AccountMasterId and SI.CreditOrDebit='D'
	Inner Join Munim001..AccountMaster AM on AMU.AccountMasterId=AM.AccountMasterId
	Inner Join Munim001..GodownMaster BRM on SI.BranchGodownMasterId=BRM.GodownMasterId
	Left Join Munim001..CategoryMaster CTM on SI.CategoryMasterId=CTM.CategoryMasterId
	Left Join Munim001..RptShortMenucaption S on CTM.ApplicableFormId=S.FormId
	Left Join Munim001..CityMaster City on AM.CityMasterId=City.CityMasterId
	Where
	(abs(SI.UnAdjustedAmount)+abs(SI.AdvanceAmount))<>0 and SI.CreditOrDebit='D' and
	(SI.CompanyMasterId in (Select MasterId From #TempMasterList) or Isnull(@IsRestrictionApply,0)=0) and
	SI.AccountMasterId in (Select ERPEmployeeId From #TempTeamUser) 

End
Else IF @TitleName='Order'
Begin
	
		If @pReportGroupBy=''
		Begin

		Set @SQLQuery='
		Select 
			 ROW_Number () Over (Order by Year(SO.DocumentDate) desc,Month(SO.DocumentDate) desc) as SrNo
			,datename(month, Max(SO.DocumentDate))+''-''+Convert(varchar(20), Year(SO.DocumentDate)) as Month
			,sum(SO.GrossAmount) as [Total Amount]
			,''Document Wise'' as ReportGroupBy
			,''Year(SO.DocumentDate)=''+Convert(varchar(20),Year(SO.DocumentDate))+'' and Month(SO.DocumentDate)=''+Convert(varchar(20),Month(SO.DocumentDate)) as ParameterString
			,1 as DrillDownFlag
		From Munim001..SalesOrder SO 
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 Year(SO.DocumentDate)
			,Month(SO.DocumentDate)'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Document Wise'
		Begin

		Set @SQLQuery='
		Select 
		     Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,sum(SO.GrossAmount) as [Total Amount]
			,''SO.SalesOrderId=''+Convert(varchar(20),SO.SalesOrderId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
			,1 as AllowPrint
			,''SOTranPrint.rpt'' AS ReportName
		From Munim001..SalesOrder SO 
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+'
		Group by 
			 BRM.GodownName
			,CTM.CategoryName
			,SO.DocumentDate
			,SO.DocumentNo
			,SO.SalesOrderId
			,BRM.BranchShortName
			'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.PendingQuantity as [Pend. Quantity]
			,SOD.Rate
			,SOD.DiscountRate as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.ItemAmount
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From Munim001..SalesOrder SO 
		Inner Join Munim001..SalesOrderDetails SOD on SO.SalesOrderId=SOD.SalesOrderId
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ItemMasterId=IM.ItemMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
Else IF @TitleName='Invoice'
Begin
	
		If @pReportGroupBy=''
		Begin

		Set @SQLQuery='
		Select 
			 ROW_Number () Over (Order by Year(SO.DocumentDate) desc,Month(SO.DocumentDate) desc) as SrNo
			,datename(month, Max(SO.DocumentDate))+''-''+Convert(varchar(20), Year(SO.DocumentDate)) as Month
			,sum(SO.GrossAmount) as [Total Amount]
			,''Document Wise'' as ReportGroupBy
			,''Year(SO.DocumentDate)=''+Convert(varchar(20),Year(SO.DocumentDate))+'' and Month(SO.DocumentDate)=''+Convert(varchar(20),Month(SO.DocumentDate)) as ParameterString
			,1 as DrillDownFlag
		From Munim001..SalesInvoice SO 
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 Year(SO.DocumentDate)
			,Month(SO.DocumentDate)'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Document Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,sum(SO.GrossAmount) as [Total Amount]
			,''SO.SalesInvoiceId=''+Convert(varchar(20),SO.SalesInvoiceId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
		From Munim001..SalesInvoice SO 
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+'
		Group by 
			 BRM.GodownName
			,CTM.CategoryName
			,SO.DocumentDate
			,SO.DocumentNo
			,SO.SalesInvoiceId			
			,BRM.BranchShortName
			'
		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.Rate
			,SOD.DiscountRate as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.ItemAmount
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From Munim001..SalesInvoice SO 
		Inner Join Munim001..SalesInvoiceDetails SOD on SO.SalesInvoiceId=SOD.SalesInvoiceId
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ItemMasterId=IM.ItemMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
Else IF @TitleName='Receipt'
Begin
	
		If @pReportGroupBy=''
		Begin

		Set @SQLQuery='
		Select 
			 ROW_Number () Over (Order by Year(SO.DocumentDate) desc,Month(SO.DocumentDate) desc) as SrNo
			,datename(month, Max(SO.DocumentDate))+''-''+Convert(varchar(20), Year(SO.DocumentDate)) as Month
			,sum(BRD.Amount) as [Total Amount]
			,''Document Wise'' as ReportGroupBy
			,''Year(SO.DocumentDate)=''+Convert(varchar(20),Year(SO.DocumentDate))+'' and Month(SO.DocumentDate)=''+Convert(varchar(20),Month(SO.DocumentDate)) as ParameterString
			,1 as DrillDownFlag
		From Munim001..BankReceipt SO
		Inner Join Munim001..BankReceiptDetails BRD on SO.BankReceiptId=BRD.BankReceiptId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and BRD.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 Year(SO.DocumentDate)
			,Month(SO.DocumentDate)'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Document Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,BRD.ChequeNo 
			,Convert(varchar(10),BRD.Chequedate ,103) as [cheque Date]
			,sum(BRD.Amount) as [Total Amount]
			,''SO.BankReceiptId=''+Convert(varchar(20),SO.BankReceiptId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From Munim001..BankReceipt SO
		Inner Join Munim001..BankReceiptDetails BRD on SO.BankReceiptId=BRD.BankReceiptId
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and BRD.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+'
		Group by 
			 BRM.GodownName
			,CTM.CategoryName
			,SO.DocumentDate
			,SO.DocumentNo
			,SO.BankReceiptId
			,BRD.ChequeDate
			,BRD.ChequeNo
			,BRM.BranchShortName
			'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
	

End
Else IF @TitleName='Pending Self Approval'
Begin
	
		If (@pReportGroupBy='Document Wise' or @pReportGroupBy='')
		Begin

		Set @SQLQuery='
		Select 
			 CTM.CategoryName as [Category Name]
			,Convert(varchar(10),SO.OrderDate,103) as [Document Date]
			,SO.DocumentNo as [Document No]
			,sum(SOD.Amount) as [Total Amount]
			,''SO.OrderId=''+Convert(varchar(20),SO.OrderId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
		From tblOrder SO 
		Inner Join tblOrderDetails SOd on SO.OrderId=SOD.OrderId and SO.IsActive=1 and SO.AuthorisedBy1UserId='+Convert(varchar(20),@pUserId)+' and Isnull(SO.AuthorisedBy1Status,0)=0
		Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
		Inner Join tblBranchMaster BRM on SO.BranchMasterId=BRM.BranchMasterId
		Inner join tblCategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 BRM.BranchName
			,CTM.CategoryName
			,SO.OrderDate
			,SO.DocumentNo
			,SO.OrderId'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.OrderDate,103) as [Document Date]
			,SO.DocumentNo as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.PendingQuantity as [Pend. Quantity]
			,SOD.Rate
			,SOD.Discount+AdditionalDiscount as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.Amount
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From tblOrder SO 
		Inner Join tblOrderDetails SOd on SO.OrderId=SOD.OrderId and SO.IsActive=1 and SO.AuthorisedBy1UserId='+Convert(varchar(20),@pUserId)+' and Isnull(SO.AuthorisedBy1Status,0)=0
		Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
		Inner Join tblBranchMaster BRM on SO.BranchMasterId=BRM.BranchMasterId
		Inner join tblCategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ProductId=IM.ItemMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
Else IF @TitleName='Pending Confirmation'
Begin
	
		If (@pReportGroupBy='Document Wise' or @pReportGroupBy='')
		Begin

		Set @SQLQuery='
		Select 
			 CTM.CategoryName as [Category Name]
			,Convert(varchar(10),SO.OrderDate,103) as [Document Date]
			,SO.DocumentNo as [Document No]
			,sum(SOD.Amount) as [Total Amount]
			,''SO.OrderId=''+Convert(varchar(20),SO.OrderId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
		From tblOrder SO 
		Inner Join tblOrderDetails SOd on SO.OrderId=SOD.OrderId and SO.IsActive=1 and SO.AuthorisedBy1UserId='+Convert(varchar(20),@pUserId)+' and Isnull(SO.AuthorisedBy1Status,0)=1
		Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
		Inner Join tblBranchMaster BRM on SO.BranchMasterId=BRM.BranchMasterId
		Inner join tblCategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Left Join Munim001..SalesOrder MSO on ''FFMSApp_Id=''+Convert(varchar(20),SO.OrderId)=MSO.EntryComputer
		Where 
		MSO.SalesOrderId Is null and
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 BRM.BranchName
			,CTM.CategoryName
			,SO.OrderDate
			,SO.DocumentNo
			,SO.OrderId'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.OrderDate,103) as [Document Date]
			,SO.DocumentNo as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.PendingQuantity as [Pend. Quantity]
			,SOD.Rate
			,SOD.Discount+AdditionalDiscount as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.Amount
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From tblOrder SO 
		Inner Join tblOrderDetails SOd on SO.OrderId=SOD.OrderId and SO.IsActive=1 and SO.AuthorisedBy1UserId='+Convert(varchar(20),@pUserId)+' and Isnull(SO.AuthorisedBy1Status,0)=1
		Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
		Inner Join tblBranchMaster BRM on SO.BranchMasterId=BRM.BranchMasterId
		Inner join tblCategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ProductId=IM.ItemMasterId
		Left Join Munim001..SalesOrder MSO on ''FFMSApp_Id=''+Convert(varchar(20),SO.OrderId)=MSO.EntryComputer
		Where 
		MSO.SalesOrderId Is null and
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
Else IF @TitleName='Pending Order'
Begin
	
		If @pReportGroupBy=''
		Begin

		Set @SQLQuery='
		Select 
			 ROW_Number () Over (Order by Year(SO.DocumentDate) desc,Month(SO.DocumentDate) desc) as SrNo
			,datename(month, Max(SO.DocumentDate))+''-''+Convert(varchar(20), Year(SO.DocumentDate)) as Month
			,Convert(numeric(18,2),Round(sum((SOD.Quantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Total Amount]
			,Convert(numeric(18,2),Round(sum((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Pending Amount]
			,''Document Wise'' as ReportGroupBy
			,''Year(SO.DocumentDate)=''+Convert(varchar(20),Year(SO.DocumentDate))+'' and Month(SO.DocumentDate)=''+Convert(varchar(20),Month(SO.DocumentDate)) as ParameterString
			,1 as DrillDownFlag
		From Munim001..SalesOrder SO 
		Inner Join Munim001..SalesOrderDetails SOD on SO.SalesOrderId=SOD.SalesOrderId and SOD.PendingQuantity>0 and SO.AuthorizationRequired in (0,3)
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 Year(SO.DocumentDate)
			,Month(SO.DocumentDate)'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Document Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,Convert(numeric(18,2),Round(sum((SOD.Quantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Total Amount]
			,Convert(numeric(18,2),Round(sum((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Pending Amount]
			,''SO.SalesOrderId=''+Convert(varchar(20),SO.SalesOrderId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
		From Munim001..SalesOrder SO 
		Inner Join Munim001..SalesOrderDetails SOD on SO.SalesOrderId=SOD.SalesOrderId and SOD.PendingQuantity>0 and SO.AuthorizationRequired in (0,3)
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId 
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+'
		Group by 
			 BRM.GodownName
			,CTM.CategoryName
			,SO.DocumentDate
			,SO.DocumentNo
			,SO.SalesOrderId
			,BRM.BranchShortName
			'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.PendingQuantity as [Pend. Quantity]
			,SOD.Rate
			,SOD.DiscountRate as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.ItemAmount as [Item Amount]
			,Convert(numeric(18,2),SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity)) as [Pend. Amount]
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From Munim001..SalesOrder SO 
		Inner Join Munim001..SalesOrderDetails SOD on SO.SalesOrderId=SOD.SalesOrderId and SOD.PendingQuantity>0 and SO.AuthorizationRequired in (0,3)
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ItemMasterId=IM.ItemMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
Else IF @TitleName='Pending Delivery Order'
Begin
	
		If @pReportGroupBy=''
		Begin

		Set @SQLQuery='
		Select 
			 ROW_Number () Over (Order by Year(SO.DocumentDate) desc,Month(SO.DocumentDate) desc) as SrNo
			,datename(month, Max(SO.DocumentDate))+''-''+Convert(varchar(20), Year(SO.DocumentDate)) as Month
			,Convert(numeric(18,2),Round(sum((SOD.Quantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Total Amount]
			,Convert(numeric(18,2),Round(sum((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Pending Amount]
			,''Document Wise'' as ReportGroupBy
			,''Year(SO.DocumentDate)=''+Convert(varchar(20),Year(SO.DocumentDate))+'' and Month(SO.DocumentDate)=''+Convert(varchar(20),Month(SO.DocumentDate)) as ParameterString
			,1 as DrillDownFlag
		From Munim001..SalesAdvice SO 
		Inner Join Munim001..SalesAdviceDetails SOD on SO.SalesAdviceId=SOD.SalesAdviceId and SOD.PendingQuantity>0 
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 Year(SO.DocumentDate)
			,Month(SO.DocumentDate)'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Document Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,Convert(numeric(18,2),Round(sum((SOD.Quantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Total Amount]
			,Convert(numeric(18,2),Round(sum((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Pending Amount]
			,''SO.SalesAdviceId=''+Convert(varchar(20),SO.SalesAdviceId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
		From Munim001..SalesAdvice SO 
		Inner Join Munim001..SalesAdviceDetails SOD on SO.SalesAdviceId=SOD.SalesAdviceId and SOD.PendingQuantity>0 
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId 
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+'
		Group by 
			 BRM.GodownName
			,CTM.CategoryName
			,SO.DocumentDate
			,SO.DocumentNo
			,SO.SalesAdviceId
			,BRM.BranchShortName
			'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.PendingQuantity as [Pend. Quantity]
			,SOD.Rate
			,SOD.DiscountRate as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.ItemAmount as [Item Amount]
			,Convert(numeric(18,2),SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity)) as [Pend. Amount]
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From Munim001..SalesAdvice SO 
		Inner Join Munim001..SalesAdviceDetails SOD on SO.SalesAdviceId=SOD.SalesAdviceId and SOD.PendingQuantity>0
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ItemMasterId=IM.ItemMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
		

End
GO

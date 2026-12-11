IF OBJECT_ID('dbo.ETSSP_ERPAccountMaster_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ETSSP_ERPAccountMaster_InsertUpdate];
GO

CREATE Proc [dbo].[ETSSP_ERPAccountMaster_InsertUpdate]
(
 @AccountMasterId numeric (18,0) output
,@EntryMode varchar (10)--Add,Edit
)
As
Begin

SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED 

Declare @ERPAccountMasterId numeric (18,0)

If @EntryMode='ADD'
Begin

	Insert Into Munim001..AccountMaster
	(
		CostGroupMasterId
		,BranchGodownMasterId
		,TransporterMasterId
		,AccountGroupMasterId
		,CreditAccountGroupMasterId
		,DebitAccountGroupMasterId
		,RepresentativeAccountMasterId
		,UnderGroupOfAccountMasterId
		,Layer1AccountGroupMasterId
		,Layer2AccountGroupMasterId
		,Layer3AccountGroupMasterId
		,Layer4AccountGroupMasterId
		,Layer5AccountGroupMasterId
		,AccountCode
		,AccountName
		,Address1
		,Address2
		,CityMasterId
		,PinCode
		,Phone1
		,Phone2
		,CSTNo
		,STNo
		,ReportUnderType
		,ContactPerson
		,ReferenceBy
		,ReferenceAddress
		,ReferencePhone1
		,ReferencePhone2
		,AccountIdentification
		,Division
		,UnAdjustedAmount
		,EMail
		,TransporterName
		,ECCNo
		,BankerName
		,BankBranch
		,BankAddress1
		,BankAddress2
		,BankAccountNo
		,SupplierMode
		,Nature
		,CreditAmountLimit
		,AllowBalanceRestrictForPayment
		,WarningOrContinueAtThisLimit
		,CashDiscountPercentage
		,RestrictionTypeForRegisteredItem
		,ExciseRange
		,ExciseDivision
		,VRFormNo
		,VRFormApprovedBy
		,VRFormCheckedBy
		,RegisterVendor
		,PANNo
		,DaysForCashDiscount
		,AutoJVBasedOnGrossOrNetAmount
		,SalesPriceOption
		,AlternateAccountName
		,TANNo
		,STCNo
		,CalculateDueDateBasedOn
		,RestrictOrderDueAmount
		,DefaultCreditOrDebit
		,AdditionalLicenseNo
		,RestrictUnadjustAmount
		,SourceFormId
		,FaxNo
		,AllowAddEdit
		,AmendNo
		,AmendDate
		,EntryComputer
		,EntryDateTime
		,EntryDepartmentMasterId
		,EntryUserMasterId
		,EntryVersion
		,EditComputer
		,EditDateTime
		,EditUserMasterId
		,EditDepartmentMasterId
		,EditVersion
		,LoginDetailsTransactionId
		,CategoryMasterId
		,AuthorizationRequired
		,DeActivated
		,IFSCCode
		,DistributorAccountMasterId
		,SpecialNote
		,RestrictUnadjustedTransactionInFinance
		,CreditLimitDays
		,ReportingToAccountMasterId
		,RateFormulaForId
		,DivisionMasterId
		,BankBookMasterId
		,AdminExecutiveAccountMasterId
		,ReferenceCreateForAdjustment
		,ReferenceAccountMasterId
		,RestrictOverDueOnInvoice
		,QcParameterCategory
		,MaxCashTransactionLimitOption
		,MaxCashLimitAmount
		,RestrictExpenseVoucherWithoutAllocation
		,ConsiderAccountWiseCashLimit
		,GSTNo
		,DefaultCurrencySetupId
		,GSTNoValidated
		,WhatsAppNumber
		,BillingMode
	)
	Select 
		 0 as CostGroupMasterId
		,(Case When UDF_DailyExpenseCompany_26 like '%<1>%' then 10
			   When UDF_DailyExpenseCompany_26 like '%<3>%' then 474
			   When UDF_DailyExpenseCompany_26 like '%<2>%' then 5
			   When UDF_DailyExpenseCompany_26 like '%<4>%' then 530
			   Else 0 end) as BranchGodownMasterId
		,0 as TransporterMasterId
		,0 as AccountGroupMasterId
		,3 as CreditAccountGroupMasterId
		,4 as DebitAccountGroupMasterId
		,EUM.AccountMasterId as RepresentativeAccountMasterId
		,0 as UnderGroupOfAccountMasterId
		,4 as Layer1AccountGroupMasterId
		,0 as Layer2AccountGroupMasterId
		,0 as Layer3AccountGroupMasterId
		,0 as Layer4AccountGroupMasterId
		,0 as Layer5AccountGroupMasterId
		,'P000000000' as AccountCode
		,AM.AccountName
		,SUBSTRING(AM.[Address],1,100) as Address1
		,(Case When Len(AM.[Address])<=100 then '-' else SUBSTRING(AM.[Address],101,200) end) as Address2
		,AM.CityId AS CityMasterId
		,AM.PinCode
		,AM.PhoneNo as Phone1
		,'' as Phone2
		,'' as CSTNo
		,'' as STNo
		,'B' as ReportUnderType
		,'' as ContactPerson
		,'' as ReferenceBy
		,'' as ReferenceAddress
		,'' as ReferencePhone1
		,'' as ReferencePhone2
		,'P' as AccountIdentification
		,'G' as Division
		,0 as UnAdjustedAmount
		,AM.EMail
		,'' as TransporterName
		,'' as ECCNo
		,'' as BankerName
		,'' as BankBranch
		,'' as BankAddress1
		,'' as BankAddress2
		,'' as BankAccountNo
		,'L' as SupplierMode
		,'Prospect' as Nature
		,0 as CreditAmountLimit
		,2 as AllowBalanceRestrictForPayment
		,0 as WarningOrContinueAtThisLimit
		,0 as CashDiscountPercentage
		,0 as RestrictionTypeForRegisteredItem
		,'' as ExciseRange
		,'' as ExciseDivision
		,'' as VRFormNo
		,'' as VRFormApprovedBy
		,'' as VRFormCheckedBy
		,0 as RegisterVendor
		,'' as PANNo
		,0 as DaysForCashDiscount
		,0 as AutoJVBasedOnGrossOrNetAmount
		,0 as SalesPriceOption
		,'' as AlternateAccountName
		,'' as TANNo
		,'' as STCNo
		,0 as CalculateDueDateBasedOn
		,0 as RestrictOrderDueAmount
		,1 as DefaultCreditOrDebit
		,'' as AdditionalLicenseNo
		,0 as RestrictUnadjustAmount
		,4 as SourceFormId
		,'' as FaxNo
		,0 as AllowAddEdit
		,0 as AmendNo
		,NULL AS AmendDate
		,'FieldForce_App' AS EntryComputer
		,AM.CreateDateTime as EntryDateTime
		,EUM.DepartmentMasterId as EntryDepartmentMasterId
		,EUM.UserMasterId as EntryUserMasterId
		,'' as EntryVersion
		,'' as EditComputer
		,NULL AS EditDateTime
		,0 AS EditUserMasterId
		,0 AS EditDepartmentMasterId
		,'' AS EditVersion
		,0 AS LoginDetailsTransactionId
		,AM.CategoryMasterId
		,0 AS AuthorizationRequired
		,0 AS DeActivated
		,'' AS IFSCCode
		,0 AS DistributorAccountMasterId
		,'' AS SpecialNote
		,0 AS RestrictUnadjustedTransactionInFinance
		,0 AS CreditLimitDays
		,0 AS ReportingToAccountMasterId
		,0 AS RateFormulaForId
		,0 AS DivisionMasterId
		,0 AS BankBookMasterId
		,0 AS AdminExecutiveAccountMasterId
		,0 AS ReferenceCreateForAdjustment
		,0 AS ReferenceAccountMasterId
		,0 AS RestrictOverDueOnInvoice
		,'' AS QcParameterCategory
		,0 AS MaxCashTransactionLimitOption
		,0 AS MaxCashLimitAmount
		,0 AS RestrictExpenseVoucherWithoutAllocation
		,0 AS ConsiderAccountWiseCashLimit
		,'' AS GSTNo
		,0 AS DefaultCurrencySetupId
		,0 AS GSTNoValidated
		,91 AS WhatsAppNumber
		,'' AS BillingMode
	From EthicsFieldForce..tblAccountMaster AM
	Inner Join EthicsFieldForce..tblUsers UM on AM.CreateBy=UM.UserId
	Left Join Munim001..UserMaster EUM on UM.ERPEmployeeId=EUM.AccountMasterId
	Left Join Munim001..UserMasterUDF EUMU on EUM.UserMasterId=EUMU.UserMasterId
	Where AM.AccountMasterId=@AccountMasterId

	Set @ERPAccountMasterId=SCOPE_IDENTITY()

	Insert Into Munim001..AccountMasterUDF
	(
		 AccountMasterId 
		,UDF_Region_4
		,UDF_IndustryType_4
		,UDF_ReferenceSource_4
	)
	Select
	Distinct
		 @ERPAccountMasterId as AccountMasterId 
		,Isnull(DDM1.DropdownValue,'') as UDF_Region_4
		,Isnull(DDM2.DropdownValue,'') as UDF_IndustryType_4
		,Isnull(DDM3.DropdownValue,'') as UDF_ReferenceSource_4
	From EthicsFieldForce..tblAccountMaster AM
	Left Join DropdownMasterDetails DDM1 on AM.DDMRegionId=DDM1.DropdownKeyId and DDM1.DropdownMasterId=7 
	Left Join DropdownMasterDetails DDM2 on AM.DDMIndustryTypeId=DDM2.DropdownKeyId and DDM2.DropdownMasterId=8
	Left Join DropdownMasterDetails DDM3 on AM.DDMReferenceSourceId=DDM3.DropdownKeyId and DDM3.DropdownMasterId=9
	Where 
		AM.AccountMasterId=@AccountMasterId

	Insert Into Munim001..ContactPersonDetail
	(
		 AccountMasterId
		,ContactPerson
		,Designation
		,Department
		,Phone1
		,Phone2
		,EMail
		,Location
		,Address
		,Remarks
		,BirthDate
		,AnniversaryDate
		,OriginalContactPersonDetailId
		,ChildContactPersonDetailId 
	)
	Select 
		 @ERPAccountMasterId as AccountMasterId
		,ContactPersonName as ContactPerson
		,'' as Designation
		,'' as Department
		,ContactPersonPhoneNo as Phone1
		,'' as Phone2
		,ContactPersonEmail as EMail
		,'' as Location
		,'' as Address
		,'' as Remarks
		,Null as BirthDate
		,Null as AnniversaryDate
		,0 as OriginalContactPersonDetailId
		,0 as ChildContactPersonDetailId 
	From EthicsFieldForce..tblAccountMaster 
	Where 
	AccountMasterId=@AccountMasterId and
	ContactPersonName<>'' 


	Declare @AccountCode NUMERIC (18,0)
	Select @AccountCode=Max(Convert(numeric(18,0),Right(AccountCode,8)))+1 From Munim001..AccountMaster Where AccountCode Like 'P0%'

	Update Munim001..AccountMaster Set AccountCode='P0'+Left('00000000',8-Len(@AccountCode))+Convert(varchar(10),@AccountCode) Where AccountMasterId=@ERPAccountMasterId

	Update EthicsFieldForce..tblAccountMaster set ERPAccountMasterId=@ERPAccountMasterId where AccountMasterId=@AccountMasterId

End


End
GO

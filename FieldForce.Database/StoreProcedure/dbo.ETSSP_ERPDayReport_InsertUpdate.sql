IF OBJECT_ID('dbo.ETSSP_ERPDayReport_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ETSSP_ERPDayReport_InsertUpdate];
GO

CREATE Proc [dbo].[ETSSP_ERPDayReport_InsertUpdate]
(
 @ExpenseId numeric (18,0)
)
As
Begin

	Declare @DayReportId numeric (18,0)
	Select 
		@DayReportId=DayReportId 
	From Munim001..DayReport 
	Where 
		EntryComputer='FFMSApp_Id='+Convert(varchar(20),@DayreportId)
	
	--Declare @DayReportDetailsId numeric (18,0)
	--Select 
	--	@DayReportDetailsId=SID.DayReportDetailsId 
	--From Munim001..DayReport SI
	--Inner Join Munim001..DayReportDetails SID on 
	--	SI.DayReportId=SID.DayReportId and 
	--	SI.EntryComputer='FFMSApp_Id='+Convert(varchar(20),@DayreportId) 
	--	--and SID.APIUniqueId=@InquiryDetailsId
	
	Declare @CompanyMasterId numeric (18,0)
	Declare @BranchGodownMasterId numeric (18,0)
	Declare @CategoryMasterId numeric (18,0)
	Declare @YearId numeric (18,0)
	Declare @DocumentNo numeric (18,0)
	Declare @DayReportDetailsId numeric (18,0)
		
		If Isnull(@DayReportId,0)=0  ---Add
		Begin

			Insert Into Munim001..DayReport
			(
				 CompanyMasterId
				,DivisionMasterId
				,BranchGodownMasterId
				,CategoryMasterId
				,DocumentNo
				,DocumentDate
				,ReferenceNo
				,ReferenceDate
				,BranchCurrencyRate
				,CompanyCurrencyRate
				,SourceFormId
				,NetAmount
				,AccountMasterId
				,YearId
				,AmendNo
				,AmendDate
				,EntryDateTime
				,EntryComputer
				,EntryUserMasterId
				,EntryDepartmentMasterId
				,EntryVersion
				,EditDateTime
				,EditComputer
				,EditUserMasterId
				,EditDepartmentMasterId
				,EditVersion
				,CommonSerialId
				,LoginDetailsTransactionId
				,TransactionCurrencySetupId
				,AuditLevel1Status
				,AuditLevel2Status
				,FinancialEffectDateOption
				,SpecialNote
				,AuthorizationRequired
				,FinancialPostingOption
			)
			Select 
				 I.CompanyMasterId
				,I.DivisionMasterId
				,I.BranchMasterId as BranchGodownMasterId
				,I.CategoryMasterId
				,0 as DocumentNo
				,I.ExpenseDate as DocumentDate
				,'ExpenseId='+Convert(varchar(20),I.ExpenseId) as ReferenceNo
				,I.ExpenseDate as ReferenceDate
				,1 as BranchCurrencyRate
				,1 as CompanyCurrencyRate
				,507 as SourceFormId
				,I.ExpenseAmount as NetAmount
				,EUM.AccountMasterId
				,(Select Max(CGC.YearId) From Munim001..CompanyGroupChild CGC Where CGC.CompanyMasterId=I.CompanyMasterId and CGC.OpeningDate<=I.ExpenseDate and CGC.ClosingDate>=I.ExpenseDate) as YearId
				,0 as AmendNo
				,Null as AmendDate
				,I.CreateDateTime as EntryDateTime
				,'FFMSApp_Id='+Convert(varchar(20),I.ExpenseId) as EntryComputer
				,EUM.UserMasterId as EntryUserMasterId
				,EUM.DepartmentMasterId as EntryDepartmentMasterId
				,'' as EntryVersion
				,NULL AS EditDateTime
				,'' AS EditComputer
				,0 AS EditUserMasterId
				,0 AS EditDepartmentMasterId
				,'' AS EditVersion
				,0 AS CommonSerialId
				,0 AS LoginDetailsTransactionId
				,1 AS TransactionCurrencySetupId
				,0 AS AuditLevel1Status
				,0 AS AuditLevel2Status
				,0 AS FinancialEffectDateOption
				,'' AS SpecialNote
				,0 AS AuthorizationRequired
				,2 AS FinancialPostingOption
			From EthicsFieldForce..tblExpense I
			Inner Join EthicsFieldForce..tblUsers U on I.CreateBy=U.UserId and I.ExpenseId=@ExpenseId
			Left Join Munim001..UserMaster EUM on U.ERPEmployeeId=EUM.AccountMasterId
			Where 
				I.ExpenseId=@ExpenseId

			Set @DayReportId=SCOPE_IDENTITY()  

			Select 
				 @CompanyMasterId=CompanyMasterId
				,@BranchGodownMasterId=BranchGodownMasterId
				,@CategoryMasterId=CategoryMasterId
				,@YearId=YearId
			From Munim001..DayReport where DayReportId=@DayReportId
		
			Select 
				@DocumentNo=Isnull(Max(DocumentNo),0)+1
			From Munim001..DayReport 
			Where 
				CompanyMasterId=@CompanyMasterId and 
				BranchGodownMasterId=@BranchGodownMasterId and
				CategoryMasterId=@CategoryMasterId and
				YearId=@YearId

			Update SI Set SI.DocumentNo=@DocumentNo From Munim001..DayReport SI where SI.DayReportId=@DayReportId

			Insert Into Munim001..DayReportDetails
		   (
				 DayReportId
				,CostGroupMasterId
				,SerialNo
				,Description
				,FromTime
				,ToTime
				,CityMasterId
				,AccountMasterId
				,AccountName
		   )
		   Select 
				 @DayReportId as DayReportId
				,EAM.CostGroupMasterId
				,1 as SerialNo
				,City.CityName as Description
				,Convert(datetime,Convert(varchar(10),Convert(date,I.ExpenseDate))+' 10:00:00.000') as FromTime
				,Convert(datetime,Convert(varchar(10),Convert(date,I.ExpenseDate))+' 19:00:00.000') as ToTime
				,City.ERPCityMasterId as CityMasterId
				,0 as AccountMasterId
				,'' as AccountName
			From EthicsFieldForce..tblExpense I
			Inner Join EthicsFieldForce..tblUsers U on I.CreateBy=U.UserId and I.ExpenseId=@ExpenseId
			Inner Join EthicsFieldForce..tblCityMaster City on I.CityId=City.CityId
			Left Join Munim001..UserMaster EUM on U.ERPEmployeeId=EUM.AccountMasterId
			Left Join Munim001..AccountMaster EAM on EUM.AccountMasterId=EAM.AccountMasterId
			Where 
				I.ExpenseId=@ExpenseId 

			Set @DayReportDetailsId=SCOPE_IDENTITY()

			Insert Into Munim001..DayReportExpenseDetails
		   (
				 DayReportDetailsId
				,DayReportId
				,AccountMasterId
				,ExpenseMasterId
				,ActualAmount
				,Amount
				,Remarks
				,ControlMode
				,DetailDescription
		   )
			Select 
				 @DayReportDetailsId AS DayReportDetailsId
				,@DayReportId AS DayReportId
				,ECMWE.ExpenseAccountMasterId as AccountMasterId
				,ECMWE.ExpenseMasterId
				,I.EligibleAmount as ActualAmount
				,I.ExpenseAmount as Amount
				,ECMWE.Remarks
				,ECMWE.ControlMode
				,I.Remarks as DetailDescription
			From EthicsFieldForce..tblExpense I
			Inner Join EthicsFieldForce..tblUsers U on I.CreateBy=U.UserId and I.ExpenseId=@ExpenseId
			Inner Join EthicsFieldForce..tblUserCategoryGrades UGC on U.UserCategoryGradeId=UGC.UserCategoryGradeId
			Inner Join EthicsFieldForce..tblCityMaster City on I.CityId=City.CityId
			Inner Join EthicsFieldForce..tblCityCategoryMaster CCM on City.CityCategoryId=CCM.CityCategoryId
			Inner Join Munim001..CategoryMaster ECCM on CCM.CityCategoryName=ECCM.CategoryName and ECCM.ApplicableFormId=20
			Inner Join EthicsFieldForce..tblExpenseTypeMaster ETM on I.ExpenseTypeId=ETM.ExpenseTypeId
			Inner Join Munim001..UserMaster EUM on U.ERPEmployeeId=EUM.AccountMasterId
			Inner Join Munim001..AccountMaster EAM on EUM.AccountMasterId=EAM.AccountMasterId
			Inner Join Munim001..ExpenseMaster EEM on ETM.ExpenseTypeName=ltrim(rtrim(EEM.ExpenseName))
			Inner Join Munim001..CategoryMaster ECM on UGC.UserCategoryGradeName=ECM.CategoryName and ECM.ApplicableFormId=6
			Inner Join Munim001..CategoryMasterWiseExpense ECMWE on ECM.CategoryMasterId=ECMWE.CategoryMasterId and EEM.ExpenseMasterId=ECMWE.ExpenseMasterId and ECCM.CategoryMasterId=ECMWE.CityCategoryMasterId
			Where 
				I.ExpenseId=@ExpenseId 
				
			Insert Into Munim001..DayReportFinanceDetails
			(
				 DayReportId
				,FormId
				,AccountMasterId
				,TransactionCurrencySetupId
				,SerialNo
				,Amount
				,DetailDescription
				,CreditOrDebit
				,ChequeNo
				,ChequeDate
				,UnAdjustedAmount
				,BranchCurrencyRate
				,CompanyCurrencyRate
				,ChequeClearingDate
				,ReferenceTransaction
				,Percentage
				,DayReportDetailsId
				,ReferenceCreateForAdjustment
				,ForeignFluctuationEffect
				,TableName
				,ReferenceDetailsTableName
				,ReferenceDetailsId
			)
			Select 
				 @DayReportId as DayReportId
				,507 as FormId
				,AccountMasterId
				,TransactionCurrencySetupId
				,1 as SerialNo
				,NetAmount as Amount
				,'' as DetailDescription
				,'C' as CreditOrDebit
				,0 as ChequeNo
				,NULL AS ChequeDate
				,0 AS UnAdjustedAmount
				,1 AS BranchCurrencyRate
				,1 AS CompanyCurrencyRate
				,NULL AS ChequeClearingDate
				,1 AS ReferenceTransaction
				,100 AS Percentage
				,0 AS DayReportDetailsId
				,1 AS ReferenceCreateForAdjustment
				,0 AS ForeignFluctuationEffect
				,'' AS TableName
				,'' AS ReferenceDetailsTableName
				,0 AS ReferenceDetailsId
			From Munim001..DayReport DR
			Where DayReportId=@DayReportId

			Union ALL
			
			Select 
				 @DayReportId as DayReportId
				,507 as FormId
				,DRED.AccountMasterId
				,DR.TransactionCurrencySetupId
				,2 as SerialNo
				,DRED.Amount as Amount
				,'' as DetailDescription
				,'D' as CreditOrDebit
				,0 as ChequeNo
				,NULL AS ChequeDate
				,0 AS UnAdjustedAmount
				,1 AS BranchCurrencyRate
				,1 AS CompanyCurrencyRate
				,NULL AS ChequeClearingDate
				,1 AS ReferenceTransaction
				,0 AS Percentage
				,0 AS DayReportDetailsId
				,0 AS ReferenceCreateForAdjustment
				,0 AS ForeignFluctuationEffect
				,'' AS TableName
				,'' AS ReferenceDetailsTableName
				,0 AS ReferenceDetailsId
			From Munim001..DayReport DR
			Inner Join Munim001..DayReportExpenseDetails DRED on DR.DayReportId=DRED.DayReportId
			Where DR.DayReportId=@DayReportId

			Insert Into Munim001..DayReportCostCenterDetails
			(
				 DayReportFinanceDetailsId
				,DayReportId
				,CostGroupMasterId
				,AccountMasterId
				,SerialNo
				,Amount
				,Remarks
				,CreditOrDebit
			)
			Select 
				 DRFD.DayReportFinanceDetailsId
				,DRFD.DayReportId
				,DRD.CostGroupMasterId
				,DRFD.AccountMasterId
				,DRFD.SerialNo
				,DRFD.Amount
				,'' as Remarks
				,DRFD.CreditOrDebit 
			From Munim001..DayReportFinanceDetails DRFD
			Inner Join Munim001..DayReportDetails DRD on DRFD.DayReportId=DRD.DayReportId  
			Where DRFD.DayReportId=@DayReportId	
						 
		End
		Else				---Update
		Begin

		Select 1
			/*

			Update SID Set
				 SID.Quantity=ID.Quantity
				,SID.UnitQuantity=ID.Quantity
				,SID.AlternateUnitQuantity=(ID.Quantity*SID.ConversionFactor)
			From Munim001..DayReportDetails SID
			Inner Join EthicsFieldForce..tblInquiryDetails ID on SID.APIUniqueId=ID.InquiryDetailsId and SID.DayReportId=@DayReportId

			Update SIDU Set
				 SIDU.UDF_ApproxValue_205=ID.Amount
				,SIDU.UDF_QuantityInSQF_205=ID.ConversionFactor
				,SIDU.UDF_ResultInBox_205=ID.Quantity 
				,SIDU.UDF_GetSQFFactor_205=ID.ConversionFactor
			From Munim001..DayReportDetails SID
			Inner Join EthicsFieldForce..tblInquiryDetails ID on SID.APIUniqueId=ID.InquiryDetailsId and SID.DayReportId=@DayReportId
			Inner Join Munim001..DayReportDetailsUDF SIDU on SID.DayReportDetailsId=SIDU.DayReportDetailsId
			
			*/

		End



End
GO

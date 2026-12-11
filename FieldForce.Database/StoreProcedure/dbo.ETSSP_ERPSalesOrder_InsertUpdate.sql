IF OBJECT_ID('dbo.ETSSP_ERPSalesOrder_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ETSSP_ERPSalesOrder_InsertUpdate];
GO

CREATE Proc [dbo].[ETSSP_ERPSalesOrder_InsertUpdate]
(
 @OrderId numeric (18,0)
)
As
Begin
	
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	Create Table #TempOrderDetails 
	(
		 AutoId int identity (1,1)
		,OrderId numeric (18,0)
		,OrderDetailsId numeric (18,0)	
	)
	Insert Into #TempOrderDetails
	Select 
		 OrderId
		,OrderDetailsId 
	From tblOrderDetails 
		Where 
		OrderId=@OrderId

	Declare @StartId int=1
	Declare @EndId int=(Select Count(1) From #TempOrderDetails)
	Declare @OrderDetailsId numeric (18,0)
	Declare @SalesOrderDetailsId numeric (18,0)

	While @StartId<=@EndId
	Begin

	Select @OrderDetailsId=OrderDetailsId From #TempOrderDetails Where AutoId=@StartId

	Declare @SalesOrderId numeric (18,0)
	Select 
		@SalesOrderId=SalesOrderId 
	From Munim001..SalesOrder 
	Where 
		EntryComputer='FFMSApp_Id='+Convert(varchar(20),@OrderId)

	Select 
		@SalesOrderDetailsId=SID.SalesOrderDetailsId 
	From Munim001..SalesOrder SI
	Inner Join Munim001..SalesOrderDetails SID on 
		SI.SalesOrderId=SID.SalesOrderId and 
		SI.EntryComputer='FFMSApp_Id='+Convert(varchar(20),@OrderId) and
		SID.SampleId=@OrderDetailsId
	
	Declare @CompanyMasterId numeric (18,0)
	Declare @BranchGodownMasterId numeric (18,0)
	Declare @CategoryMasterId numeric (18,0)
	Declare @YearId numeric (18,0)
	Declare @DocumentNo numeric (18,0)
	Declare @PartyAccountMasterId numeric (18,0)
	Declare @PaymentTermDays numeric (18,0)
	Declare @PaymentTermDescription varchar (100)

	Declare @TaxMasterId numeric (18,0)
	Declare @TaxAccountMasterId numeric (18,0)
	Declare @TaxRate_Insurance numeric (18,4)
	Declare @TaxRate_SGST numeric (18,4)
	Declare @TaxRate_CGST numeric (18,4)
	Declare @TaxRate_IGST numeric (18,4)
	Declare @TaxRate_TCS numeric (18,4)
	Declare @TaxRate_RoundOff numeric (18,4)
	Declare @TaxAccount_Insurance numeric (18,4)
	Declare @TaxAccount_SGST numeric (18,4)
	Declare @TaxAccount_CGST numeric (18,4)
	Declare @TaxAccount_IGST numeric (18,4)
	Declare @TaxAccount_TCS numeric (18,4)
	Declare @TaxAccount_RoundOff numeric (18,4)

	Select 
		 @PartyAccountMasterId=AM.ERPAccountMasterId 
		,@TaxMasterId=O.DDMTransactionTypeId
	From EthicsFieldForce..tblOrder O
	Inner Join EthicsFieldForce..tblAccountMaster AM on O.AccountMasterId=AM.AccountMasterId and O.OrderId=@OrderId


	Select 
		 @TaxAccountMasterId=Isnull(Max(TM.DefaultAccountMasterId),0)
		
		,@TaxRate_Insurance=Isnull(Max(Case When SerialNo=3 and TaxDescription='Insurance' Then Rate Else 0 End),0)
		,@TaxRate_SGST=Isnull(Max(Case When SerialNo=4 and TaxDescription='SGST' Then Rate Else 0 End),0)
		,@TaxRate_CGST=Isnull(Max(Case When SerialNo=5 and TaxDescription='CGST' Then Rate Else 0 End),0)
		,@TaxRate_IGST=Isnull(Max(Case When SerialNo=6 and TaxDescription='IGST' Then Rate Else 0 End),0)
		,@TaxRate_TCS=Isnull(Max(Case When SerialNo=8 and TaxDescription='TCS' Then Rate Else 0 End),0)
		,@TaxRate_RoundOff=Isnull(Max(Case When SerialNo=12 and TaxDescription='Round Off' Then Rate Else 0 End),0)
		
		,@TaxAccount_Insurance=Isnull(Max(Case When SerialNo=3 and TaxDescription='Insurance' Then AccountMasterId Else 0 End),0)
		,@TaxAccount_SGST=Isnull(Max(Case When SerialNo=4 and TaxDescription='SGST' Then AccountMasterId Else 0 End),0)
		,@TaxAccount_CGST=Isnull(Max(Case When SerialNo=5 and TaxDescription='CGST' Then AccountMasterId Else 0 End),0)
		,@TaxAccount_IGST=Isnull(Max(Case When SerialNo=6 and TaxDescription='IGST' Then AccountMasterId Else 0 End),0)
		,@TaxAccount_TCS=Isnull(Max(Case When SerialNo=8 and TaxDescription='TCS' Then AccountMasterId Else 0 End),0)
		,@TaxAccount_RoundOff=Isnull(Max(Case When SerialNo=12 and TaxDescription='Round Off' Then AccountMasterId Else 0 End),0)
	From Munim001..TaxMasterDetails TD
	Inner Join Munim001..TaxMaster TM on TD.TaxMasterId=TM.TaxMasterId
	where TD.TaxMasterId=@TaxMasterId

	Select 
		 @PaymentTermDescription=Description
		,@PaymentTermDays=Days
	From Munim001..AccountMasterPaymentTerm Where AccountMasterId=@PartyAccountMasterId and TransactionStage=5
		
		If Isnull(@SalesOrderId,0)=0  ---Add
		Begin

			Insert Into Munim001..SalesOrder
			(
				 CompanyMasterId
				,DivisionMasterId
				,BranchGodownMasterId
				,CategoryMasterId
				,PartyAccountMasterId
				,RepresentativeAccountMasterId
				,AgentAccountMasterId
				,ContactAccountMasterId
				,TransporterMasterId
				,ShippingAddressId
				,TaxMasterId
				,ConsigneeAccountMasterId
				,AuthorisedPersonAccountMasterId
				,CommonSerialId
				,TaxAccountMasterId
				,DocumentDate
				,DocumentNo
				,ReferenceDate
				,ReferenceNo
				,ContactPersonName
				,TransporterName
				,BillingMode
				,GrossAmount
				,NetAmount
				,LandedAmount
				,TaxAccountMasterId1
				,TaxPercentage1
				,TaxAmount1
				,TaxAccountMasterId2
				,TaxPercentage2
				,TaxAmount2
				,TaxAccountMasterId3
				,TaxPercentage3
				,TaxAmount3
				,TaxAccountMasterId4
				,TaxPercentage4
				,TaxAmount4
				,TaxAccountMasterId5
				,TaxPercentage5
				,TaxAmount5
				,TaxAccountMasterId6
				,TaxPercentage6
				,TaxAmount6
				,TaxAccountMasterId7
				,TaxPercentage7
				,TaxAmount7
				,TaxAccountMasterId8
				,TaxPercentage8
				,TaxAmount8
				,TaxAccountMasterId9
				,TaxPercentage9
				,TaxAmount9
				,TaxAccountMasterId10
				,TaxPercentage10
				,TaxAmount10
				,TaxAccountMasterId11
				,TaxPercentage11
				,TaxAmount11
				,TaxAccountMasterId12
				,TaxPercentage12
				,TaxAmount12
				,SpecialNote
				,AuthorizationRequired
				,BranchCurrencyRate
				,CompanyCurrencyRate
				,BookedAt
				,Destination
				,PackingDetails
				,VesselFlightNo
				,FinalDestination
				,CountryOrigin
				,CountryDestination
				,PreCarriageBy
				,PreCarrier
				,VehicleNo
				,DriverName
				,DriverLicenceNo
				,InsurancePercentage
				,InsuranceAmount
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
				,LoginDetailsTransactionId
				,TransactionCurrencySetupId
				,RateCalculationFormula
				,AllowCarryForwardRate
				,SourceFormId
				,CalculateDueDateBasedOn
				,PaymentTermBasedOnGrossorNetAmount
				,FreightRate
				,DefaultRateOption
				,FreightQuantity
				,FreightAmount
				,FreightInTaxColumn
				,PartyShippingAddressId
				,ConsigneeShippingAddressId
				,RRLRDate
				,RRLRNo
				,RepresentativeName
				,ContactPersonDetailId
				,TransactionFlowIdentification
				,BookedPortCode
				,DestinationPortCode
				,BL_IR_No
				,BL_IR_Date
				,BL_IR_Amount
				,AllowCarryForwardDiscountRate
				,AllowCarryForwardAdditionalDiscountRate
				,DoNotAllowCarryForwardFreeQuantity
				,DoNotAllowCarryForwardAdditionalFreeQuantity
				,isDigitalSignatureRequired
				,QuantityFormula
			)
			Select 
				 I.CompanyMasterId
				,I.DivisionMasterId
				,I.BranchMasterId as BranchGodownMasterId
				,I.CategoryMasterId
				,AM.ERPAccountMasterId as PartyAccountMasterId
				,U.ERPEmployeeId as RepresentativeAccountMasterId
				,Isnull(AM1.AccountMasterId,0) as AgentAccountMasterId
				,0 as ContactAccountMasterId
				,0 as TransporterMasterId
				,I.ShippingAddressId
				,I.DDMTransactionTypeId as TaxMasterId
				,Isnull(AM2.AccountMasterId,0) as ConsigneeAccountMasterId
				,0 as AuthorisedPersonAccountMasterId
				,0 as CommonSerialId
				,@TaxAccountMasterId as TaxAccountMasterId
				,I.OrderDate as DocumentDate
				,0 as DocumentNo
				,I.OrderDate as ReferenceDate
				,'OrderId='+Convert(varchar(20),I.OrderId) as ReferenceNo
				,I.ContactPersonName
				,'' as TransporterName
				,(Case When I.DDMFreightTermsId=1 Then 'Ex-Factory' else 'For' end) as BillingMode
				,0 as GrossAmount
				,0 as NetAmount
				,0 as LandedAmount
				,0 as TaxAccountMasterId1
				,0 as TaxPercentage1
				,0 as TaxAmount1
				,0 as TaxAccountMasterId2
				,0 as TaxPercentage2
				,0 as TaxAmount2
				,@TaxAccount_Insurance as TaxAccountMasterId3
				,0 as TaxPercentage3
				,0 as TaxAmount3
				,@TaxAccount_SGST as TaxAccountMasterId4
				,0 as TaxPercentage4
				,0 as TaxAmount4
				,@TaxAccount_CGST as TaxAccountMasterId5
				,0 as TaxPercentage5
				,0 as TaxAmount5
				,@TaxAccount_IGST as TaxAccountMasterId6
				,0 as TaxPercentage6
				,0 as TaxAmount6
				,0 as TaxAccountMasterId7
				,0 as TaxPercentage7
				,0 as TaxAmount7
				,@TaxAccount_TCS as TaxAccountMasterId8
				,@TaxRate_TCS as TaxPercentage8
				,0 as TaxAmount8
				,0 as TaxAccountMasterId9
				,0 as TaxPercentage9
				,0 as TaxAmount9
				,0 as TaxAccountMasterId10
				,0 as TaxPercentage10
				,0 as TaxAmount10
				,0 as TaxAccountMasterId11
				,0 as TaxPercentage11
				,0 as TaxAmount11
				,@TaxAccount_RoundOff as TaxAccountMasterId12
				,0 as TaxPercentage12
				,0 as TaxAmount12
				,I.Remarks as SpecialNote
				,1 as AuthorizationRequired
				,1 as BranchCurrencyRate
				,1 as CompanyCurrencyRate
				,'' as BookedAt
				,'' as Destination
				,'' as PackingDetails
				,'' as VesselFlightNo
				,'' as FinalDestination
				,'' as CountryOrigin
				,'' as CountryDestination
				,'' as PreCarriageBy
				,'' as PreCarrier
				,'' as VehicleNo
				,'' as DriverName
				,'' as DriverLicenceNo
				,0 as InsurancePercentage
				,0 as InsuranceAmount
				,(Select Max(CGC.YearId) From Munim001..CompanyGroupChild CGC Where CGC.CompanyMasterId=I.CompanyMasterId and CGC.OpeningDate<=I.OrderDate and CGC.ClosingDate>=I.OrderDate) as YearId
				,0 as AmendNo
				,Null as AmendDate
				,I.CreateDateTime as EntryDateTime
				,'FFMSApp_Id='+Convert(varchar(20),I.OrderId) as EntryComputer
				,EUM.UserMasterId as EntryUserMasterId
				,EUM.DepartmentMasterId as EntryDepartmentMasterId
				,'' as EntryVersion
				,NULL AS EditDateTime
				,'' AS EditComputer
				,0 AS EditUserMasterId
				,0 AS EditDepartmentMasterId
				,'' AS EditVersion
				,0 as LoginDetailsTransactionId
				,1 as TransactionCurrencySetupId
				,'<SALE>' as RateCalculationFormula
				,1 as AllowCarryForwardRate
				,207 as SourceFormId
				,0 as CalculateDueDateBasedOn
				,0 as PaymentTermBasedOnGrossorNetAmount
				,0 as FreightRate
				,0 as DefaultRateOption
				,0 as FreightQuantity
				,0 as FreightAmount
				,0 as FreightInTaxColumn
				,ShippingAddressId as PartyShippingAddressId
				,0 as ConsigneeShippingAddressId
				,NULL AS RRLRDate
				,'' AS RRLRNo
				,'' AS RepresentativeName
				,0 AS ContactPersonDetailId
				,1 AS TransactionFlowIdentification
				,'' AS BookedPortCode
				,'' AS DestinationPortCode
				,'' AS BL_IR_No
				,NULL AS BL_IR_Date
				,0 AS BL_IR_Amount
				,0 AS AllowCarryForwardDiscountRate
				,0 AS AllowCarryForwardAdditionalDiscountRate
				,0 AS DoNotAllowCarryForwardFreeQuantity
				,0 AS DoNotAllowCarryForwardAdditionalFreeQuantity
				,0 AS isDigitalSignatureRequired
				,'' AS QuantityFormula

			From EthicsFieldForce..tblOrder I
			Inner Join EthicsFieldForce..tblUsers U on I.CreateBy=U.UserId and I.OrderId=@OrderId
			Inner Join EthicsFieldForce..tblAccountMaster AM on I.AccountMasterId=AM.AccountMasterId 
			Left Join EthicsFieldForce..tblAccountMaster AM1 on I.DistributorAccountMasterId=AM1.AccountMasterId
			Left Join EthicsFieldForce..tblAccountMaster AM2 on I.ConsigneeAccountMasterId=AM2.AccountMasterId
			Left Join Munim001..UserMaster EUM on U.ERPEmployeeId=EUM.AccountMasterId
			Where 
				I.OrderId=@OrderId

			Set @SalesOrderId=SCOPE_IDENTITY()  
	
			Insert Into Munim001..SalesOrderUDf
			(
				 SalesOrderId
				,UDF_FreightPaidBy_207
				,UDF_OctroiPaidBy_207
				,UDF_ProjectType_207
				,UDF_ProjectDescription_207
				,UDF_Application_207
				,UDF_SalesType_207
			)
			Select 
				 @SalesOrderId
				,(Case When DDMFreightTermsId=1 Then 'To Pay' else 'Paid' end) as UDF_FreightPaidBy_207
				,'N/A' as UDF_OctroiPaidBy_207
				,'Other' as UDF_ProjectType_207
				,'N/A' as UDF_ProjectDescription_207
				,'Other' as UDF_Application_207
				,'Retail' as UDF_SalesType_207
			From tblOrder 
				Where OrderId=@OrderId

			Insert Into Munim001..SalesOrderTerms
			(
				 SalesOrderId
				,TermsAndCondition1
				,TermsAndCondition2
			)
			Select 
				 @SalesOrderId
				,TermsAndCondition as TermsAndCondition1
				,'' as TermsAndCondition2
			From tblOrder 
			Where OrderId=@OrderId

			Insert Into Munim001..SalesOrderPaymentTerm
			(
				 SalesOrderId
				,SerialNo
				,Description
				,EventName
				,Days
				,Percentage
				,Amount
				,PaidAmount
				,DueDate
				,UnAdjustedPaidAmount
				,ForwardTransactionCount
				,BranchCurrencyRate
				,CompanyCurrencyRate
				,RestrictPayment
				,TransactionCurrencySetupId
				,TransactionStage
				,ConsiderAdjustment
				,AutoRoundOffAmount
				,AllowWithoutPayment
				,ShortCloseAmount
				,ExcessAmount
				,NetAmountDifference
				,AmountDifferenceForForwardedQuantity
				,RestrictedAmount
				,SystemShortCloseAmount
				,SystemExcessAmount
				,UpdatedCancellationAmount
				,PaymentFlag
				,AmountFlag
				,NonPaidAmount
			)
			Select 
			 	 @SalesOrderId as SalesOrderId
				,1 as SerialNo
				,Isnull(@PaymentTermDescription,'After Invoice') as Description
				,'Invoice' as EventName
				,Isnull(@PaymentTermDays,0) as Days
				,100 as Percentage
				,0 as Amount
				,0 as PaidAmount
				,DateAdd(Day,Isnull(@PaymentTermDays,0),OrderDate) DueDate
				,0 as UnAdjustedPaidAmount
				,0 as ForwardTransactionCount
				,1 as BranchCurrencyRate
				,1 as CompanyCurrencyRate
				,0 as RestrictPayment
				,1 as TransactionCurrencySetupId
				,5 as TransactionStage
				,0 as ConsiderAdjustment
				,0 as AutoRoundOffAmount
				,0 as AllowWithoutPayment
				,0 as ShortCloseAmount
				,0 as ExcessAmount
				,0 as NetAmountDifference
				,0 as AmountDifferenceForForwardedQuantity
				,0 as RestrictedAmount
				,0 as SystemShortCloseAmount
				,0 as SystemExcessAmount
				,0 as UpdatedCancellationAmount
				,'P' as PaymentFlag
				,'G' as AmountFlag
				,0 as NonPaidAmount
			From EthicsFieldForce..tblOrder Where OrderId=@OrderId
		
			Insert Into Munim001..SalesOrderTaxStructure
			(
				 SalesOrderId
				,SerialNo
				,TaxDescription
				,Rate
				,AddDeduction
				,AccountMasterId
				,CarryForward
				,TaxType
				,RoundOff
				,AllowNegative
				,AllowEdit
				,RestrictAmount
				,CalculateLandedAmount
				,FieldName
				,Formula
				,AllowItemLevelTaxStructure
				,TaxMasterDetailsId
				,ItemLevelRoundOff
				,SeparateFinanceEffect
				,CarryForwardManualTax
			)
			Select 
				 @SalesOrderId as SalesOrderId
				,TMD.SerialNo
				,TMD.TaxDescription
				,(Case When TMD.AllowItemLevelTaxStructure=1 Then 0 else  TMD.Rate end) as Rate
				,TMD.AddDeduction
				,TMD.AccountMasterId
				,TMD.CarryForward
				,TMD.TaxType
				,TMD.RoundOff
				,TMD.AllowNegative
				,TMD.AllowEdit
				,TMD.RestrictAmount
				,TMD.CalculateLandedAmount
				,TMD.FieldName
				,TMD.Formula
				,TMD.AllowItemLevelTaxStructure
				,TMD.TaxMasterDetailsId
				,TMD.ItemLevelRoundOff
				,TMD.SeparateFinanceEffect
				,TMD.CarryForwardManualTax
			From tblOrder O
			Inner Join Munim001..TaxMaster TM on O.DDMTransactionTypeId=TM.TaxMasterId 
			Inner Join Munim001..TaxMasterDetails TMD on TM.TaxMasterId=TMD.TaxMasterId
			Where O.OrderId=@OrderId 
			Order by TMD.SerialNo

			Select 
				 @CompanyMasterId=CompanyMasterId
				,@BranchGodownMasterId=BranchGodownMasterId
				,@CategoryMasterId=CategoryMasterId
				,@YearId=YearId
			From Munim001..SalesOrder where SalesOrderId=@SalesOrderId
		
			Select 
				@DocumentNo=Isnull(Max(DocumentNo),0)+1
			From Munim001..SalesOrder 

			Where 
				CompanyMasterId=@CompanyMasterId and 
				BranchGodownMasterId=@BranchGodownMasterId and
				CategoryMasterId=@CategoryMasterId and
				YearId=@YearId

			Update SI Set SI.DocumentNo=@DocumentNo From Munim001..SalesOrder SI where SI.SalesOrderId=@SalesOrderId
			Update tblOrder set DocumentNo=@DocumentNo where OrderId=@OrderId

			Insert Into Munim001..TransactionWiseAuthorizedPerson
			(
				 ReferenceId
				,UserMasterId
				,SourceFormId
				,TableName
				,AuthorizationDone
				,SequenceNo
				,RequiredAuthorizationMessage
				,AuthorizationCriteria
				,ConditionalAuthorization
				,FurtherUsedDateTime
			)
			Select Distinct
				 @SalesOrderId as ReferenceId
				,UM.UserMasterId
				,207 as SourceFormId
				,'SalesOrder' as TableName
				,0 as AuthorizationDone
				,5 as SequenceNo
				,0 as RequiredAuthorizationMessage
				,4 as AuthorizationCriteria
				,1 as ConditionalAuthorization
				,NULL AS FurtherUsedDateTime
			From Munim001..CategoryAuthorizationDetails CAD
			Inner Join Munim001..UserMaster UM on CAD.AuthorizedByEmployeeAccountMasterId=UM.AccountMasterId
			Where CAD.CategoryMasterId=@CategoryMasterId and SequenceNo=5

			Insert Into Munim001..TransactionWiseAuthorizedPersonCondition
			Select 
				 TransactionWiseAuthorizedPersonId
				,'Select 1 From SalesOrder Where SalesOrderId=[SalesOrder|SalesOrderId]' as AuthorizationCondition
				,'Select 1 From SalesOrder Where SalesOrderId='+Convert(varchar(20),@SalesOrderId) as  ExecutedCondition
				,1 as ConditionResult 
			From Munim001..TransactionWiseAuthorizedPerson
			Where 
				TableName='SalesOrder' and ReferenceId=@SalesOrderId

			Insert Into Munim001..AuthorizationMessage
			(
				 ReferenceId
				,TableName
				,UserMasterId
				,EntryDateTime
				,AttainedDateTime
				,AuthorizationDone
				,SourceFormId
				,RequiredAuthorizationMessage
				,Restricted
				,IsPopupMessageForMobile
				,IsPopupStatus
				,PopupMessageDateTime
				,DeletedTime
			)
			Select Distinct 
				 @SalesOrderId as ReferenceId
				,'SalesOrder' as TableName
				,UM.UserMasterId as UserMasterId
				,Getdate() as EntryDateTime
				,NULL AS AttainedDateTime
				,0 AS AuthorizationDone
				,207 AS SourceFormId
				,0 AS RequiredAuthorizationMessage
				,0 AS Restricted
				,0 AS IsPopupMessageForMobile
				,0 AS IsPopupStatus
				,NULL AS PopupMessageDateTime
				,NULL AS DeletedTime
			From Munim001..CategoryAuthorizationDetails CAD
			Inner Join Munim001..UserMaster UM on CAD.AuthorizedByEmployeeAccountMasterId=UM.AccountMasterId
			Where CAD.CategoryMasterId=@CategoryMasterId and SequenceNo=5

		End
		Else	---Update
		Begin

			Print (@SalesOrderId)

		End

		If Isnull(@SalesOrderDetailsId,0)=0   -----Add
		Begin

			Insert Into Munim001..SalesOrderDetails
		    (
				 SalesOrderId
				,SalesQuotationDetailsId
				,ItemMasterId
				,CostGroupMasterId
				,GodownMasterId
				,ParentSalesOrderDetailsId
				,GetInwardDetailsId
				,SampleId
				,SerialNo
				,Quantity
				,PendingQuantity
				,PendingForecastQuantity
				,CancelledQuantity
				,TransactionMode
				,Unit
				,Rate
				,ReferenceRate
				,RateperQuantity
				,DiscountRate
				,DiscountAmount
				,ItemAmount
				,ExpectedDispatchDays
				,ExpectedDispatchDate
				,PackingDetails
				,Remarks
				,DetailDescription
				,ConsiderPurity
				,ConversionFactor
				,UnitQuantity
				,AlternateUnitQuantity
				,LandedAmount
				,ShippingMark
				,SampleNo
				,ConsPurityInPendingQuantity
				,TaxPercentage1
				,TaxAmount1
				,TaxPercentage2
				,TaxAmount2
				,TaxPercentage3
				,TaxAmount3
				,TaxPercentage4
				,TaxAmount4
				,TaxPercentage5
				,TaxAmount5
				,TaxPercentage6
				,TaxAmount6
				,TaxPercentage7
				,TaxAmount7
				,TaxPercentage8
				,TaxAmount8
				,TaxPercentage9
				,TaxAmount9
				,TaxPercentage10
				,TaxAmount10
				,TaxPercentage11
				,TaxAmount11
				,TaxPercentage12
				,TaxAmount12
				,AmendNo
				,DesignNo
				,RequiredSampleApprovalDispatch
				,RequiredSampleWithDispatch
				,Purity
				,ExcessQuantity
				,FreeQuantity
				,AdditionalDiscountRate
				,SchemeDetailsId
				,AuthorizedQuantity
				,ProductRateGenerationDetailsId
				,PackSize
				,SampleQuantity
				,LoginDetailsTransactionId
				,ReferenceDataIdentification
				,ItemInterTransferQuanityCompareOptionTransactionMode
				,ScheduleDeliverySalesOrderDetailsId
				,AdditionalFreeQuantity
				,ClaimQuantity
				,AdditionalDiscountType
				,MatchTotUnitQtyOrTotAltUnitQty
				,ConsumptionMasterId
				,ConsumptionMasterAmendNo
				,BillingDate
				,ScheduleOrProposnateBased
				,InventoryUpdate
				,ProposnateSalesOrderDetailsId
				,ProposnatePercentage
				,MRP
				,MRPProductRateGenerationDetailsId
				,TolerancePercentage
				,ToleranceType
				,ToleranceConsideredIdentification
				,ProcessMasterId
				,IsPackSizeManualChange
		   )

		   Select 
				 @SalesOrderId as SalesOrderId
				,0 as SalesQuotationDetailsId
				,ID.ProductId as ItemMasterId
				,0 as CostGroupMasterId
				,0 as GodownMasterId
				,0 as ParentSalesOrderDetailsId
				,0 as GetInwardDetailsId
				,ID.OrderDetailsId as SampleId
				,@StartId as SerialNo
				,ID.Quantity
				,ID.Quantity as PendingQuantity
				,ID.Quantity as PendingForecastQuantity
				,0 as CancelledQuantity
				,'U' as TransactionMode
				,ID.Unit
				,ID.Rate
				,ID.Rate as ReferenceRate
				,1 as RateperQuantity
				,ID.Discount as DiscountRate
				,ID.DiscountAmount as DiscountAmount
				,ID.Amount as ItemAmount
				,0 as ExpectedDispatchDays
				,Isnull(I.ExpectedDispatchDate,I.OrderDate) as ExpectedDispatchDate
				,'' as PackingDetails
				,'' as Remarks
				,'' as DetailDescription
				,0 as ConsiderPurity
				,IM.ConversionFactor as ConversionFactor
				,ID.Quantity as UnitQuantity
				,ID.Quantity*IM.ConversionFactor as AlternateUnitQuantity
				,ID.Amount as LandedAmount
				,'' as ShippingMark
				,'' as SampleNo
				,0 as ConsPurityInPendingQuantity
				,0 as TaxPercentage1
				,0 as TaxAmount1
				,0 as TaxPercentage2
				,0 as TaxAmount2
				,@TaxRate_Insurance as TaxPercentage3
				,Round((ID.Amount*@TaxRate_Insurance/100),2) as TaxAmount3
				,@TaxRate_SGST as TaxPercentage4
				,Round((ID.Amount+Round((ID.Amount*@TaxRate_Insurance/100),2))*@TaxRate_SGST/100,2) as TaxAmount4
				,@TaxRate_CGST as TaxPercentage5
				,Round((ID.Amount+Round((ID.Amount*@TaxRate_Insurance/100),2))*@TaxRate_CGST/100,2) as TaxAmount5
				,@TaxRate_IGST as TaxPercentage6
				,Round((ID.Amount+Round((ID.Amount*@TaxRate_Insurance/100),2))*@TaxRate_IGST/100,2) as TaxAmount6
				,0 as TaxPercentage7
				,0 as TaxAmount7
				,0 as TaxPercentage8
				,0 as TaxAmount8
				,0 as TaxPercentage9
				,0 as TaxAmount9
				,0 as TaxPercentage10
				,0 as TaxAmount10
				,0 as TaxPercentage11
				,0 as TaxAmount11
				,0 as TaxPercentage12
				,0 as TaxAmount12
				,0 as AmendNo
				,'' as DesignNo
				,0 as RequiredSampleApprovalDispatch
				,0 as RequiredSampleWithDispatch
				,100 as Purity
				,0 as ExcessQuantity
				,0 as FreeQuantity
				,Id.AdditionalDiscount as AdditionalDiscountRate
				,ID.SchemeDetailsId as SchemeDetailsId
				,ID.Quantity as AuthorizedQuantity
				,ID.PriceListDetailsId as ProductRateGenerationDetailsId
				,0 as PackSize
				,0 as SampleQuantity
				,0 as LoginDetailsTransactionId
				,'A' as ReferenceDataIdentification
				,0 as ItemInterTransferQuanityCompareOptionTransactionMode
				,0 as ScheduleDeliverySalesOrderDetailsId   ---Update as SalesOrderDetailsId
				,0 as AdditionalFreeQuantity
				,0 as ClaimQuantity
				,(Case When ID.AdditionalDiscount>0 Then 'F' Else '' End) as AdditionalDiscountType
				,'' as MatchTotUnitQtyOrTotAltUnitQty
				,0 as ConsumptionMasterId
				,0 as ConsumptionMasterAmendNo
				,I.OrderDate as BillingDate
				,'N' as ScheduleOrProposnateBased
				,1 asInventoryUpdate
				,0 as ProposnateSalesOrderDetailsId  ----Update as SalesOrderDetailsId
				,100 as ProposnatePercentage
				,ID.MRP
				,0 as MRPProductRateGenerationDetailsId
				,0 as TolerancePercentage
				,0 as ToleranceType
				,0 as ToleranceConsideredIdentification
				,0 as ProcessMasterId
				,0 as IsPackSizeManualChange
		   From EthicsFieldForce..tblOrderDetails ID 
		   Inner Join EthicsFieldForce..tblOrder I on ID.OrderId=I.OrderId
		   Inner Join Munim001..ItemMaster IM on ID.ProductId=IM.ItemMasterId and ID.OrderId=@OrderId
		   Where 
				ID.OrderId=@OrderId and 
				ID.OrderDetailsId=@OrderDetailsId

			Set @SalesOrderDetailsId=SCOPE_IDENTITY()  

			Update Munim001..SalesOrderDetails Set ScheduleDeliverySalesOrderDetailsId=@SalesOrderDetailsId,ProposnateSalesOrderDetailsId=@SalesOrderDetailsId where SalesOrderDetailsId=@SalesOrderDetailsId

			Update SO Set 
				 SO.GrossAmount=Isnull(SOD.ItemAmount,0)
				,SO.NetAmount=(Isnull(SOD.ItemAmount,0)+Isnull(SOD.TaxAmount3,0)+Isnull(SOD.TaxAmount4,0)+Isnull(SOD.TaxAmount5,0)+Isnull(SOD.TaxAmount6,0))
				,SO.LandedAmount=Isnull(SOD.ItemAmount,0)
				,SO.TaxAmount3=Isnull(SOD.TaxAmount3,0)
				,SO.TaxAmount4=Isnull(SOD.TaxAmount4,0)
				,SO.TaxAmount5=Isnull(SOD.TaxAmount5,0)
				,SO.TaxAmount6=Isnull(SOD.TaxAmount6,0)
			From Munim001..SalesOrder SO
			Inner Join (Select 
							 SalesOrderID
							,Sum(ItemAmount) as ItemAmount 
							,Sum(TaxAmount3) as TaxAmount3
							,Sum(TaxAmount4) as TaxAmount4
							,Sum(TaxAmount5) as TaxAmount5
							,Sum(TaxAmount6) as TaxAmount6
						From Munim001..SalesOrderDetails 
							Where SalesOrderId=@SalesOrderId 
						Group by 
							SalesOrderId
						) as SOD on SO.SalesOrderId=SOD.SalesOrderId and SO.SalesOrderId=@SalesOrderId
			
			Update Munim001..SalesOrder Set NetAmount=Round(NetAmount,0), TaxAmount12=Round(NetAmount,0)-NetAmount Where SalesOrderId=@SalesOrderId

			Update SOPT Set SOPT.Amount=SO.GrossAmount,SOPT.NetAmountDifference=(SO.NetAmount-SO.GrossAmount)
			From Munim001..SalesOrder SO
			Inner Join Munim001..SalesOrderPaymentTerm SOPT on SO.SalesOrderId=SOPT.SalesOrderId and SO.SalesOrderId=@SalesOrderId

			Insert Into Munim001..SalesOrderDetailsUDf
			(
				 SalesOrderDetailsId
				,SalesOrderId
			)
			Select 
				 @SalesOrderDetailsId as SalesOrderDetailsId
				,@SalesOrderId as SalesOrderId
			From EthicsFieldForce..tblOrderDetails ID
			Where 
				ID.OrderId=@OrderId and 
				ID.OrderDetailsId=@OrderDetailsId			 
		End
		Else				---Update
		Begin

			Update SID Set
				 SID.Quantity=ID.Quantity
				,SID.UnitQuantity=ID.Quantity
				,SID.AlternateUnitQuantity=(ID.Quantity*SID.ConversionFactor)
				,SID.DiscountAmount=ID.DiscountAmount
				,SID.ItemAmount=ID.Amount
			From Munim001..SalesOrderDetails SID
			Inner Join EthicsFieldForce..tblOrderDetails ID on SID.SampleId=ID.OrderDetailsId and SID.SalesOrderId=@SalesOrderId
		

			Update Munim001..SalesOrderDetails Set ScheduleDeliverySalesOrderDetailsId=@SalesOrderDetailsId,ProposnateSalesOrderDetailsId=@SalesOrderDetailsId where SalesOrderDetailsId=@SalesOrderDetailsId

			Update SO Set 
				 SO.GrossAmount=Isnull(SOD.ItemAmount,0)
				,SO.NetAmount=(Isnull(SOD.ItemAmount,0)+Isnull(SOD.TaxAmount3,0)+Isnull(SOD.TaxAmount4,0)+Isnull(SOD.TaxAmount5,0)+Isnull(SOD.TaxAmount6,0))
				,SO.LandedAmount=Isnull(SOD.ItemAmount,0)
				,SO.TaxAmount3=Isnull(SOD.TaxAmount3,0)
				,SO.TaxAmount4=Isnull(SOD.TaxAmount4,0)
				,SO.TaxAmount5=Isnull(SOD.TaxAmount5,0)
				,SO.TaxAmount6=Isnull(SOD.TaxAmount6,0)
			From Munim001..SalesOrder SO
			Inner Join (Select 
							 SalesOrderID
							,Sum(ItemAmount) as ItemAmount 
							,Sum(TaxAmount3) as TaxAmount3
							,Sum(TaxAmount4) as TaxAmount4
							,Sum(TaxAmount5) as TaxAmount5
							,Sum(TaxAmount6) as TaxAmount6
						From Munim001..SalesOrderDetails 
							Where SalesOrderId=@SalesOrderId 
						Group by 
							SalesOrderId
						) as SOD on SO.SalesOrderId=SOD.SalesOrderId and SO.SalesOrderId=@SalesOrderId
			
			Update Munim001..SalesOrder Set NetAmount=Round(NetAmount,0), TaxAmount12=Round(NetAmount,0)-NetAmount Where SalesOrderId=@SalesOrderId

			Update SOPT Set SOPT.Amount=SO.GrossAmount,SOPT.NetAmountDifference=(SO.NetAmount-SO.GrossAmount)
			From Munim001..SalesOrder SO
			Inner Join Munim001..SalesOrderPaymentTerm SOPT on SO.SalesOrderId=SOPT.SalesOrderId and SO.SalesOrderId=@SalesOrderId


		End
	
		Set @SalesOrderDetailsId=0
		Set @StartId=@StartId+1
	End

End
GO

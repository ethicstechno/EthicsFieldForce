IF OBJECT_ID('dbo.ETSSP_ERPSalesInquiry_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ETSSP_ERPSalesInquiry_InsertUpdate];
GO

CREATE Proc [dbo].[ETSSP_ERPSalesInquiry_InsertUpdate]
(
 @InquiryId numeric (18,0)
,@InquiryDetailsId numeric (18,0)
)
As
Begin

	Declare @SalesInquiryId numeric (18,0)
	Select 
		@SalesInquiryId=SalesInquiryId 
	From Munim001..SalesInquiry 
	Where 
		EntryComputer='FFMSApp_Id='+Convert(varchar(20),@InquiryId)
	
	Declare @SalesInquiryDetailsId numeric (18,0)
	Select 
		@SalesInquiryDetailsId=SID.SalesInquiryDetailsId 
	From Munim001..SalesInquiry SI
	Inner Join Munim001..SalesInquiryDetails SID on 
		SI.SalesInquiryId=SID.SalesInquiryId and 
		SI.EntryComputer='FFMSApp_Id='+Convert(varchar(20),@InquiryId) and
		SID.APIUniqueId=@InquiryDetailsId
	
	Declare @CompanyMasterId numeric (18,0)
	Declare @BranchGodownMasterId numeric (18,0)
	Declare @CategoryMasterId numeric (18,0)
	Declare @YearId numeric (18,0)
	Declare @DocumentNo numeric (18,0)

		
		If Isnull(@SalesInquiryId,0)=0  ---Add
		Begin

			Insert Into Munim001..SalesInquiry
			(
				 CompanyMasterId
				,DivisionMasterId
				,BranchGodownMasterId
				,CategoryMasterId
				,PartyAccountMasterId
				,RepresentativeAccountMasterId
				,AgentAccountMasterId
				,ContactAccountMasterId
				,CommonSerialId
				,DocumentDate
				,DocumentNo
				,ReferenceDate
				,ReferenceNo
				,ContactPersonName
				,SourceOfInquiry
				,ClosingDate
				,SpecialNote
				,AuthorizationRequired
				,CompanyCurrencyRate
				,BranchCurrencyRate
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
				,SourceFormId
				,RepresentativeName
				,ContactPersonDetailId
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
				,0 as CommonSerialId
				,I.InquiryDate as DocumentDate
				,0 as DocumentNo
				,I.InquiryDate as ReferenceDate
				,'InquiryId='+Convert(varchar(20),I.InquiryId) as ReferenceNo
				,I.ContactPersonName
				,'' as SourceOfInquiry
				,DateAdd(Day,7,I.InquiryDate) as ClosingDate
				,I.Remarks as SpecialNote
				,0 as AuthorizationRequired
				,1 as CompanyCurrencyRate
				,1 as BranchCurrencyRate
				,(Select Max(CGC.YearId) From Munim001..CompanyGroupChild CGC Where CGC.CompanyMasterId=I.CompanyMasterId and CGC.OpeningDate<=I.InquiryDate and CGC.ClosingDate>=I.InquiryDate) as YearId
				,0 as AmendNo
				,NULL as AmendDate
				,I.CreateDateTime as EntryDateTime
				,'FFMSApp_Id='+Convert(varchar(20),I.InquiryId) as EntryComputer
				,EUM.UserMasterId as EntryUserMasterId
				,EUM.DepartmentMasterId as EntryDepartmentMasterId
				,'' as EntryVersion
				,NULL AS EditDateTime
				,'' AS EditComputer
				,0 AS EditUserMasterId
				,0 AS EditDepartmentMasterId
				,'' AS EditVersion
				,0 AS LoginDetailsTransactionId
				,1 AS TransactionCurrencySetupId
				,205 as SourceFormId
				,'' as RepresentativeName
				,0 as ContactPersonDetailId 
			From EthicsFieldForce..tblInquiry I
			Inner Join EthicsFieldForce..tblUsers U on I.CreateBy=U.UserId and I.InquiryId=@InquiryId
			Inner Join EthicsFieldForce..tblAccountMaster AM on I.AccountMasterId=AM.AccountMasterId 
			Left Join EthicsFieldForce..tblAccountMaster AM1 on i.DistributorAccountMasterId=AM1.AccountMasterId
			Left Join Munim001..UserMaster EUM on U.ERPEmployeeId=EUM.AccountMasterId
			Where 
				I.InquiryId=@InquiryId

			Set @SalesInquiryId=SCOPE_IDENTITY()  
	
			Insert Into Munim001..SalesInquiryUDf
			(
				SalesInquiryId
			)
			Select @SalesInquiryId

			Select 
				 @CompanyMasterId=CompanyMasterId
				,@BranchGodownMasterId=BranchGodownMasterId
				,@CategoryMasterId=CategoryMasterId
				,@YearId=YearId
			From Munim001..SalesInquiry where SalesInquiryId=@SalesInquiryId
		
			Select 
				@DocumentNo=Isnull(Max(DocumentNo),0)+1
			From Munim001..SalesInquiry 
			Where 
				CompanyMasterId=@CompanyMasterId and 
				BranchGodownMasterId=@BranchGodownMasterId and
				CategoryMasterId=@CategoryMasterId and
				YearId=@YearId

			Update SI Set SI.DocumentNo=@DocumentNo From Munim001..SalesInquiry SI where SI.SalesInquiryId=@SalesInquiryId


		End
		Else	---Update
		Begin

			Print (@SalesInquiryId)

		End

		If Isnull(@SalesInquiryDetailsId,0)=0   -----Add
		Begin

			Insert Into Munim001..SalesInquiryDetails
		   (
				 SalesInquiryId
				,ItemMasterId
				,SalesQuotationDetailsId
				,CostGroupMasterId
				,GodownMasterId
				,SerialNo
				,Quantity
				,Remarks
				,DetailDescription
				,TransactionMode
				,Unit
				,RequiredSampleApprovalQuot
				,RequiredSampleApprovalDispatch
				,RequiredSampleWithDispatch
				,ChangableItem
				,ConversionFactor
				,UnitQuantity
				,AlternateUnitQuantity
				,AmendNo
				,DesignNo
				,Purity
				,PackSize
				,SampleQuantity
				,LoginDetailsTransactionId
				,SampleInwardDetailsId
				,EvaluationStatus
				,APIUniqueId
				,GodownMasterAPIDetailId
		   )

		   Select 
				 @SalesInquiryId as SalesInquiryId
				,ID.ProductId as ItemMasterId
				,0 as SalesQuotationDetailsId
				,0 as CostGroupMasterId
				,0 as GodownMasterId
				,0 as SerialNo
				,ID.Quantity
				,'' as Remarks
				,'' as DetailDescription
				,'U' as TransactionMode
				,IM.Unit
				,0 as RequiredSampleApprovalQuot
				,0 as RequiredSampleApprovalDispatch
				,0 as RequiredSampleWithDispatch
				,0 as ChangableItem
				,IM.ConversionFactor
				,ID.Quantity as UnitQuantity
				,ID.Quantity*IM.ConversionFactor as AlternateUnitQuantity
				,0 as AmendNo
				,'' as DesignNo
				,100 as Purity
				,0 as PackSize
				,0 as SampleQuantity
				,0 as LoginDetailsTransactionId
				,0 as SampleInwardDetailsId
				,0 as EvaluationStatus
				,@InquiryDetailsId as APIUniqueId
				,0 as GodownMasterAPIDetailId
		   From EthicsFieldForce..tblInquiryDetails ID 
		   Inner Join Munim001..ItemMaster IM on ID.ProductId=IM.ItemMasterId and ID.InquiryId=@InquiryId
		   Where 
				ID.InquiryId=@InquiryId and 
				ID.InquiryDetailsId=@InquiryDetailsId

			Set @SalesInquiryDetailsId=SCOPE_IDENTITY()  

			Insert Into Munim001..SalesInquiryDetailsUDf
			(
				 SalesInquiryDetailsId
				,SalesInquiryId
				,UDF_ApproxValue_205
				,UDF_QuantityInSQF_205
				,UDF_ResultInBox_205
				,UDF_GetSQFFactor_205
			)
			Select 
				 @SalesInquiryDetailsId as SalesInquiryDetailsId
				,@SalesInquiryId as SalesInquiryId
				,Id.Amount as UDF_ApproxValue_205
				,ID.Quantity*ID.ConversionFactor as UDF_QuantityInSQF_205
				,ID.Quantity as UDF_ResultInBox_205
				,ID.ConversionFactor as UDF_GetSQFFactor_205
			From EthicsFieldForce..tblInquiryDetails ID
			Where 
				ID.InquiryId=@InquiryId and 
				ID.InquiryDetailsId=@InquiryDetailsId			 
		End
		Else				---Update
		Begin

			Update SID Set
				 SID.Quantity=ID.Quantity
				,SID.UnitQuantity=ID.Quantity
				,SID.AlternateUnitQuantity=(ID.Quantity*SID.ConversionFactor)
			From Munim001..SalesInquiryDetails SID
			Inner Join EthicsFieldForce..tblInquiryDetails ID on SID.APIUniqueId=ID.InquiryDetailsId and SID.SalesInquiryId=@SalesInquiryId

			Update SIDU Set
				 SIDU.UDF_ApproxValue_205=ID.Amount
				,SIDU.UDF_QuantityInSQF_205=ID.ConversionFactor
				,SIDU.UDF_ResultInBox_205=ID.Quantity 
				,SIDU.UDF_GetSQFFactor_205=ID.ConversionFactor
			From Munim001..SalesInquiryDetails SID
			Inner Join EthicsFieldForce..tblInquiryDetails ID on SID.APIUniqueId=ID.InquiryDetailsId and SID.SalesInquiryId=@SalesInquiryId
			Inner Join Munim001..SalesInquiryDetailsUDF SIDU on SID.SalesInquiryDetailsId=SIDU.SalesInquiryDetailsId
			

		End



End
GO

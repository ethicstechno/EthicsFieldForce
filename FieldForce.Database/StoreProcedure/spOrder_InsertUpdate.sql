/****** Object:  StoredProcedure [dbo].[spOrder_InsertUpdate] ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spOrder_InsertUpdate')
BEGIN
	DROP PROCEDURE [dbo].[spOrder_InsertUpdate]
END
GO

CREATE PROCEDURE [dbo].[spOrder_InsertUpdate]
(
	 @pOrderId numeric(18,0) = 0
	,@pOrderDate Datetime
	,@pOrderMode tinyint = 0
	,@pCategoryMasterId int = 0
	,@pAccountMasterId numeric(18,0) = 0
	,@pContactPersonName varchar(50) = ''
	,@pDistributorAccountMasterId numeric(18,0) = 0
	,@pRemarks varchar(500) = ''
	,@pFilePath varchar(500) = ''
	,@pStatusId tinyint = 0
	,@pCompanyMasterId numeric(18,0) = 0
	,@pBranchMasterId numeric(18,0) = 0
	,@pDivisionMasterId numeric(18,0) = 0
	,@pModeOfCommunication int = 0
	,@pFilePath2 varchar(500) = null
	,@pFilePath3 varchar(500) = null
	,@pFilePath4 varchar(500) = null
	,@pEntrySystem smallint = 0
	,@pDDMCurrencySetupId numeric(18,0) = 0
	,@pDDMTransactionTypeId numeric(18,0) = 0
	,@pConsigneeAccountMasterId numeric(18,0) = 0
	,@pShippingAddressId numeric(18,0) = 0
	,@pShippingAddress varchar(250) = ''
	,@pDDMFreightTermsId numeric(18,0) = 0
	,@pExpectedDispatchDate date = null
	,@pCreditDays int = 0
	,@pTermsAndCondition varchar(1000) = ''
	,@pUserId numeric(18,0) = 0
	,@pParameterString varchar(1000) = ''
	,@pSourceFormId bigint = 214
	,@pReturnValue numeric(18,0) = 0 output
)
AS
BEGIN
	BEGIN TRY
		BEGIN TRANSACTION
		SET NOCOUNT ON;

		If Isnull(@pOrderId, 0) = 0
		Begin
			DECLARE @pDocumentNo numeric(18,0) = 0
			SELECT @pDocumentNo = ISNULL(MAX(DocumentNo), 0) + 1 FROM [dbo].[tblOrder] WITH (NOLOCK)

			INSERT INTO [dbo].[tblOrder]
			(
				 OrderDate
				,OrderMode
				,CategoryMasterId
				,AccountMasterId
				,ContactPersonName
				,DistributorAccountMasterId
				,Remarks
				,FilePath
				,StatusId
				,IsActive
				,CommandId
				,CreateBy
				,CreateDateTime
				,CompanyMasterId
				,BranchMasterId
				,DivisionMasterId
				,ModeOfCommunication
				,FilePath2
				,FilePath3
				,FilePath4
				,DocumentNo
				,DDMCurrencySetupId
				,DDMTransactionTypeId
				,ConsigneeAccountMasterId
				,ShippingAddressId
				,ShippingAddress
				,DDMFreightTermsId
				,ExpectedDispatchDate
				,CreditDays
				,TermsAndCondition
				,SourceFormId
			)
			VALUES
			(
				 @pOrderDate
				,@pOrderMode
				,@pCategoryMasterId
				,@pAccountMasterId
				,@pContactPersonName
				,@pDistributorAccountMasterId
				,@pRemarks
				,@pFilePath
				,@pStatusId
				,1
				,1
				,@pUserId
				,Getdate()
				,@pCompanyMasterId
				,@pBranchMasterId
				,@pDivisionMasterId
				,@pModeOfCommunication
				,@pFilePath2
				,@pFilePath3
				,@pFilePath4
				,@pDocumentNo
				,@pDDMCurrencySetupId
				,@pDDMTransactionTypeId
				,@pConsigneeAccountMasterId
				,@pShippingAddressId
				,@pShippingAddress
				,@pDDMFreightTermsId
				,@pExpectedDispatchDate
				,@pCreditDays
				,@pTermsAndCondition
				,@pSourceFormId
			)

			Set @pOrderId = SCOPE_IDENTITY()
			SET @pReturnValue = @pOrderId
		End
		Else
		Begin
			Update tblOrder Set
				 CategoryMasterId = @pCategoryMasterId
				,OrderMode = @pOrderMode
				,AccountMasterId = @pAccountMasterId
				,ContactPersonName = @pContactPersonName
				,DistributorAccountMasterId = @pDistributorAccountMasterId
				,Remarks = @pRemarks
				,FilePath = @pFilePath
				,StatusId = @pStatusId
				,UpdateBy = @pUserId
				,UpdateDateTime = Getdate()
				,CommandId = 2
				,CompanyMasterId = @pCompanyMasterId
				,BranchMasterId = @pBranchMasterId
				,DivisionMasterId = @pDivisionMasterId
				,ModeOfCommunication = @pModeOfCommunication
				,FilePath2 = @pFilePath2
				,FilePath3 = @pFilePath3
				,FilePath4 = @pFilePath4
				,DDMCurrencySetupId = @pDDMCurrencySetupId
				,DDMTransactionTypeId = @pDDMTransactionTypeId
				,ConsigneeAccountMasterId = @pConsigneeAccountMasterId
				,ShippingAddressId = @pShippingAddressId
				,ShippingAddress = @pShippingAddress
				,DDMFreightTermsId = @pDDMFreightTermsId
				,ExpectedDispatchDate = @pExpectedDispatchDate
				,CreditDays = @pCreditDays
				,TermsAndCondition = @pTermsAndCondition
			Where OrderId = @pOrderId

			Set @pReturnValue = @pOrderId
		End

		COMMIT TRANSACTION
		Return @pOrderId
	END TRY
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		IF @@TRANCOUNT > 0
		BEGIN
			ROLLBACK TRANSACTION
		END

		RAISERROR (@ErrorMessage, @ErrorSeverity, @ErrorState);
	END CATCH;
END
GO

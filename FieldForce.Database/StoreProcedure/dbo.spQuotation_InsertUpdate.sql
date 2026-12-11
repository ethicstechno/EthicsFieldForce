IF OBJECT_ID('dbo.spQuotation_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spQuotation_InsertUpdate];
GO

--exec spQuotationDetails_Get 1
CREATE PROCEDURE [dbo].[spQuotation_InsertUpdate]
(
	 @pQuotationId numeric (18,0)
	,@pQuotationDate Datetime
	,@pQuotationMode tinyint
	,@pCategoryMasterId int
	,@pAccountMasterId numeric (18,0) 
	,@pContactPersonName varchar (50)
	,@pDistributorAccountMasterId numeric (18,0) 
	,@pRemarks varchar (500)
	,@pFilePath varchar (500)
	,@pStatusId tinyint
	,@pUserId  numeric (18,0) 
	,@pCompanyMasterId numeric (18,0) =0
	,@pBranchMasterId numeric (18,0)  =0
	,@pDivisionMasterId numeric (18,0)  =0
	,@pModeOfCommunication int=0
	,@pFilePath2 varchar(500) =null
	,@pFilePath3 varchar(500) =null
	,@pFilePath4 varchar(500) =null
	,@pDDMCurrencySetupId NUMERIC (18,0)  
	,@pDDMTransactionTypeId NUMERIC (18,0) 
	,@pConsigneeAccountMasterId NUMERIC (18,0) 
	,@pShippingAddressId NUMERIC (18,0) 
	,@pShippingAddress VARCHAR (250)
	,@pDDMFreightTermsId NUMERIC (18,0) 
	,@pExpectedDispatchDate DATE
	,@pCreditDays INT
	,@pTermsAndCondition VARCHAR(1000)
	,@pParameterString VARCHAR(1000) = ''
	,@pSourceFormId BIGINT = 213
	,@pReturnValue NUMERIC (18,0) OUTPUT
)	
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pReturnValue = 0

	DECLARE @pAuthoriseId NUMERIC(18,0) = 0,
		@pAuthoriseStatusId TINYINT = 0,
		@pAuthoriseRemarks VARCHAR(500) = ''

	CREATE TABLE #FFMS_AuthoriseTable
	(
		ReportingToId DECIMAL(18,0),
		StatusId TINYINT,
		Remarks VARCHAR(500)
	)

	INSERT INTO #FFMS_AuthoriseTable
	EXEC spAuthoriseUserGet @pUserId, @pQuotationId, 'tblQuotation'

	SET @pAuthoriseId = ISNULL((SELECT ReportingToId FROM #FFMS_AuthoriseTable),0)

	SET @pAuthoriseRemarks = ISNULL((SELECT Remarks FROM #FFMS_AuthoriseTable),'')

	SET @pAuthoriseStatusId = ISNULL((SELECT StatusId FROM #FFMS_AuthoriseTable),0)


	SET NOCOUNT ON;
		
	IF Isnull(@pQuotationId,0)=0
	BEGIN

		DECLARE @pDocumentNo numeric(18,0)= 0

		SELECT @pDocumentNo = ISNULL(MAX(DocumentNo),0) + 1
		FROM tblQuotation WITH(NOLOCK)

		INSERT INTO [dbo].[tblQuotation]
		(
			QuotationDate
			,QuotationMode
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
			,AuthorisedBy1UserId
			,AuthorisedBy1Status
			,AuthorisedBy1Remarks
			,AuthorisedBy1DateTime
			,SourceFormId

		)
		VALUES
		(
			@pQuotationDate
			,@pQuotationMode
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
			,@pAuthoriseId
			,@pAuthoriseStatusId
			,@pAuthoriseRemarks
			,GETDATE()
			,@pSourceFormId
		)

		Set @pQuotationId=SCOPE_IDENTITY()  
		SET @pReturnValue = @pQuotationId

	END
	ELSE
	BEGIN

		UPDATE tblQuotation 
		SET 
			CategoryMasterId=@pCategoryMasterId
			,QuotationMode=@pQuotationMode
			,AccountMasterId=@pAccountMasterId
			,ContactPersonName=@pContactPersonName
			,DistributorAccountMasterId=@pDistributorAccountMasterId
			,Remarks=@pRemarks
			,FilePath=@pFilePath
			,StatusId=@pStatusId
			,UpdateBy=@pUserId
			,UpdateDateTime=Getdate()
			,CommandId=2
			,CompanyMasterId =@pCompanyMasterId
			,BranchMasterId=@pBranchMasterId
			,DivisionMasterId=@pDivisionMasterId
			,ModeOfCommunication=@pModeOfCommunication
			,FilePath2=@pFilePath2
			,FilePath3=@pFilePath3
			,FilePath4=@pFilePath4
			,DDMCurrencySetupId = @pDDMCurrencySetupId 
			,DDMTransactionTypeId = @pDDMTransactionTypeId 
			,ConsigneeAccountMasterId = @pConsigneeAccountMasterId
			,ShippingAddressId = @pShippingAddressId 
			,ShippingAddress = @pShippingAddress 
			,DDMFreightTermsId = @pDDMFreightTermsId 
			,ExpectedDispatchDate = @pExpectedDispatchDate 
			,CreditDays = @pCreditDays
			,TermsAndCondition = @pTermsAndCondition
			,AuthorisedBy1UserId = @pAuthoriseId
			,AuthorisedBy1Status = @pAuthoriseStatusId
			,AuthorisedBy1Remarks = @pAuthoriseRemarks
			,AuthorisedBy1DateTime = GETDATE()
		Where QuotationId=@pQuotationId

		Set @pQuotationId=@pQuotationId
		SET @pReturnValue = @pQuotationId

	End
	
	IF OBJECT_ID('tempdb.dbo.#FFMS_AuthoriseTable','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #FFMS_AuthoriseTable

	END

	Return @pReturnValue

END
GO

IF OBJECT_ID('dbo.spQuotationPendingGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spQuotationPendingGet];
GO

CREATE PROCEDURE spQuotationPendingGet
( 
	@pQuotationId NUMERIC (18,0),
	@pUserId INT = 0,
	@pParameterString VARCHAR(1000) = ''
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;  
		
	DECLARE @pDDMCurrencySetupId NUMERIC(18, 0) = 0
	,@pDDMTransactionTypeId NUMERIC(18, 0) = 0
	,@pDDMFreightTermsId NUMERIC(18, 0) = 0
	
	SET @pDDMCurrencySetupId= ISNULL(( SELECT DropdownMasterId
									FROM DropDownMaster 
									WHERE DropdownName = 'Currency'), 0)

	SET @pDDMTransactionTypeId = ISNULL(( SELECT DropdownMasterId
									FROM DropDownMaster 
									WHERE DropdownName = 'TransactionType'), 0)

	SET @pDDMFreightTermsId = ISNULL(( SELECT DropdownMasterId
									FROM DropDownMaster 
									WHERE DropdownName = 'FreightTerms'), 0)

	DECLARE @l_CategoryMasterId numeric(18, 0) = 0,
	@l_CategoryName varchar(250) = ''

	SET @l_CategoryMasterId = ISNULL((SELECT TOP 1 CategoryMasterId FROM tblCategoryMaster WHERE FormId = 214 ) , 0)
	SET @l_CategoryName = ISNULL((SELECT TOP 1 CategoryName FROM tblCategoryMaster WHERE FormId = 214  ), '')

	SELECT
		0 AS OrderId  -- Goletar.Nikunj 20250604
		, FORMAT(CAST(GETDATE() AS DATE), 'dd/MM/yyyy') AS OrderDate
		, O.AccountMasterId
		, AM.AccountName 
		, O.ContactPersonName
		, AM.CityId
		, CT.CityName+', '+SM.StateName+', '+CM.CountryName AS CityName
		, @l_CategoryMasterId as CategoryMasterId
		, @l_CategoryName as CategoryName
		, O.QuotationMode as OrderMode
		,(CASE WHEN ISNULL(O.QuotationMode, 0) = 0 THEN 'Personally' ELSE (CASE WHEN O.QuotationMode = 1 THEN 'Phone' ELSE 'Email' END) END) AS OrderModeName  -- Goletar.Nikunj 20250604
		, OD.Amount AS OrderAmount
		, O.Remarks
		,O.FilePath  -- Goletar.Nikunj 20250604
		,O.StatusId AS OrderStatusId  -- Goletar.Nikunj 20250604
		,(CASE WHEN O.StatusId = 0 THEN 'Raised' WHEN O.StatusId = 1 THEN 'Pending' WHEN O.StatusId = 2 THEN 'Completed' ELSE 'Other' END) AS OrderStatusName
		,(UM.FirstName + ' ' + UM.LastName) AS UserName
		, FORMAT (GETDATE(), 'dd/MM/yyyy hh:mm:ss tt') AS CreateDateTime
		, O.DistributorAccountMasterId
		, AM1.AccountName AS DistributorAccountName
		,O.CompanyMasterId
		,O.BranchMasterId
		,O.DivisionMasterId
		,O.ModeOfCommunication
		,O.FilePath2   -- Goletar.Nikunj 20250604
		,O.FilePath3  -- Goletar.Nikunj 20250604
		,O.FilePath4  -- Goletar.Nikunj 20250604
		,ISNULL(CM1.CompanyName,'') AS CompanyName
		,ISNULL(BM.BranchName,'') AS BranchName
		,ISNULL(DV.DivisionName,'') AS DivisionName
		,O.DocumentNo
		,ISNULL(DDMCurrencySetupId, 0) AS DDMCurrencySetupId 
		,ISNULL(DDMTransactionTypeId, 0) AS DDMTransactionTypeId 
		,ISNULL(ConsigneeAccountMasterId, 0) AS ConsigneeAccountMasterId 
		,ISNULL(ShippingAddressId, 0) AS ShippingAddressId 
		,ISNULL(ShippingAddress, '') AS ShippingAddress 
		,ISNULL(DDMFreightTermsId, 0) AS DDMFreightTermsId 
		,FORMAT(O.ExpectedDispatchDate, 'dd-MM-yyyy') AS ExpectedDispatchDate    -- Goletar.Nikunj 20250604
		,ISNULL(CreditDays, 0) AS CreditDays
		,ISNULL(TermsAndCondition, '') AS TermsAndCondition
		,ISNULL(DMD1.DropdownValue, '') AS TransactionTypeName
		,ISNULL(CN.AccountName, '') AS ConsigneeName
		,ISNULL(DMD4.DropdownValue, '') AS FreightTermsName
		,O.AuthorisedBy1UserId
		,O.AuthorisedBy1Status
		,O.AuthorisedBy1Remarks
		,O.AuthorisedBy1DateTime
		,O.AuthorisedBy2UserId
		,O.AuthorisedBy2Status
		,O.AuthorisedBy2Remarks
		,O.AuthorisedBy2DateTime
		,O.QuotationId AS PreviousDocumentId   -- Goletar.Nikunj 20250604
	FROM tblQuotation O WITH (NOLOCK)
	INNER JOIN (SELECT QuotationId,SUM(Amount) AS Amount,VisitStatus FROM tblQuotationDetails GROUP BY QuotationId,VisitStatus) AS OD ON O.QuotationId = OD.QuotationId
	AND O.QuotationId = @pQuotationId
	AND O.IsActive=1
	AND O.AuthorisedBy1Status = 1
	AND O.AuthorisedBy2Status = 1
	INNER JOIN tblAccountMaster AM ON O.AccountMasterId = AM.AccountMasterId
	INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
	INNER JOIN tblCityMaster CT WITH (NOLOCK) ON CT.CityId = AM.CityId
	INNER JOIN tblStateMaster SM WITH (NOLOCK) ON CT.StateID = SM.StateID
	INNER JOIN tblCountryMaster CM WITH (NOLOCK) ON SM.CountryID = CM.CountryID
	INNER JOIN tblCategoryMaster CTM ON O.CategoryMasterId = CTM.CategoryMasterId
	--INNER JOIN tblCategoryMaster CTM1 ON O.OrderMode = CTM1.CategoryMasterId
	LEFT JOIN tblAccountMaster AM1 ON O.DistributorAccountMasterId = AM1.AccountMasterId
	LEFT JOIN tblDivisionMaster DV WITH (NOLOCK) ON O.DivisionMasterId = DV.DivisionMasterId
	LEFT JOIN tblCompanyMaster CM1 WITH (NOLOCK) ON O.CompanyMasterId = CM1.CompanyMasterId
	LEFT JOIN tblBranchMaster BM WITH (NOLOCK) ON O.BranchMasterId = BM.BranchMasterId
	LEFT JOIN DropdownMasterDetails DMD WITH (NOLOCK)
	ON DMD.DropdownMasterId = @pDDMCurrencySetupId
	AND DMD.DropdownKeyId = O.DDMCurrencySetupId
	LEFT JOIN DropdownMasterDetails DMD1 WITH (NOLOCK)
	ON DMD1.DropdownMasterId = @pDDMTransactionTypeId
	AND DMD1.DropdownKeyId = O.DDMTransactionTypeId
	LEFT JOIN DropdownMasterDetails DMD4 WITH (NOLOCK)
	ON DMD4.DropdownMasterId = @pDDMFreightTermsId
	AND DMD4.DropdownKeyId = O.DDMFreightTermsId
	LEFT JOIN tblAccountMaster CN WITH (NOLOCK)
	ON CN.AccountMasterId = O.ConsigneeAccountMasterId
	ORDER BY O.QuotationId DESC

END
GO

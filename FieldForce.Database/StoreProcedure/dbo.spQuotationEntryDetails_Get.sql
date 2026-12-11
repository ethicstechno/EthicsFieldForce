IF OBJECT_ID('dbo.spQuotationEntryDetails_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spQuotationEntryDetails_Get];
GO

CREATE PROCEDURE spQuotationEntryDetails_Get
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
			, @pDDMTransactionTypeId NUMERIC(18, 0) = 0
			, @pDDMFreightTermsId NUMERIC(18, 0) = 0
	
			SET @pDDMCurrencySetupId= ISNULL(( SELECT DropdownMasterId
											FROM DropDownMaster 
											WHERE DropdownName = 'Currency'), 0)

			SET @pDDMTransactionTypeId = ISNULL(( SELECT DropdownMasterId
											FROM DropDownMaster 
											WHERE DropdownName = 'TransactionType'), 0)

			SET @pDDMFreightTermsId = ISNULL(( SELECT DropdownMasterId
											FROM DropDownMaster 
											WHERE DropdownName = 'FreightTerms'), 0)
	
	SELECT 
		O.QuotationId
		, FORMAT(CAST(O.QuotationDate AS DATE), 'dd/MM/yyyy') AS QuotationDate
		, O.AccountMasterId
		, AM.AccountName 
		, O.ContactPersonName
		, AM.CityId
		, CT.CityName+', '+SM.StateName+', '+CM.CountryName AS CityName
		, O.CategoryMasterId
		, CTM.CategoryName
		, O.QuotationMode
		, ISNULL(CTM1.CategoryName, '') AS QuotationModeName
		, OD.Amount AS QuotationAmount
		, O.Remarks
		, O.FilePath
		, O.StatusId AS QuotationStatusId
		, (CASE WHEN O.StatusId=0 THEN 'Raised' WHEN  O.StatusId=1 THEN 'Pending' WHEN  O.StatusId=2 THEN 'Completed' ELSE 'Other' END) AS QuotationStatusName
		, (UM.FirstName + ' ' + UM.LastName) AS UserName
		, FORMAT (O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') AS CreateDateTime
		, O.DistributorAccountMasterId
		, AM1.AccountName AS DistributorAccountName
		,O.CompanyMasterId
		,O.BranchMasterId
		,O.DivisionMasterId
		,O.ModeOfCommunication
		,O.FilePath2
		,O.FilePath3
		,O.FilePath4
		,ISNULL(CM1.CompanyName,'') AS CompanyName
		,ISNULL(BM.BranchName,'') AS BranchName
		,ISNULL(DV.DivisionName,'') AS DivisionName
		,O.DocumentNo	
		,O.DDMCurrencySetupId 
        ,O.DDMTransactionTypeId 
        ,O.ConsigneeAccountMasterId 
        ,O.ShippingAddressId 
        ,O.ShippingAddress 
        ,O.DDMFreightTermsId 
        ,O.ExpectedDispatchDate 
		,O.CreditDays
		,O.TermsAndCondition
	FROM tblQuotation O WITH (NOLOCK)
	INNER JOIN (SELECT QuotationId,SUM(Amount) AS Amount,VisitStatus FROM tblQuotationDetails GROUP BY QuotationId,VisitStatus) AS OD 
	ON O.QuotationId=OD.QuotationId
	AND O.QuotationId=@pQuotationId 
	AND O.IsActive=1	
	INNER JOIN tblAccountMaster AM 
	ON O.AccountMasterId=AM.AccountMasterId
	INNER JOIN tblUsers UM WITH (NOLOCK) 
	ON UM.UserId = O.CreateBy
	INNER JOIN tblCityMaster CT WITH (NOLOCK) 
	ON CT.CityId = AM.CityId
	INNER JOIN tblStateMaster SM WITH (NOLOCK)
	ON CT.StateID = SM.StateID
	INNER JOIN tblCountryMaster CM WITH (NOLOCK)
	ON SM.CountryID = CM.CountryID
	INNER JOIN tblCategoryMaster CTM 
	ON O.CategoryMasterId = CTM.CategoryMasterId
	LEFT JOIN tblCategoryMaster CTM1 
	ON O.QuotationMode = CTM1.CategoryMasterId
	LEFT JOIN tblAccountMaster AM1
	ON O.DistributorAccountMasterId=AM1.AccountMasterId
	LEFT JOIN tblDivisionMaster DV  WITH (NOLOCK)
	ON O.DivisionMasterId=DV.DivisionMasterId
	LEFT JOIN tblCompanyMaster CM1  WITH (NOLOCK)
	ON O.CompanyMasterId=CM1.CompanyMasterId
	LEFT JOIN tblBranchMaster BM  WITH (NOLOCK)
	ON O.BranchMasterId=BM.BranchMasterId
	LEFT JOIN DropdownMasterDetails DMD WITH (NOLOCK)
	ON DMD.DropdownMasterId = @pDDMCurrencySetupId
	AND DMD.DropdownKeyId = O.DDMCurrencySetupId
	LEFT JOIN DropdownMasterDetails DMD1 WITH (NOLOCK)				
	ON DMD1.DropdownMasterId = @pDDMTransactionTypeId
	AND DMD1.DropdownKeyId = O.DDMTransactionTypeId 
	LEFT JOIN DropdownMasterDetails DMD4 WITH (NOLOCK)
	ON DMD4.DropdownMasterId = @pDDMFreightTermsId
	AND DMD4.DropdownKeyId = O.DDMFreightTermsId
	ORDER BY O.QuotationId DESC

	SELECT 
		  O.QuotationId
		, OD.QuotationDetailsId
		, OD.ProductId
		, ISNULL(P.ItemName, '') AS ProductName
		, OD.Unit
		, OD.Quantity
		, OD.PendingQuantity
		, CONVERT(NUMERIC(18,2),OD.Rate) AS Rate
		, OD.Amount
		, OD.VisitStatus
		, OD.MRP 
		, OD.Discount 
		, OD.AdditionalDiscount 
		, OD.PriceListDetailsId 
		, OD.SchemeDetailsId 
		, OD.Remarks 
		, OD.DiscountAmount
	FROM tblQuotation O WITH (NOLOCK)
	INNER JOIN tblQuotationDetails OD WITH (NOLOCK) 
	ON O.QuotationId=OD.QuotationId
	AND O.QuotationId=@pQuotationId
	LEFT JOIN Munim001..ItemMaster P 
	ON OD.ProductId=P.ItemMasterId
	ORDER BY O.QuotationId,OD.QuotationDetailsId 
	
END
GO

IF OBJECT_ID('dbo.spQuotation_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spQuotation_Get];
GO

--exec spQuotation_Get 30723
CREATE PROCEDURE spQuotation_Get
(
	-- Add the parameters for the stored procedure here  
	@pQuotationId NUMERIC(18,0),
	@pUserId INT = 0,
	@pParameterString VARCHAR(1000) = ''
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	SELECT
		O.QuotationId
		,FORMAT(CAST(O.QuotationDate AS Date), 'dd/MM/yyyy') AS QuotationDate
		,O.AccountMasterId
		,AM.AccountName
		,O.ContactPersonName
		,AM.CityId
		,CT.CityName+', '+SM.StateName+', '+CM.CountryName AS CityName
		,O.CategoryMasterId
		,CTM.CategoryName
		,O.QuotationMode
		,CTM1.CategoryName as QuotationModeName
		,OD.Amount as QuotationAmount
		,O.Remarks
		,O.FilePath
		,O.StatusId as QuotationStatusId
		,(CASE WHEN O.StatusId=0 THEN 'Raised' WHEN O.StatusId=1 THEN 'Pending' WHEN O.StatusId=2 THEN 'Completed' ELSE 'Other' END) AS QuotationStatusName
		,(UM.FirstName + ' ' + UM.LastName) As UserName
		,FORMAT (O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
		,O.DistributorAccountMasterId
		,AM1.AccountName as DistributorAccountName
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
		,O.AuthorisedBy1UserId
		,O.AuthorisedBy1Status
		,O.AuthorisedBy1Remarks
		,O.AuthorisedBy1DateTime
		,O.AuthorisedBy2UserId
		,O.AuthorisedBy2Status
		,O.AuthorisedBy2Remarks
		,O.AuthorisedBy2DateTime

		,O.DDMTransactionTypeId  -- Goletar.Nikunj 20250603
		,O.DDMFreightTermsId  -- Goletar.Nikunj 20250603
		,FORMAT(CAST(O.ExpectedDispatchDate AS Date), 'dd/MM/yyyy') AS ExpectedDispatchDate	  -- Goletar.Nikunj 20250603	
		,O.ConsigneeAccountMasterId  -- Goletar.Nikunj 20250603
		, ISNULL(AM2.AccountName, '') AS ConsigneeName	  -- Goletar.Nikunj 20250603	
		,O.ShippingAddress  -- Goletar.Nikunj 20250603
		,O.TermsAndCondition  -- Goletar.Nikunj 20250603
		,O.CreditDays  -- Goletar.Nikunj 20250603
	FROM tblQuotation O WITH (NOLOCK)
	INNER JOIN (SELECT QuotationId,SUM(Amount) AS Amount,VisitStatus FROM tblQuotationDetails GROUP BY QuotationId,VisitStatus) AS OD
	ON O.QuotationId = OD.QuotationId
	AND O.QuotationId = @pQuotationId
	AND O.IsActive = 1	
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
	LEFT JOIN tblAccountMaster AM2   -- Goletar.Nikunj 20250603
	ON O.ConsigneeAccountMasterId=AM2.AccountMasterId   -- Goletar.Nikunj 20250603
	LEFT JOIN tblDivisionMaster DV WITH(NOLOCK)
	ON O.DivisionMasterId=DV.DivisionMasterId
	LEFT JOIN tblCompanyMaster CM1 WITH(NOLOCK)
	ON O.CompanyMasterId=CM1.CompanyMasterId
	LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
	ON O.BranchMasterId=BM.BranchMasterId
	ORDER BY O.QuotationId DESC

	SELECT
		 O.QuotationId
		,OD.QuotationDetailsId
		,OD.ProductId
		,ISNULL(P.ItemName, '') AS ProductName
		,OD.Unit
		,OD.Quantity	
		,CONVERT(NUMERIC(18,2),OD.Rate) AS Rate
		,OD.Amount
		,OD.VisitStatus
		,OD.AltUnit AS AltUnit   -- Goletar.Nikunj 20250603
		,ISNULL(OD.ConversionFactor, 0) AS ConversionFactor    -- Goletar.Nikunj 20250603
		,(CASE WHEN ISNULL(OD.QuantityRoundOffType, 0) = 0 THEN 'No Round Off' WHEN OD.QuantityRoundOffType = 1 THEN '1-Std. Round Off' WHEN OD.QuantityRoundOffType = 2 THEN '2-higher Round Off' ELSE '' END) AS QuantityRoundOffTypeName
		,ISNULL(OD.QuantityRoundOffType, 0) AS QuantityRoundOffType
		,OD.PerUnitWeight
		,OD.ReferenceDetailsId
		,OD.ReferenceTableName
		,OD.PendingQuantity  -- Goletar.Nikunj 20250603
		,OD.MRP AS  MRP -- Goletar.Nikunj 20250603
		,OD.Rate as SalesPrice -- Goletar.Nikunj 20250603
		,OD.Rate as SalesPrice1 -- Goletar.Nikunj 20250603
		,OD.Rate as SalesPrice2 -- Goletar.Nikunj 20250603
		,OD.Discount AS StandardDiscount -- Goletar.Nikunj 20250603
		,OD.AdditionalDiscount AS AdditionalDiscount -- Goletar.Nikunj 20250603
		,0 AS IsPriceEditable		 -- Goletar.Nikunj 20250603
		, 'MRP:'+Convert(varchar(20),OD.MRP)+', Std. Price:'+Convert(varchar(20), OD.Rate)+', Std Disc:'+Convert(varchar(20), OD.Discount)+'%, Add. Disc:'+Convert(varchar(20), OD.AdditionalDiscount)+'%' AS Scheme -- Goletar.Nikunj 20250603
		,OD.QuotationDetailsId AS CurentDocumentDetailsId -- Goletar.Nikunj 20250603
		,OD.Discount AS Discount -- Goletar.Nikunj 20250603
		,OD.PriceListDetailsId	 -- Goletar.Nikunj 20250603
		,OD.SchemeDetailsId -- Goletar.Nikunj 20250603
		,OD.Remarks -- Goletar.Nikunj 20250603
		,OD.DiscountAmount -- Goletar.Nikunj 20250603
		,OD.AltUnitQuantity	 -- Goletar.Nikunj 20250603

	FROM tblQuotation O WITH (NOLOCK)
	INNER JOIN tblQuotationDetails OD WITH (NOLOCK)
	ON O.QuotationId=OD.QuotationId
	AND O.QuotationId=@pQuotationId
	INNER JOIN Munim001..ItemMaster P
	ON OD.ProductId=P.ItemMasterId
	AND OD.IsActive = 1
	ORDER BY P.ItemName    -- Goletar.Nikunj 20250603

END
GO

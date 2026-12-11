IF OBJECT_ID('dbo.spInquiryPendingDetailsGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spInquiryPendingDetailsGet];
GO

--exec spQuotation_Get 30723
CREATE PROCEDURE [dbo].[spInquiryPendingDetailsGet]
(
	-- Add the parameters for the stored procedure here  
	@pInquiryId numeric (18,0),
	@pUserId INT = 0,
	@pParameterString varchar(1000) = ''
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;  
	
	DECLARE @l_CategoryMasterId numeric(18, 0) = 0,
	@l_CategoryName varchar(250) = ''

	SET @l_CategoryMasterId = ISNULL((SELECT TOP 1 CategoryMasterId FROM tblCategoryMaster WHERE FormId = 213 ) , 0)
	SET @l_CategoryName = ISNULL((SELECT TOP 1 CategoryName FROM tblCategoryMaster WHERE FormId = 213  ), '')



	SELECT
		0 AS QuotationId  -- Goletar.Nikunj 20250604
		, Format(Cast(GETDATE() As Date), 'dd/MM/yyyy') As QuotationDate
		, O.AccountMasterId
		, AM.AccountName
		, O.ContactPersonName
		, AM.CityId
		, CT.CityName+', '+SM.StateName+', '+CM.CountryName as CityName
		, @l_CategoryMasterId  as CategoryMasterId
		, @l_CategoryName as CategoryName
		, O.InquiryMode as QuotationMode 
		, '' as QuotationModeName
		, OD.Amount as QuotationAmount
		, O.Remarks
		, O.FilePath  -- Goletar.Nikunj 20250604
		, 0 as QuotationStatusId
		, (CASE WHEN O.StatusId=0 THEN 'Raised' WHEN O.StatusId=1 THEN 'Pending' WHEN O.StatusId=2 THEN 'Completed' ELSE 'Other' END) AS QuotationStatusName
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, FORMAT (GETDATE(), 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
		, O.DistributorAccountMasterId
		, AM1.AccountName as DistributorAccountName
		,O.CompanyMasterId
		,O.BranchMasterId
		,O.DivisionMasterId
		,O.ModeOfCommunication
		, O.FilePath2  -- Goletar.Nikunj 20250604
		, O.FilePath3  -- Goletar.Nikunj 20250604
		, O.FilePath4  -- Goletar.Nikunj 20250604
		,ISNULL(CM1.CompanyName,'') AS CompanyName
		,ISNULL(BM.BranchName,'') AS BranchName
		,ISNULL(DV.DivisionName,'') AS DivisionName
		,0 AS DocumentNo
		, O.InquiryId AS InquiryId  -- Goletar.Nikunj 20250604
	FROM tblInquiry O WITH (NOLOCK)
	Inner Join (Select InquiryId,Sum(Amount) as Amount,VisitStatus From tblInquiryDetails Group by InquiryId,VisitStatus) as OD 
	ON O.InquiryId = OD.InquiryId
	AND O.InquiryId = @pInquiryId 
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
	LEFT JOIN tblAccountMaster AM1 
	ON O.DistributorAccountMasterId=AM1.AccountMasterId			
	LEFT JOIN tblDivisionMaster DV  With (Nolock) 
	ON O.DivisionMasterId=DV.DivisionMasterId
	LEFT JOIN tblCompanyMaster CM1  With (Nolock) 
	ON O.CompanyMasterId=CM1.CompanyMasterId
	LEFT JOIN tblBranchMaster BM  With (Nolock) 
	ON O.BranchMasterId=BM.BranchMasterId		
	ORDER BY O.InquiryId DESC

	SELECT
		 0 AS QuotationId  -- Goletar.Nikunj 20250604
		,0 AS QuotationDetailsId  -- Goletar.Nikunj 20250604
		,OD.ProductId
		,ISNULL(P.ItemName, '') AS ProductName
		,OD.Unit
		,OD.Quantity	
		,CONVERT(NUMERIC(18,2),OD.Rate) AS Rate
		,OD.Amount
		,OD.VisitStatus
		,OD.AltUnit AS AltUnit   -- Goletar.Nikunj 20250603
		,ISNULL(OD.ConversionFactor, 0) AS ConversionFactor    -- Goletar.Nikunj 20250603
		,(CASE WHEN ISNULL(OD.QuantityRoundOffType, 0) = 0 THEN 'No Round Off' WHEN OD.QuantityRoundOffType = 1 THEN '1-Std. Round Off' WHEN OD.QuantityRoundOffType = 2 THEN '2-higher Round Off' ELSE '' END) AS QuantityRoundOffTypeName  -- Goletar.Nikunj 20250604
		,ISNULL(OD.QuantityRoundOffType, 0) AS QuantityRoundOffType  -- Goletar.Nikunj 20250604
		,OD.PerUnitWeight  -- Goletar.Nikunj 20250604
		
		,OD.PendingQuantity  -- Goletar.Nikunj 20250603
		,0 AS  MRP -- Goletar.Nikunj 20250603
		,OD.Rate as SalesPrice -- Goletar.Nikunj 20250603
		,OD.Rate as SalesPrice1 -- Goletar.Nikunj 20250603
		,OD.Rate as SalesPrice2 -- Goletar.Nikunj 20250603
		,0 AS StandardDiscount -- Goletar.Nikunj 20250603
		,0 AS AdditionalDiscount -- Goletar.Nikunj 20250603
		,0 AS IsPriceEditable		 -- Goletar.Nikunj 20250603
		, 'MRP:'+Convert(varchar(20),0)+', Std. Price:'+Convert(varchar(20), OD.Rate)+', Std Disc:'+Convert(varchar(20), 0)+'%, Add. Disc:'+Convert(varchar(20), 0)+'%' AS Scheme -- Goletar.Nikunj 20250603
		,0 AS CurentDocumentDetailsId -- Goletar.Nikunj 20250603
		,0 AS Discount -- Goletar.Nikunj 20250603
		,0 as PriceListDetailsId	 -- Goletar.Nikunj 20250603
		,0 as SchemeDetailsId -- Goletar.Nikunj 20250603
		,'' -- Goletar.Nikunj 20250603
		,0 as DiscountAmount -- Goletar.Nikunj 20250603
		,OD.AltUnitQuantity	 -- Goletar.Nikunj 20250603
		,'Inquiry' as ReferenceTableName
		,OD.InquiryDetailsId AS ReferenceDetailsId	
		,O.InquiryId AS InquiryId
	FROM tblInquiry O WITH (NOLOCK)
	INNER JOIN tblInquiryDetails OD With (nolock) 
	ON O.InquiryId=OD.InquiryId
	AND O.InquiryId=@pInquiryId 
	LEFT JOIN Munim001..ItemMaster P 
	ON OD.ProductId=P.ItemMasterId
	ORDER BY O.InquiryId,OD.InquiryDetailsId  
	
END
GO

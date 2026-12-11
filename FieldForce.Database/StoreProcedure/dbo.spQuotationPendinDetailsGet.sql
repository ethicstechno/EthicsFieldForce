IF OBJECT_ID('dbo.spQuotationPendinDetailsGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spQuotationPendinDetailsGet];
GO

CREATE PROCEDURE spQuotationPendinDetailsGet
(
	@pQuotationId NUMERIC (18,0),
	@pUserId INT = 0,
	@pParameterString VARCHAR(1000) = ''
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	SELECT 
		0 AS OrderDetailsId,
		0 AS OrderId,
		OD.ProductId,
		ISNULL(LTRIM(RTRIM(P.ItemName)), '') AS ProductName,
		OD.Unit,
		OD.Quantity,
		OD.PendingQuantity,
		OD.Rate,
		OD.Amount,
		OD.VisitStatus,
		@pUserId AS UserId,
		@pParameterString AS ParameterString,
		OD.MRP,
		OD.Discount,
		OD.AdditionalDiscount,
		OD.PriceListDetailsId, 
		OD.SchemeDetailsId ,
		OD.Remarks ,
		OD.DiscountAmount,
		0 as IsPriceEditable,		
		P.AlternateUnit AS AltUnit,
		ISNULL(OD.ConversionFactor, 0) AS ConversionFactor,	 -- Goletar.Nikunj 20250603	
		ISNULL(OD.Quantity * P.ConversionFactor, 0) AS AltUnitQuantity,
		(CASE WHEN ISNULL(OD.QuantityRoundOffType, 0) = 0 THEN 'No Round Off' WHEN OD.QuantityRoundOffType = 1 THEN '1-Std. Round Off' WHEN OD.QuantityRoundOffType = 2 THEN '2-higher Round Off' ELSE '' END) AS QuantityRoundOffTypeName,
		ISNULL(OD.QuantityRoundOffType, 0) AS QuantityRoundOffType,
		OD.PerUnitWeight
		,OD.Rate AS SalesPrice
		,'' AS ImgFilePath
		, 'MRP:'+Convert(varchar(20),OD.MRP)+', Std. Price:'+Convert(varchar(20), OD.Rate)+', Std Disc:'+Convert(varchar(20), OD.Discount)+'%, Add. Disc:'+Convert(varchar(20), OD.AdditionalDiscount)+'%' AS Scheme
		,(ISNULL(P.ConversionFactor, 0) * OD.Quantity) AS AltUnitQty
		, 0.00 AS StockQuantity
		, 0 AS ViewType
		,OD.Rate as SalesPrice1  -- Goletar.Nikunj 20250603
		,OD.Rate as SalesPrice2   -- Goletar.Nikunj 20250603
		,OD.Discount AS StandardDiscount	 -- Goletar.Nikunj 20250603 	
		,0 AS CurentDocumentDetailsId	 -- Goletar.Nikunj 20250603		
		,OD.QuotationDetailsId AS ReferenceDetailsId
		,'Quotation' AS ReferenceTableName
	FROM tblQuotationDetails OD
	INNER JOIN tblQuotation O
	ON O.QuotationId = OD.QuotationId
	AND OD.IsActive = 1
	AND OD.QuotationId = @pQuotationId
	AND O.AuthorisedBy1Status = 1
	AND O.AuthorisedBy2Status = 1
	LEFT JOIN Munim001..ItemMaster P
	ON OD.ProductId=P.ItemMasterId
	AND OD.IsActive = 1

END
GO

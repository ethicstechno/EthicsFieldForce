USE [EthicsFieldForce]
GO
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spInquiryProductList_Get')
BEGIN
    DROP PROCEDURE [dbo].[spInquiryProductList_Get]
END
GO

CREATE PROCEDURE [dbo].[spInquiryProductList_Get]
(
     @pInquiryId       NUMERIC(18,0) = 0
    ,@pParameterString VARCHAR(1000) = ''
    ,@pUserId          NUMERIC(18,0) = 0
)
AS
BEGIN
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
    SET NOCOUNT ON;

    SELECT
         ID.InquiryId
        ,ID.InquiryDetailsId
        ,ID.ProductId
        ,COALESCE(TP.ProductName, P.ItemName, '') AS ProductName
        ,ID.Quantity
        ,ID.PendingQuantity
        ,ID.Rate
        ,ID.Amount
        ,ID.VisitStatus
        ,COALESCE(NULLIF(ID.Unit, ''), TP.Unit, P.Unit, '') AS Unit
        ,COALESCE(NULLIF(ID.AltUnit, ''), TP.AltUnit, P.AlternateUnit, '') AS AltUnit
        ,COALESCE(NULLIF(ID.ConversionFactor, 0), TP.ConversionFactor, P.ConversionFactor, 1) AS ConversionFactor
        ,ISNULL(TP.MRP, 0) AS MRP
        ,ID.Rate AS SalesPrice
        ,ID.Rate AS SalesPrice1
        ,ID.Rate AS SalesPrice2
        ,0 AS StandardDiscount
        ,0 AS AdditionalDiscount
        ,1 AS IsPriceEditable
        ,'' AS Scheme
        ,ISNULL(NULLIF(ID.AltUnitQuantity, 0), ID.Quantity * COALESCE(NULLIF(ID.ConversionFactor, 0), TP.ConversionFactor, P.ConversionFactor, 1)) AS AltUnitQuantity
        ,(CASE WHEN ISNULL(ID.QuantityRoundOffType, 0) = 0 THEN 'No Round Off'
               WHEN ID.QuantityRoundOffType = 1 THEN '1-Std. Round Off'
               WHEN ID.QuantityRoundOffType = 2 THEN '2-higher Round Off'
               ELSE '' END) AS QuantityRoundOffTypeName
        ,ISNULL(ID.QuantityRoundOffType, 0) AS QuantityRoundOffType
        ,ID.PerUnitWeight
        ,ID.InquiryDetailsId AS CurentDocumentDetailsId
    FROM dbo.tblInquiryDetails ID
    LEFT JOIN dbo.tblProduct TP ON ID.ProductId = TP.ProductId
    LEFT JOIN Munim001..ItemMaster P ON ID.ProductId = P.ItemMasterId
    WHERE ID.InquiryId = @pInquiryId
      AND ID.IsActive = 1
    ORDER BY COALESCE(TP.ProductName, P.ItemName, '')
END
GO

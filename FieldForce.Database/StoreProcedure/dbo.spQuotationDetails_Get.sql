USE [EthicsFieldForce]
GO
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spQuotationDetails_Get')
BEGIN
    DROP PROCEDURE [dbo].[spQuotationDetails_Get]
END
GO

CREATE PROCEDURE [dbo].[spQuotationDetails_Get]
    @pQuotationId NUMERIC(18,0) = 0
AS
BEGIN
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
    SET NOCOUNT ON;

    -- Result Set 1: Quotation Header (includes Shipping & Other Details)
    SELECT
         Q.QuotationId
        ,CONVERT(VARCHAR(10), Q.QuotationDate, 23) AS QuotationDate
        ,Q.DocumentNo
        ,Q.CompanyMasterId
        ,Q.BranchMasterId
        ,Q.DivisionMasterId
        ,Q.CategoryMasterId
        ,Q.AccountMasterId
        ,Q.ContactPersonName
        ,Q.DistributorAccountMasterId
        ,Q.ModeOfCommunication
        ,Q.Remarks
        ,Q.FilePath
        ,Q.FilePath2
        ,Q.FilePath3
        ,Q.FilePath4
        ,ISNULL(Q.DDMTransactionTypeId, 0) AS DDMTransactionTypeId
        ,ISNULL(Q.ConsigneeAccountMasterId, 0) AS ConsigneeAccountMasterId
        ,ISNULL(Q.ShippingAddressId, 0) AS ShippingAddressId
        ,ISNULL(Q.ShippingAddress, '') AS ShippingAddress
        ,ISNULL(Q.DDMFreightTermsId, 0) AS DDMFreightTermsId
        ,CASE WHEN Q.ExpectedDispatchDate IS NOT NULL THEN CONVERT(VARCHAR(10), Q.ExpectedDispatchDate, 23) ELSE '' END AS ExpectedDispatchDate
        ,ISNULL(Q.CreditDays, 0) AS CreditDays
        ,ISNULL(Q.TermsAndCondition, '') AS TermsAndCondition
        ,(SELECT ISNULL(SUM(Amount), 0) FROM dbo.tblQuotationDetails WHERE QuotationId = Q.QuotationId AND IsActive = 1) AS QuotationAmount
        ,ISNULL(Q.StatusId, 0) AS QuotationStatusId
    FROM dbo.tblQuotation Q WITH (NOLOCK)
    WHERE Q.QuotationId = @pQuotationId;

    -- Result Set 2: Quotation Line Items (supports both tblProduct & Munim001..ItemMaster)
    SELECT
         OD.QuotationId
        ,OD.QuotationDetailsId
        ,OD.ProductId
        ,COALESCE(TP.ProductName, P.ItemName, '') AS ProductName
        ,COALESCE(NULLIF(OD.Unit, ''), TP.Unit, P.Unit, '') AS Unit
        ,COALESCE(NULLIF(OD.AltUnit, ''), TP.AltUnit, P.AlternateUnit, '') AS AltUnit
        ,COALESCE(NULLIF(OD.ConversionFactor, 0), TP.ConversionFactor, P.ConversionFactor, 1) AS ConversionFactor
        ,OD.Quantity
        ,OD.PendingQuantity
        ,OD.AltUnitQuantity
        ,CONVERT(NUMERIC(18,2), OD.Rate) AS Rate
        ,ISNULL(OD.MRP, ISNULL(TP.MRP, 0)) AS MRP
        ,ISNULL(OD.Discount, 0) AS Discount
        ,ISNULL(OD.AdditionalDiscount, 0) AS AdditionalDiscount
        ,ISNULL(OD.DiscountAmount, 0) AS DiscountAmount
        ,OD.Amount
        ,ISNULL(OD.PriceListDetailsId, 0) AS PriceListDetailsId
        ,ISNULL(OD.SchemeDetailsId, 0) AS SchemeDetailsId
        ,ISNULL(OD.VisitStatus, 0) AS VisitStatus
        ,ISNULL(OD.ReferenceDetailsId, 0) AS ReferenceDetailsId
        ,ISNULL(OD.ReferenceTableName, '') AS ReferenceTableName
    FROM dbo.tblQuotationDetails OD WITH (NOLOCK)
    LEFT JOIN dbo.tblProduct TP WITH (NOLOCK) ON OD.ProductId = TP.ProductId
    LEFT JOIN Munim001..ItemMaster P WITH (NOLOCK) ON OD.ProductId = P.ItemMasterId
    WHERE OD.QuotationId = @pQuotationId
      AND OD.IsActive = 1
    ORDER BY OD.QuotationId, OD.QuotationDetailsId;
END
GO

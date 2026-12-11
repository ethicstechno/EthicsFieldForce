IF OBJECT_ID('dbo.spAuthorizationCountGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAuthorizationCountGet];
GO

CREATE PROCEDURE spAuthorizationCountGet
(
	@pUserId NUMERIC(18,0)
)

AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	SELECT
		COUNT(1) AS DocumentCount,
		'Order' AS DocumentName,
		28 AS FormId
	FROM tblOrder O
	INNER JOIN (
		SELECT
			ORDERId,
			SUM(Amount) AS TotalAmount,
			SUM(Quantity) AS Quantity,
			COUNT(1) AS ProductCount,
			COUNT(Quantity) / COUNT(ConversionFactor) AS TotalUnitQty,
			COUNT(Quantity) * COUNT(ConversionFactor) AS TotalAltUnitQty
		FROM tblORDERDetails
		WHERE IsActive = 1
		AND Quantity > 0
		GROUP BY ORDERId
	) AS OD
	ON O.ORDERId = OD.ORDERId
	AND ((O.AuthorisedBy1UserId = @pUserId AND O.AuthorisedBy1Status = 0 )
	OR (O.AuthorisedBy2UserId = @pUserId AND O.AuthorisedBy2Status = 0 AND O.AuthorisedBy1Status = 1 ))
	INNER JOIN tblAccountMaster AM
	ON O.AccountMasterId = AM.AccountMasterId
	INNER JOIN tblCategoryMaster CTM ON O.CategoryMasterId = CTM.CategoryMasterId
	INNER JOIN tblBranchMaster BM WITH (NOLOCK) ON O.BranchMasterId = BM.BranchMasterId 

	SELECT
		COUNT(1) AS DocumentCount,
		'Quotation' AS DocumentName,
		0 AS FormId
	FROM tblQuotation O
	INNER JOIN (
		SELECT
			QuotationId,
			SUM(Amount) AS TotalAmount,
			SUM(Quantity) AS Quantity,
			COUNT(1) AS ProductCount,
			COUNT(Quantity) / COUNT(ConversionFactor) AS TotalUnitQty,
			COUNT(Quantity) * COUNT(ConversionFactor) AS TotalAltUnitQty
		FROM tblQuotationDetails
		WHERE IsActive = 1
		AND Quantity > 0
		GROUP BY QuotationId
	) AS OD
	ON O.QuotationId = OD.QuotationId
	AND ((O.AuthorisedBy1UserId = @pUserId AND O.AuthorisedBy1Status = 0 )
	OR (O.AuthorisedBy2UserId = @pUserId AND O.AuthorisedBy2Status = 0 AND O.AuthorisedBy1Status = 1 ))
	INNER JOIN tblAccountMaster AM
	ON O.AccountMasterId = AM.AccountMasterId
	INNER JOIN tblCategoryMaster CTM ON O.CategoryMasterId = CTM.CategoryMasterId
	INNER JOIN tblBranchMaster BM WITH (NOLOCK) ON O.BranchMasterId = BM.BranchMasterId

	 -----Janvi 20250606
	SELECT 
		COUNT(1) AS DocumentCount,
		'LeaveApplication' AS DocumentName,
		211 AS formId
	FROM tblLeaveApplication O		
	WHERE ((O.ReportingToUserId = @pUserId AND O.LeaveApprovalStatus = 1 ))

END
GO

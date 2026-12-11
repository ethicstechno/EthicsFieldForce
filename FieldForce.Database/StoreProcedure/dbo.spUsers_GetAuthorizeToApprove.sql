IF OBJECT_ID('dbo.spUsers_GetAuthorizeToApprove', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUsers_GetAuthorizeToApprove];
GO

CREATE PROCEDURE [dbo].[spUsers_GetAuthorizeToApprove]
(
	@pUserId NUMERIC(18,0),
	@pDocumentName VARCHAR(100),
	@pParameterString VARCHAR(8000) = ''
)

AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	DECLARE @sqlString VARCHAR(8000) = ''

	SET @sqlString = '

		SELECT DISTINCT
			O.' + @pDocumentName + 'Id AS DocumentId,
			FORMAT(CAST(O.' + @pDocumentName + 'Date AS DATE), ''dd/MM/yyyy'') AS DocumentDate,
			O.CategoryMasterId,
			ISNULL(CTM.CategoryName, '''') as CategoryName,
			O.CompanyMasterId,
			O.BranchMasterId,
			ISNULL(BM.BranchName, '''') AS BranchName,
			O.DocumentNo,
			O.AccountMasterId,
			'''' AS Status,
			OD.ProductCount,
			OD.TotalUnitQty,
			OD.TotalAltUnitQty,
			OD.TotalAmount,
			ISNULL(AM.AccountName,'''') AS BillToParty,
			ISNULL(AM1.AccountName, '''') AS ShipToParty

			
		FROM tbl' + @pDocumentName + ' O
		INNER JOIN (
			SELECT
				' +@pDocumentName + 'Id,
				SUM(Amount) AS TotalAmount,
				SUM(Quantity) AS Quantity,
				COUNT(1) AS ProductCount,
				COUNT(Quantity) / COUNT(ConversionFactor) AS TotalUnitQty,
				COUNT(Quantity) * COUNT(ConversionFactor) AS TotalAltUnitQty
			FROM tbl' + @pDocumentName + 'Details
			WHERE IsActive = 1
			AND Quantity > 0
			GROUP BY ' + @pDocumentName + 'Id
		) AS OD
		ON O.' + @pDocumentName + 'Id = OD.' + @pDocumentName + 'Id
		AND ((O.AuthorisedBy1UserId = ' + CONVERT(VARCHAR(10), @pUserId) + ' AND O.AuthorisedBy1Status = 0 )
		OR (O.AuthorisedBy2UserId = ' + CONVERT(VARCHAR(10), @pUserId) + ' AND O.AuthorisedBy2Status = 0 AND O.AuthorisedBy1Status = 1 ))
		INNER JOIN tblAccountMaster AM
		ON O.AccountMasterId = AM.AccountMasterId
		LEFT JOIN tblAccountMaster AM1 ON O.ShippingAddressId = AM1.AccountMasterId
		INNER JOIN tblCategoryMaster CTM ON O.CategoryMasterId = CTM.CategoryMasterId
		INNER JOIN tblBranchMaster BM WITH (NOLOCK) ON O.BranchMasterId = BM.BranchMasterId
		WHERE 1 = 1  '

	IF( @pParameterString <> '')
	BEGIN

		SET @sqlString = @sqlString + ' AND ' + @pParameterString

	END

	EXEC(@sqlString)

END
GO

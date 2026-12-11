IF OBJECT_ID('dbo.spLeadListing', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spLeadListing];
GO

-- NEW SP Mohit 20250823
CREATE PROCEDURE spLeadListing
(
    @userMasterId BIGINT = 0
)
AS
BEGIN

    SET NOCOUNT ON;
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    SELECT
        LE.LeadId,
        LE.Name,
        LE.MobileNo,
        LE.EmailId,
        LE.Type,
        ISNULL(LE.FilePath, '') AS FilePath,
        LE.Notes,
        LD.LeadDetailsId,
        P.ProductName,
        LD.ProductId,
        LD.Quantity,
        LD.Unit,
		LD.Rate,
        LD.Quantity * LD.Rate As Amount,
        LD.Notes AS LeadDetailsNotes ,
		FORMAT(LE.EntryDatetime, 'dd-MMM-yyyy') AS EntryDate
    FROM Lead LE
    INNER JOIN LeadDetails LD 
    ON LE.LeadId = LD.LeadId
    AND (@userMasterId = 0 OR LE.EntryUserMasterId = @userMasterId)
    LEFT JOIN Munim001..XxtblProduct P
    ON LD.ProductId = P.ProductId

	SET NOCOUNT OFF;

END
GO

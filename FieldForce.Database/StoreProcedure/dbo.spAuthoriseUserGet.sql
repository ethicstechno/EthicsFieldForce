IF OBJECT_ID('dbo.spAuthoriseUserGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAuthoriseUserGet];
GO

CREATE PROCEDURE spAuthoriseUserGet
(
	@pUserId NUMERIC(18,0) = 0,
	@pDocumentId NUMERIC(18,0) = 0,
	@pDocumentName VARCHAR(100) = NULL
)

AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	IF (@pDocumentName != '' AND @pUserId > 0)
	BEGIN

		SELECT
			ReportingToId,
			0 AS StatusId,
			'' AS Remarks
		FROM tblUsers
		WHERE UserId = @pUserId

	END
	ELSE
	BEGIN

		SELECT
			1 AS ReportingToId,
			1 AS StatusId,
			'' AS Remarks

	END

END
GO

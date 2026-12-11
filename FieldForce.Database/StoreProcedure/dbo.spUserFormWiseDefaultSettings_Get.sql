IF OBJECT_ID('dbo.spUserFormWiseDefaultSettings_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUserFormWiseDefaultSettings_Get];
GO

CREATE PROCEDURE spUserFormWiseDefaultSettings_Get
(
	@pUserId INT,
	@pFormId NUMERIC (18,0),
	@pCompanyMasterId INT = 0,
	@pParameterString VARCHAR(1000) = ''
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	SELECT
		UserFormWiseDefaultSettingsId,
		UserId,
		FormId,
		CompanyMasterId,
		BranchMasterId,
		DivisionMasterId,
		CategoryMasterId,
		AccountMasterId
	FROM tblUserFormWiseDefaultSettings
	WHERE UserId = @pUserId
	AND ( @pFormId = 0 OR FormId = @pFormId)
	AND ( @pCompanyMasterId = 0 OR CompanyMasterId = @pCompanyMasterId)

END
GO

IF OBJECT_ID('dbo.spAccountMasterContact_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAccountMasterContact_Get];
GO

CREATE PROCEDURE [dbo].[spAccountMasterContact_Get]
    @pAccountMasterId NUMERIC(18,0)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        AccountMasterContactId,
        AccountMasterId,
        IsPrimary,
        ContactName,
        ISNULL(RoleDesignation, '') AS RoleDesignation,
        ISNULL(Department, '') AS Department,
        ISNULL(Phone, '') AS Phone,
        ISNULL(Phone2, '') AS Phone2,
        ISNULL(Email, '') AS Email,
        ISNULL(Email2, '') AS Email2,
        ContactDate,
        IsActive
    FROM dbo.tblAccountMasterContact WITH (NOLOCK)
    WHERE AccountMasterId = @pAccountMasterId
      AND ISNULL(IsDeleted, 0) = 0
      AND ISNULL(IsActive, 1) = 1
    ORDER BY IsPrimary DESC, AccountMasterContactId ASC;
END
GO

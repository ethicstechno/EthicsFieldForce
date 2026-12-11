IF OBJECT_ID('dbo.spAccountMasterContact_QuickAdd', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAccountMasterContact_QuickAdd];
GO

CREATE PROCEDURE [dbo].[spAccountMasterContact_QuickAdd]
    @pAccountMasterId NUMERIC(18,0),
    @pContactName NVARCHAR(150),
    @pPhone VARCHAR(30) = NULL,
    @pEmail VARCHAR(150) = NULL,
    @pUserId BIGINT = 0
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @CleanName NVARCHAR(150) = LTRIM(RTRIM(ISNULL(@pContactName, '')));
    IF @pAccountMasterId <= 0 OR @CleanName = ''
        RETURN;

    DECLARE @ExistingId BIGINT = 0;
    SELECT TOP 1 @ExistingId = AccountMasterContactId
    FROM dbo.tblAccountMasterContact WITH (NOLOCK)
    WHERE AccountMasterId = @pAccountMasterId
      AND ISNULL(IsDeleted, 0) = 0
      AND LOWER(LTRIM(RTRIM(ContactName))) = LOWER(@CleanName);

    IF @ExistingId = 0
    BEGIN
        DECLARE @IsFirst BIT = CASE
            WHEN EXISTS (
                SELECT 1 FROM dbo.tblAccountMasterContact WITH (NOLOCK)
                WHERE AccountMasterId = @pAccountMasterId AND ISNULL(IsDeleted, 0) = 0
            ) THEN 0 ELSE 1 END;

        INSERT INTO dbo.tblAccountMasterContact (
            AccountMasterId, IsPrimary, ContactName, Phone, Email,
            IsActive, IsDeleted, CreateBy, CreateDateTime
        )
        VALUES (
            @pAccountMasterId, @IsFirst, @CleanName,
            NULLIF(LTRIM(RTRIM(ISNULL(@pPhone, ''))), ''),
            NULLIF(LTRIM(RTRIM(ISNULL(@pEmail, ''))), ''),
            1, 0, @pUserId, GETDATE()
        );

        SET @ExistingId = SCOPE_IDENTITY();
    END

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
    WHERE AccountMasterContactId = @ExistingId;
END
GO

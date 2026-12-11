IF OBJECT_ID('dbo.spAccountMasterContact_SaveJson', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAccountMasterContact_SaveJson];
GO

CREATE PROCEDURE [dbo].[spAccountMasterContact_SaveJson]
    @pAccountMasterId NUMERIC(18,0),
    @pUserId BIGINT = 0,
    @pContactsJson NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    IF @pAccountMasterId <= 0 OR ISNULL(LTRIM(RTRIM(@pContactsJson)), '') = ''
        RETURN;

    DECLARE @Rows TABLE (
        RowIdx INT IDENTITY(1,1),
        AccountMasterContactId BIGINT,
        IsPrimary BIT,
        ContactName NVARCHAR(150),
        RoleDesignation NVARCHAR(100),
        Department NVARCHAR(100),
        Phone VARCHAR(30),
        Phone2 VARCHAR(30),
        Email VARCHAR(150),
        Email2 VARCHAR(150),
        ContactDate DATE
    );

    INSERT INTO @Rows (
        AccountMasterContactId, IsPrimary, ContactName, RoleDesignation,
        Department, Phone, Phone2, Email, Email2, ContactDate
    )
    SELECT
        ISNULL(TRY_CAST(JSON_VALUE(value, '$.accountMasterContactId') AS BIGINT), 0),
        ISNULL(TRY_CAST(JSON_VALUE(value, '$.isPrimary') AS BIT), 0),
        LTRIM(RTRIM(ISNULL(JSON_VALUE(value, '$.contactName'), ''))),
        NULLIF(LTRIM(RTRIM(ISNULL(JSON_VALUE(value, '$.roleDesignation'), ''))), ''),
        NULLIF(LTRIM(RTRIM(ISNULL(JSON_VALUE(value, '$.department'), ''))), ''),
        NULLIF(LTRIM(RTRIM(ISNULL(JSON_VALUE(value, '$.phone'), ''))), ''),
        NULLIF(LTRIM(RTRIM(ISNULL(JSON_VALUE(value, '$.phone2'), ''))), ''),
        NULLIF(LTRIM(RTRIM(ISNULL(JSON_VALUE(value, '$.email'), ''))), ''),
        NULLIF(LTRIM(RTRIM(ISNULL(JSON_VALUE(value, '$.email2'), ''))), ''),
        TRY_CAST(NULLIF(LTRIM(RTRIM(ISNULL(JSON_VALUE(value, '$.contactDate'), ''))), '') AS DATE)
    FROM OPENJSON(@pContactsJson)
    WHERE LTRIM(RTRIM(ISNULL(JSON_VALUE(value, '$.contactName'), ''))) <> '';

    -- Enforce strictly ONE Primary contact
    DECLARE @PrimaryIdx INT = NULL;
    SELECT TOP 1 @PrimaryIdx = RowIdx FROM @Rows WHERE IsPrimary = 1 ORDER BY RowIdx ASC;
    IF @PrimaryIdx IS NULL
        SELECT TOP 1 @PrimaryIdx = RowIdx FROM @Rows ORDER BY RowIdx ASC;

    UPDATE @Rows SET IsPrimary = CASE WHEN RowIdx = @PrimaryIdx THEN 1 ELSE 0 END;

    -- Soft-delete removed rows
    UPDATE C
    SET IsDeleted = 1,
        IsActive = 0,
        UpdateBy = @pUserId,
        UpdateDateTime = GETDATE()
    FROM dbo.tblAccountMasterContact C
    WHERE C.AccountMasterId = @pAccountMasterId
      AND ISNULL(C.IsDeleted, 0) = 0
      AND C.AccountMasterContactId NOT IN (
          SELECT AccountMasterContactId FROM @Rows WHERE AccountMasterContactId > 0
      );

    -- Update existing rows
    UPDATE C
    SET C.IsPrimary = R.IsPrimary,
        C.ContactName = R.ContactName,
        C.RoleDesignation = R.RoleDesignation,
        C.Department = R.Department,
        C.Phone = R.Phone,
        C.Phone2 = R.Phone2,
        C.Email = R.Email,
        C.Email2 = R.Email2,
        C.ContactDate = R.ContactDate,
        C.IsActive = 1,
        C.IsDeleted = 0,
        C.UpdateBy = @pUserId,
        C.UpdateDateTime = GETDATE()
    FROM dbo.tblAccountMasterContact C
    INNER JOIN @Rows R ON C.AccountMasterContactId = R.AccountMasterContactId
    WHERE C.AccountMasterId = @pAccountMasterId AND R.AccountMasterContactId > 0;

    -- Insert new rows
    INSERT INTO dbo.tblAccountMasterContact (
        AccountMasterId, IsPrimary, ContactName, RoleDesignation, Department,
        Phone, Phone2, Email, Email2, ContactDate, IsActive, IsDeleted, CreateBy, CreateDateTime
    )
    SELECT
        @pAccountMasterId, R.IsPrimary, R.ContactName, R.RoleDesignation, R.Department,
        R.Phone, R.Phone2, R.Email, R.Email2, R.ContactDate, 1, 0, @pUserId, GETDATE()
    FROM @Rows R
    WHERE R.AccountMasterContactId <= 0;

    -- Sync primary contact back to tblAccountMaster
    DECLARE @PName NVARCHAR(150) = '', @PPhone VARCHAR(30) = '', @PEmail VARCHAR(150) = '';
    SELECT TOP 1
        @PName = ContactName,
        @PPhone = ISNULL(Phone, ''),
        @PEmail = ISNULL(Email, '')
    FROM @Rows
    WHERE IsPrimary = 1;

    IF @PName <> ''
    BEGIN
        UPDATE dbo.tblAccountMaster
        SET ContactPersonName = LEFT(@PName, 50),
            ContactPersonPhoneNo = CASE WHEN @PPhone <> '' THEN LEFT(@PPhone, 20) ELSE ContactPersonPhoneNo END,
            ContactPersonEmail = CASE WHEN @PEmail <> '' THEN LEFT(@PEmail, 50) ELSE ContactPersonEmail END
        WHERE AccountMasterId = @pAccountMasterId;
    END
END
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spControlSettingRole_InsertUpdate')
BEGIN
	DROP PROCEDURE [dbo].[spControlSettingRole_InsertUpdate]
END
GO

CREATE PROCEDURE [dbo].[spControlSettingRole_InsertUpdate]
    @SettingsJson NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@SettingsJson, '') = '' OR ISJSON(@SettingsJson) = 0
        RETURN;

    DECLARE @Rows TABLE (
        UserRoleId             NUMERIC(18, 0),
        ControlSettingMasterId NUMERIC(18, 0),
        ControlSettingClientId NUMERIC(18, 0),
        IsVisible              BIT,
        IsEditable             BIT,
        UserId                 NUMERIC(18, 0)
    );

    INSERT INTO @Rows (UserRoleId, ControlSettingMasterId, ControlSettingClientId, IsVisible, IsEditable, UserId)
    SELECT
        ISNULL(UserRoleId, 0),
        NULLIF(ISNULL(ControlSettingMasterId, 0), 0),
        NULLIF(ISNULL(ControlSettingClientId, 0), 0),
        ISNULL(IsVisible, 1),
        ISNULL(IsEditable, 1),
        ISNULL(UserId, 1)
    FROM OPENJSON(@SettingsJson)
    WITH (
        UserRoleId             NUMERIC(18, 0) '$.userRoleId',
        ControlSettingMasterId NUMERIC(18, 0) '$.controlSettingMasterId',
        ControlSettingClientId NUMERIC(18, 0) '$.controlSettingClientId',
        IsVisible              BIT            '$.isVisible',
        IsEditable             BIT            '$.isEditable',
        UserId                 NUMERIC(18, 0) '$.userId'
    )
    WHERE ISNULL(UserRoleId, 0) > 0
      AND (ISNULL(ControlSettingMasterId, 0) > 0 OR ISNULL(ControlSettingClientId, 0) > 0);

    UPDATE r
    SET
        r.IsVisible = s.IsVisible,
        r.IsEditable = s.IsEditable,
        r.UpdatedByUserMasterId = s.UserId,
        r.UpdatedDateTime = GETDATE()
    FROM dbo.ControlSettingRole r
    INNER JOIN @Rows s
        ON r.UserRoleId = s.UserRoleId
       AND r.IsDeleted = 0
       AND (
           (s.ControlSettingMasterId IS NOT NULL AND r.ControlSettingMasterId = s.ControlSettingMasterId)
           OR (s.ControlSettingMasterId IS NULL AND s.ControlSettingClientId IS NOT NULL AND r.ControlSettingClientId = s.ControlSettingClientId)
       );

    INSERT INTO dbo.ControlSettingRole (
        UserRoleId, ControlSettingMasterId, ControlSettingClientId,
        IsVisible, IsEditable, IsActive, IsDeleted,
        CreatedByUserMasterId, CreatedDateTime
    )
    SELECT
        s.UserRoleId,
        s.ControlSettingMasterId,
        s.ControlSettingClientId,
        s.IsVisible,
        s.IsEditable,
        1,
        0,
        s.UserId,
        GETDATE()
    FROM @Rows s
    WHERE NOT EXISTS (
        SELECT 1
        FROM dbo.ControlSettingRole r
        WHERE r.UserRoleId = s.UserRoleId
          AND r.IsDeleted = 0
          AND (
              (s.ControlSettingMasterId IS NOT NULL AND r.ControlSettingMasterId = s.ControlSettingMasterId)
              OR (s.ControlSettingMasterId IS NULL AND s.ControlSettingClientId IS NOT NULL AND r.ControlSettingClientId = s.ControlSettingClientId)
          )
    );
END
GO

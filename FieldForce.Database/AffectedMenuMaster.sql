-- ============================================================================
-- AffectedMenuMaster.sql
-- Add "Dashboard Setting" Menu under Settings + Role Rights (Idempotent)
-- ============================================================================

SET NOCOUNT ON;

DECLARE @SettingsParentId INT = (
    SELECT TOP 1 CAST(ParentId AS INT)
    FROM dbo.MenuMaster
    WHERE LOWER(LTRIM(RTRIM(ISNULL(MenuText, '')))) IN ('app setting', 'app settings')
      AND ISNULL(ParentId, 0) > 0
);

IF @SettingsParentId IS NULL
BEGIN
    SELECT TOP 1 @SettingsParentId = CAST(FormId AS INT)
    FROM dbo.MenuMaster
    WHERE LOWER(LTRIM(RTRIM(ISNULL(MenuText, '')))) IN ('setting', 'settings')
      AND ISNULL(ParentId, 0) = 0;
END

DECLARE @DashboardSettingFormId NUMERIC(18, 0) = (
    SELECT TOP 1 FormId
    FROM dbo.MenuMaster
    WHERE LOWER(LTRIM(RTRIM(ISNULL(Controller, '')))) IN ('dashboardsetting', 'dashboardcomponent')
       OR LOWER(LTRIM(RTRIM(ISNULL(NavigationUrl, '')))) = '/setting/dashboard-setting'
);

IF @DashboardSettingFormId IS NULL
BEGIN
    IF NOT EXISTS (SELECT 1 FROM dbo.MenuMaster WHERE FormId = 227)
        SET @DashboardSettingFormId = 227;
    ELSE
        SELECT @DashboardSettingFormId = ISNULL(MAX(FormId), 200) + 1 FROM dbo.MenuMaster;

    DECLARE @NextRank INT = (
        SELECT ISNULL(MAX(DisplayRank), 0) + 1
        FROM dbo.MenuMaster
        WHERE ParentId = ISNULL(@SettingsParentId, 0)
    );

    INSERT INTO dbo.MenuMaster (
        MenuLevel,
        FormId,
        MenuText,
        MenuDescription,
        NavigationUrl,
        ParentId,
        Controller,
        Action,
        Class,
        ImageSrc,
        DisplayRank,
        DeActivated,
        IsApplyFormId
    )
    VALUES (
        1,
        @DashboardSettingFormId,
        'Dashboard Setting',
        'Configure dashboard widgets, charts, SPs, filters, and layout.',
        '/setting/dashboard-setting',
        ISNULL(@SettingsParentId, 0),
        'DashboardSetting',
        'Index',
        NULL,
        NULL,
        @NextRank,
        0,
        1
    );
END
ELSE
BEGIN
    UPDATE dbo.MenuMaster
    SET DeActivated = 0,
        NavigationUrl = '/setting/dashboard-setting',
        Controller = 'DashboardSetting'
    WHERE FormId = @DashboardSettingFormId;
END

-- Grant full rights on Dashboard Setting to all active UserRoles
INSERT INTO dbo.UserRoleDetails (
    UserRoleId,
    FormId,
    AllowRights,
    AllowAdd,
    AllowView,
    AllowEdit,
    AllowDelete,
    MenuType
)
SELECT DISTINCT
    UR.RoleId,
    @DashboardSettingFormId,
    1, 1, 1, 1, 1, 'W'
FROM dbo.UserRoles UR
WHERE ISNULL(UR.IsDeleted, 0) = 0
  AND NOT EXISTS (
      SELECT 1
      FROM dbo.UserRoleDetails URD
      WHERE URD.UserRoleId = UR.RoleId
        AND URD.FormId = @DashboardSettingFormId
  );

-- Set ImageSrc = '<FormId>.svg' for active web menus
UPDATE dbo.MenuMaster
SET ImageSrc = CAST(CAST(FormId AS BIGINT) AS VARCHAR(20)) + '.svg'
WHERE ISNULL(DeActivated, 0) = 0
  AND FormId > 1;
GO

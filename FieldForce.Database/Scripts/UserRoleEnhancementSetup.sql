-- Idempotent schema migration for UserRole Enhancement
-- 1. Ensure UserRoles NOT NULL columns have default constraints
IF NOT EXISTS (
    SELECT 1 FROM sys.default_constraints dc
    INNER JOIN sys.columns c ON dc.parent_object_id = c.object_id AND dc.parent_column_id = c.column_id
    WHERE c.object_id = OBJECT_ID('dbo.UserRoles') AND c.name = 'UserTypeId'
)
BEGIN
    ALTER TABLE dbo.UserRoles ADD CONSTRAINT DF_UserRoles_UserTypeId DEFAULT (1) FOR UserTypeId;
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.default_constraints dc
    INNER JOIN sys.columns c ON dc.parent_object_id = c.object_id AND dc.parent_column_id = c.column_id
    WHERE c.object_id = OBJECT_ID('dbo.UserRoles') AND c.name = 'DefaultDashboardFormId'
)
BEGIN
    ALTER TABLE dbo.UserRoles ADD CONSTRAINT DF_UserRoles_DefaultDashboardFormId DEFAULT (0) FOR DefaultDashboardFormId;
END
GO

-- 2. Add 14 new permission columns to dbo.UserRoleDetails (total 20 permissions)
DECLARE @cols TABLE (ColName NVARCHAR(128));
INSERT INTO @cols (ColName) VALUES
    ('CanAmend'), ('CanViewAllData'), ('CanViewOwnData'), ('CanViewTeamData'),
    ('CanClone'), ('CanShare'), ('CanImport'), ('CanExport'),
    ('CanCustomizeColumns'), ('CanCustomizeLayout'), ('CanUploadAttachment'),
    ('CanDeleteAttachment'), ('CanCreateActivity'), ('CanCreateTask');

DECLARE @col NVARCHAR(128), @sql NVARCHAR(MAX);
DECLARE cur CURSOR FOR SELECT ColName FROM @cols;
OPEN cur;
FETCH NEXT FROM cur INTO @col;
WHILE @@FETCH_STATUS = 0
BEGIN
    IF COL_LENGTH('dbo.UserRoleDetails', @col) IS NULL
    BEGIN
        SET @sql = N'ALTER TABLE dbo.UserRoleDetails ADD [' + @col + N'] BIT NOT NULL CONSTRAINT [DF_UserRoleDetails_' + @col + N'] DEFAULT ((0));';
        EXEC sp_executesql @sql;
    END
    FETCH NEXT FROM cur INTO @col;
END
CLOSE cur;
DEALLOCATE cur;
GO

-- 3. Seed UserTypeId and IsActive columns in ControlSettingMaster for Roles LIST (FormId = 12)
IF NOT EXISTS (
    SELECT 1 FROM dbo.ControlSettingMaster
    WHERE FormId = 12 AND PageName = 'LIST' AND FieldName = 'roleName' AND IsDeleted = 0
)
BEGIN
    INSERT INTO dbo.ControlSettingMaster (FormId, PageName, SectionName, ControlName, ControlType, FieldName, FieldCaption, DisplayOrder, IsVisible, IsSortable)
    VALUES (12, 'LIST', 'Roles', 'roleName', 'TextBox', 'roleName', 'Role Name', 1, 1, 1);
END
GO

IF NOT EXISTS (
    SELECT 1 FROM dbo.ControlSettingMaster
    WHERE FormId = 12 AND PageName = 'LIST' AND FieldName = 'IsActive' AND IsDeleted = 0
)
BEGIN
    INSERT INTO dbo.ControlSettingMaster (FormId, PageName, SectionName, ControlName, ControlType, FieldName, FieldCaption, DisplayOrder, IsVisible, IsSortable)
    VALUES (12, 'LIST', 'Main', 'colIsActive', 'text', 'IsActive', 'Status', 3, 1, 1);
END
GO

IF NOT EXISTS (
    SELECT 1 FROM dbo.ControlSettingMaster
    WHERE FormId = 11 AND PageName = 'LIST' AND FieldName = 'UserTypeId' AND IsDeleted = 0
)
BEGIN
    INSERT INTO dbo.ControlSettingMaster (FormId, PageName, SectionName, ControlName, ControlType, FieldName, FieldCaption, DisplayOrder, IsVisible, IsSortable)
    VALUES (11, 'LIST', 'Main', 'colUserTypeId', 'text', 'UserTypeId', 'User Type', 2, 1, 1);
END
GO
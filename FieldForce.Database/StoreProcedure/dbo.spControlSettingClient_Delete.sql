SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spControlSettingClient_Delete')
BEGIN
	DROP PROCEDURE [dbo].[spControlSettingClient_Delete]
END
GO

CREATE PROCEDURE [dbo].[spControlSettingClient_Delete]
    @ControlSettingClientId NUMERIC(18, 0) = 0,
    @FormId NUMERIC(18, 0) = 0,
    @ControlSettingMasterId NUMERIC(18, 0) = 0,
    @UserId NUMERIC(18, 0) = 1
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@ControlSettingClientId, 0) > 0
    BEGIN
        UPDATE dbo.ControlSettingClient
        SET IsActive = 0, IsDeleted = 1, UpdatedByUserMasterId = @UserId, UpdatedDateTime = GETDATE()
        WHERE ControlSettingClientId = @ControlSettingClientId;
        RETURN;
    END

    -- Bulk Restore Default when @FormId > 0 and @ControlSettingMasterId = 0
    IF ISNULL(@FormId, 0) > 0 AND ISNULL(@ControlSettingMasterId, 0) = 0
    BEGIN
        -- 1. Remove client overrides for system fields (keep active custom UDFs intact)
        UPDATE dbo.ControlSettingClient
        SET IsActive = 0, IsDeleted = 1, UpdatedByUserMasterId = @UserId, UpdatedDateTime = GETDATE()
        WHERE FormId = @FormId
          AND ISNULL(IsUserDefinedField, 0) = 0
          AND IsDeleted = 0;

        -- 2. Remove user overrides for this FormId
        UPDATE U
        SET U.IsActive = 0, U.IsDeleted = 1, U.UpdatedByUserMasterId = @UserId, U.UpdatedDateTime = GETDATE()
        FROM dbo.ControlSettingUser U
        INNER JOIN dbo.ControlSettingMaster M ON M.ControlSettingMasterId = U.ControlSettingMasterId
        WHERE M.FormId = @FormId
          AND U.IsDeleted = 0;

        -- 3. Soft-delete empty UDF Section/Tab containers that have no active UDF fields
        UPDATE C
        SET C.IsActive = 0, C.IsDeleted = 1, C.UpdatedByUserMasterId = @UserId, C.UpdatedDateTime = GETDATE()
        FROM dbo.ControlSettingClient C
        WHERE C.FormId = @FormId
          AND C.IsUserDefinedField = 1
          AND LOWER(ISNULL(C.ControlType, '')) IN ('section', 'sectiongrid', 'tab')
          AND C.IsDeleted = 0
          AND NOT EXISTS (
              SELECT 1
              FROM dbo.ControlSettingClient F
              WHERE F.FormId = @FormId
                AND F.IsUserDefinedField = 1
                AND LOWER(ISNULL(F.ControlType, '')) NOT IN ('section', 'sectiongrid', 'tab')
                AND F.IsActive = 1
                AND F.IsDeleted = 0
                AND (
                    (LOWER(C.ControlType) = 'tab' AND ISNULL(F.TabName, '') = ISNULL(C.FieldName, ''))
                    OR (LOWER(C.ControlType) IN ('section', 'sectiongrid') AND ISNULL(F.SectionName, '') = ISNULL(C.FieldName, ''))
                )
          );
    END
END
GO

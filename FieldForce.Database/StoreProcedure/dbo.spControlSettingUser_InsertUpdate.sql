SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spControlSettingUser_InsertUpdate')
BEGIN
	DROP PROCEDURE [dbo].[spControlSettingUser_InsertUpdate]
END
GO

CREATE PROCEDURE [dbo].[spControlSettingUser_InsertUpdate]
    @SettingsJson NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    MERGE dbo.ControlSettingUser AS target
    USING (
        SELECT
            UserMasterId,
            ControlSettingMasterId,
            ISNULL(DisplayOrder, 1) AS DisplayOrder,
            ISNULL(ColumnWidth, 4)  AS ColumnWidth,
            ISNULL(IsVisible, 1)    AS IsVisible
        FROM OPENJSON(@SettingsJson)
        WITH (
            UserMasterId           NUMERIC(18,0) '$.userMasterId',
            ControlSettingMasterId NUMERIC(18,0) '$.controlSettingMasterId',
            DisplayOrder           INT           '$.displayOrder',
            ColumnWidth            INT           '$.columnWidth',
            IsVisible              BIT           '$.isVisible'
        )
    ) AS src
    ON  target.UserMasterId = src.UserMasterId
    AND target.ControlSettingMasterId = src.ControlSettingMasterId
    AND target.IsDeleted = 0
    WHEN MATCHED THEN
        UPDATE SET
            target.DisplayOrder          = src.DisplayOrder,
            target.ColumnWidth           = src.ColumnWidth,
            target.IsVisible             = src.IsVisible,
            target.UpdatedByUserMasterId = src.UserMasterId,
            target.UpdatedDateTime       = GETDATE()
    WHEN NOT MATCHED THEN
        INSERT (UserMasterId, ControlSettingMasterId, DisplayOrder, ColumnWidth, IsVisible, IsActive, IsDeleted, CreatedByUserMasterId, CreatedDateTime)
        VALUES (src.UserMasterId, src.ControlSettingMasterId, src.DisplayOrder, src.ColumnWidth, src.IsVisible, 1, 0, src.UserMasterId, GETDATE());

    SELECT 200 AS Code, 'Control settings updated successfully' AS Message;
END
GO

IF OBJECT_ID('dbo.ECSP_MenuLayoutInsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_MenuLayoutInsertUpdate;
GO

CREATE PROCEDURE [dbo].[ECSP_MenuLayoutInsertUpdate]
(
    @clientId   INT = 1,
    @layoutJson NVARCHAR(MAX)
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRAN;

    DECLARE @Incoming TABLE
    (
        TempKey     VARCHAR(100),
        FormId      NUMERIC(18,0),
        MenuText    VARCHAR(150),
        ParentKey   VARCHAR(100),
        ParentId    NUMERIC(18,0),
        DisplayRank INT,
        IsVisible   BIT,
        IsFolder    BIT,
        MenuType    CHAR(1)
    );

    INSERT INTO @Incoming (TempKey, FormId, MenuText, ParentKey, ParentId, DisplayRank, IsVisible, IsFolder, MenuType)
    SELECT
        ISNULL(JSON_VALUE(value, '$.tempKey'), ''),
        ISNULL(TRY_CAST(JSON_VALUE(value, '$.formId') AS NUMERIC(18,0)), 0),
        LEFT(ISNULL(JSON_VALUE(value, '$.menuText'), 'Menu'), 150),
        ISNULL(JSON_VALUE(value, '$.parentKey'), ''),
        ISNULL(TRY_CAST(JSON_VALUE(value, '$.parentId') AS NUMERIC(18,0)), 1),
        ISNULL(TRY_CAST(JSON_VALUE(value, '$.displayRank') AS INT), 1),
        ISNULL(TRY_CAST(JSON_VALUE(value, '$.isVisible') AS BIT), 1),
        ISNULL(TRY_CAST(JSON_VALUE(value, '$.isFolder') AS BIT), 0),
        LEFT(ISNULL(JSON_VALUE(value, '$.menuType'), 'M'), 1)
    FROM OPENJSON(@layoutJson);

    DECLARE @NextFormId NUMERIC(18,0) = (SELECT ISNULL(MAX(FormId), 235) + 1 FROM dbo.MenuMaster);
    DECLARE @Key VARCHAR(100), @Name VARCHAR(150);

    DECLARE folder_cur CURSOR LOCAL FAST_FORWARD FOR
        SELECT TempKey, MenuText FROM @Incoming WHERE FormId <= 0;

    OPEN folder_cur;
    FETCH NEXT FROM folder_cur INTO @Key, @Name;
    WHILE @@FETCH_STATUS = 0
    BEGIN
        INSERT INTO dbo.MenuMaster (
            MenuLevel, FormId, MenuText, MenuDescription, NavigationUrl,
            ParentId, Controller, Action, Class, ImageSrc, DisplayRank, DeActivated, IsApplyFormId
        )
        VALUES (2, @NextFormId, @Name, @Name, '', 1, '', '', 'fa fa-folder', NULL, 99, 0, 1);

        INSERT INTO dbo.UserRoleDetails (UserRoleId, FormId, MenuType, AllowRights, AllowAdd, AllowView, AllowEdit, AllowDelete, AllowPrint)
        SELECT 1, @NextFormId, 'M', 1, 1, 1, 1, 1, 1
        WHERE NOT EXISTS (SELECT 1 FROM dbo.UserRoleDetails WHERE UserRoleId = 1 AND FormId = @NextFormId AND MenuType = 'M');

        UPDATE @Incoming SET FormId = @NextFormId WHERE TempKey = @Key;
        UPDATE @Incoming SET ParentId = @NextFormId WHERE ParentKey = @Key AND @Key <> '';

        SET @NextFormId = @NextFormId + 1;
        FETCH NEXT FROM folder_cur INTO @Key, @Name;
    END
    CLOSE folder_cur;
    DEALLOCATE folder_cur;

    DELETE FROM dbo.MenuLayout WHERE ClientId = @clientId;

    INSERT INTO dbo.MenuLayout (ClientId, FormId, MenuText, ParentId, DisplayRank, IsVisible, IsFolder, MenuType)
    SELECT @clientId, FormId, MenuText, CASE WHEN ParentId <= 0 THEN 1 ELSE ParentId END, DisplayRank, IsVisible, IsFolder, MenuType
    FROM @Incoming
    WHERE FormId > 0;

    COMMIT TRAN;
    SELECT 1 AS Success, 'Menu layout saved successfully.' AS Message;
END
GO

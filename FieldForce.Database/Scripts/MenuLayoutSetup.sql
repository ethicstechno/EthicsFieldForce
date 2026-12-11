-- ============================================================================
-- EthicsFieldForce: Dynamic Menu Layout Setup (Table + SPs + Sidebar Hook + Menu)
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. MenuLayout Table
IF OBJECT_ID('dbo.MenuLayout', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[MenuLayout]
    (
        [MenuLayoutId]     BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [ClientId]         INT NOT NULL DEFAULT 1,
        [FormId]           NUMERIC(18,0) NOT NULL,
        [MenuText]         VARCHAR(150) NOT NULL,
        [ParentId]         NUMERIC(18,0) NOT NULL DEFAULT 0,
        [DisplayRank]      INT NOT NULL DEFAULT 1,
        [IsVisible]        BIT NOT NULL DEFAULT 1,
        [IsFolder]         BIT NOT NULL DEFAULT 0,
        [MenuType]         CHAR(1) NOT NULL DEFAULT 'M',
        [CreatedDateTime]  DATETIME NOT NULL DEFAULT GETDATE()
    );
END
GO

-- 2. ECSP_MenuLayoutGet
IF OBJECT_ID('dbo.ECSP_MenuLayoutGet', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_MenuLayoutGet;
GO

CREATE PROCEDURE [dbo].[ECSP_MenuLayoutGet]
(
    @clientId INT = 1
)
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM dbo.MenuLayout WHERE ClientId = @clientId)
    BEGIN
        SELECT
            ML.MenuLayoutId,
            ML.ClientId,
            ML.FormId,
            ML.MenuText,
            ML.ParentId,
            ML.DisplayRank,
            ML.IsVisible,
            ML.IsFolder,
            ML.MenuType,
            ISNULL(M.NavigationUrl, '') AS NavigationUrl,
            ISNULL(M.Controller, '') AS Controller,
            ISNULL(M.Action, '') AS Action,
            ISNULL(M.MenuDescription, '') AS MenuDescription,
            CAST(1 AS BIT) AS IsOverride
        FROM dbo.MenuLayout ML WITH (NOLOCK)
        LEFT JOIN dbo.MenuMaster M WITH (NOLOCK)
            ON M.FormId = ML.FormId AND ML.MenuType = 'M'
        WHERE ML.ClientId = @clientId
        ORDER BY ML.DisplayRank, ML.FormId;
    END
    ELSE
    BEGIN
        SELECT
            CAST(0 AS BIGINT) AS MenuLayoutId,
            @clientId AS ClientId,
            M.FormId,
            M.MenuText,
            CAST(ISNULL(M.ParentId, 0) AS NUMERIC(18,0)) AS ParentId,
            ISNULL(M.DisplayRank, 1) AS DisplayRank,
            CAST(1 AS BIT) AS IsVisible,
            CAST(CASE WHEN EXISTS (SELECT 1 FROM dbo.MenuMaster C WHERE C.ParentId = M.FormId AND C.DeActivated = 0)
                      OR ISNULL(M.Controller, '') = '' THEN 1 ELSE 0 END AS BIT) AS IsFolder,
            'M' AS MenuType,
            ISNULL(M.NavigationUrl, '') AS NavigationUrl,
            ISNULL(M.Controller, '') AS Controller,
            ISNULL(M.Action, '') AS Action,
            ISNULL(M.MenuDescription, '') AS MenuDescription,
            CAST(0 AS BIT) AS IsOverride
        FROM dbo.MenuMaster M WITH (NOLOCK)
        WHERE M.DeActivated = 0
          AND M.FormId > 1
        ORDER BY ISNULL(M.DisplayRank, 9999), M.FormId;
    END
END
GO

-- 3. ECSP_MenuLayoutInsertUpdate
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

    -- Materialize any newly created folders (FormId <= 0) into MenuMaster + UserRoleDetails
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

-- 4. ECSP_MenuLayoutReset
IF OBJECT_ID('dbo.ECSP_MenuLayoutReset', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_MenuLayoutReset;
GO

CREATE PROCEDURE [dbo].[ECSP_MenuLayoutReset]
(
    @clientId INT = 1
)
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM dbo.MenuLayout WHERE ClientId = @clientId;
    SELECT 1 AS Success, 'Menu layout reset to default.' AS Message;
END
GO

-- 5. ECSP_AvailableFormsGet
IF OBJECT_ID('dbo.ECSP_AvailableFormsGet', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_AvailableFormsGet;
GO

CREATE PROCEDURE [dbo].[ECSP_AvailableFormsGet]
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        M.FormId,
        M.MenuText,
        ISNULL(M.NavigationUrl, '') AS NavigationUrl,
        ISNULL(M.Controller, '') AS Controller,
        ISNULL(M.Action, '') AS Action,
        'M' AS MenuType,
        CAST(CASE WHEN ISNULL(M.Controller, '') <> '' THEN 1 ELSE 0 END AS BIT) AS IsApplicableClone
    FROM dbo.MenuMaster M WITH (NOLOCK)
    WHERE M.DeActivated = 0
      AND M.FormId > 1
    ORDER BY M.MenuText;
END
GO

-- 6. ECSP_FormInUseCheck
IF OBJECT_ID('dbo.ECSP_FormInUseCheck', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_FormInUseCheck;
GO

CREATE PROCEDURE [dbo].[ECSP_FormInUseCheck]
(
    @formId NUMERIC(18,0)
)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @InUse BIT = 0;
    DECLARE @Reason VARCHAR(250) = '';

    IF EXISTS (SELECT 1 FROM dbo.MenuMaster WHERE ParentId = @formId AND DeActivated = 0)
    BEGIN
        SET @InUse = 1;
        SET @Reason = 'This menu has child items.';
    END
    ELSE IF EXISTS (SELECT 1 FROM dbo.DashboardConfiguration WHERE FormId = @formId AND IsDeleted = 0)
    BEGIN
        SET @InUse = 1;
        SET @Reason = 'This form is mapped in Dashboard Configuration.';
    END

    SELECT @InUse AS IsInUse, @Reason AS Reason;
END
GO

-- 6b. ECSP_MenuLayoutCloneForm
IF OBJECT_ID('dbo.ECSP_MenuLayoutCloneForm', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_MenuLayoutCloneForm;
GO

CREATE PROCEDURE [dbo].[ECSP_MenuLayoutCloneForm]
(
    @clientId     INT = 1,
    @sourceFormId NUMERIC(18,0),
    @newFormName  VARCHAR(150)
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @TrimName VARCHAR(150) = LTRIM(RTRIM(ISNULL(@newFormName, '')));
    IF @TrimName = ''
    BEGIN
        RAISERROR('New form name is required.', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM dbo.MenuMaster WHERE MenuText = @TrimName AND DeActivated = 0)
    BEGIN
        RAISERROR('A form with this name already exists.', 16, 1);
        RETURN;
    END

    DECLARE @NewFormId NUMERIC(18,0) = (SELECT ISNULL(MAX(FormId), 235) + 1 FROM dbo.MenuMaster);

    BEGIN TRAN;

    INSERT INTO dbo.MenuMaster (
        MenuLevel, FormId, MenuText, MenuDescription, NavigationUrl,
        ParentId, Controller, Action, Class, ImageSrc, DisplayRank, DeActivated, IsApplyFormId
    )
    SELECT
        M.MenuLevel,
        @NewFormId,
        @TrimName,
        ISNULL(M.MenuDescription, @TrimName),
        M.NavigationUrl,
        M.ParentId,
        M.Controller,
        M.Action,
        M.Class,
        M.ImageSrc,
        ISNULL(M.DisplayRank, 1) + 1,
        0,
        M.IsApplyFormId
    FROM dbo.MenuMaster M
    WHERE M.FormId = @sourceFormId;

    INSERT INTO dbo.UserRoleDetails (UserRoleId, FormId, MenuType, AllowRights, AllowAdd, AllowView, AllowEdit, AllowDelete, AllowPrint)
    SELECT 1, @NewFormId, 'M', 1, 1, 1, 1, 1, 1
    WHERE NOT EXISTS (
        SELECT 1 FROM dbo.UserRoleDetails WHERE UserRoleId = 1 AND FormId = @NewFormId AND MenuType = 'M'
    );

    COMMIT TRAN;

    SELECT @NewFormId AS NewFormId, @TrimName AS MenuText;
END
GO

-- 6c. ECSP_MenuLayoutDeleteForm
IF OBJECT_ID('dbo.ECSP_MenuLayoutDeleteForm', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_MenuLayoutDeleteForm;
GO

CREATE PROCEDURE [dbo].[ECSP_MenuLayoutDeleteForm]
(
    @formId NUMERIC(18,0)
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRAN;
    DELETE FROM dbo.MenuLayout WHERE FormId = @formId;
    DELETE FROM dbo.UserRoleDetails WHERE FormId = @formId AND MenuType = 'M';
    UPDATE dbo.MenuMaster SET DeActivated = 1 WHERE FormId = @formId;
    COMMIT TRAN;

    SELECT 1 AS Success, 'Form removed successfully.' AS Message;
END
GO

-- 7. Update spMenuMasterGet to honor MenuLayout overrides when present
IF OBJECT_ID('dbo.spMenuMasterGet', 'P') IS NOT NULL
BEGIN
    EXEC('
    ALTER PROCEDURE [dbo].[spMenuMasterGet]
    (
        @userRoleId NUMERIC(18,0) = 1,
        @isAppReport INT = 0
    )
    AS
    BEGIN
        SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

        DECLARE @parentID NUMERIC(18,0) = 0;
        DECLARE @hasLayout BIT = CASE WHEN EXISTS (SELECT 1 FROM dbo.MenuLayout WHERE ClientId = 1) THEN 1 ELSE 0 END;

        CREATE TABLE #temp
        (
            MenuLevel SMALLINT,
            FormId NUMERIC(18,0),
            MenuText VARCHAR(100) COLLATE DATABASE_DEFAULT,
            MenuDescription NVARCHAR(510) COLLATE DATABASE_DEFAULT,
            NavigationUrl NVARCHAR(510) COLLATE DATABASE_DEFAULT,
            ParentId INT,
            DeActivated BIT,
            Controller NVARCHAR(510) COLLATE DATABASE_DEFAULT,
            Action NVARCHAR(510) COLLATE DATABASE_DEFAULT,
            Class NVARCHAR(100) COLLATE DATABASE_DEFAULT,
            ImageSrc NVARCHAR(200) COLLATE DATABASE_DEFAULT,
            DisplayRank INT,
            HasAccess BIT,
            UserRoleDetailsId NUMERIC(18,0),
            AllowRights BIT,
            AllowAdd BIT,
            AllowDelete BIT,
            AllowEdit BIT,
            AllowView BIT,
            MenuType CHAR(1) COLLATE DATABASE_DEFAULT,
            AllowPrint BIT,
            IsAppReport BIT
        );

        INSERT INTO #temp
        SELECT
            CASE WHEN ML.ParentId = 1 THEN 2 ELSE M.MenuLevel END,
            M.FormId,
            ISNULL(ML.MenuText, M.MenuText) COLLATE DATABASE_DEFAULT,
            M.MenuDescription COLLATE DATABASE_DEFAULT,
            M.NavigationUrl COLLATE DATABASE_DEFAULT,
            CAST(ISNULL(ML.ParentId, M.ParentId) AS INT) AS ParentId,
            M.DeActivated,
            M.Controller COLLATE DATABASE_DEFAULT,
            M.Action COLLATE DATABASE_DEFAULT,
            M.Class COLLATE DATABASE_DEFAULT,
            M.ImageSrc COLLATE DATABASE_DEFAULT,
            ISNULL(ML.DisplayRank, ISNULL(M.DisplayRank, 9999)) AS DisplayRank,
            (CASE WHEN ISNULL(URD.FormId, 0) > 0 THEN 1 ELSE 0 END) AS HasAccess,
            ISNULL(URD.UserRoleDetailsId, 0),
            ISNULL(URD.AllowRights, 0),
            ISNULL(URD.AllowAdd, 0),
            ISNULL(URD.AllowDelete, 0),
            ISNULL(URD.AllowEdit, 0),
            ISNULL(URD.AllowView, 0),
            ''M'' COLLATE DATABASE_DEFAULT AS MenuType,
            ISNULL(URD.AllowPrint, 0),
            M.IsAppMenu AS IsAppReport
        FROM dbo.MenuMaster M
        INNER JOIN dbo.UserRoleDetails URD
            ON URD.FormId = M.FormId
            AND URD.UserRoleId = @userRoleId
            AND URD.MenuType = ''M''
        LEFT JOIN dbo.MenuLayout ML
            ON ML.ClientId = 1 AND ML.FormId = M.FormId AND ML.MenuType = ''M''
        WHERE M.DeActivated = 0
          AND (@hasLayout = 0 OR M.FormId = 1 OR ISNULL(ML.IsVisible, 1) = 1)

        UNION
        SELECT
            2 AS MenuLevel,
            RPT.ReportSetupId AS FormId,
            ReportName COLLATE DATABASE_DEFAULT AS MenuText,
            ReportName COLLATE DATABASE_DEFAULT AS MenuDescription,
            '''' COLLATE DATABASE_DEFAULT AS NavigationUrl,
            0 AS ParentId,
            0 AS DeActivated,
            ''Report'' COLLATE DATABASE_DEFAULT AS Controller,
            ReportName COLLATE DATABASE_DEFAULT AS Action,
            '''' COLLATE DATABASE_DEFAULT AS Class,
            '''' COLLATE DATABASE_DEFAULT AS ImageSrc,
            1 AS DisplayRank,
            ISNULL(URD.FormId, 0),
            ISNULL(URD.UserRoleDetailsId, 0),
            ISNULL(URD.AllowRights, 0),
            ISNULL(URD.AllowAdd, 0),
            ISNULL(URD.AllowDelete, 0),
            ISNULL(URD.AllowEdit, 0),
            ISNULL(URD.AllowView, 0),
            ''R'' COLLATE DATABASE_DEFAULT AS MenuType,
            ISNULL(URD.AllowPrint, 0),
            IsAppReport
        FROM dbo.tblReportSetup RPT
        INNER JOIN dbo.UserRoleDetails URD
            ON URD.FormId = RPT.ReportSetupId
            AND URD.MenuType = ''R''
            AND URD.UserRoleId = @userRoleId
        WHERE RPT.IsActive = 1
          AND (@isAppReport = 2 OR RPT.IsAppReport = CAST(@isAppReport AS BIT));

        SELECT @parentID = FormId FROM dbo.MenuMaster WHERE MenuText = ''Reports'';
        UPDATE #temp SET ParentId = @parentID WHERE ParentId = 0 AND MenuType = ''R'';

        IF NOT EXISTS (SELECT 1 FROM #temp WHERE MenuType = ''M'' AND FormId = 12)
        BEGIN
            IF EXISTS (
                SELECT 1 FROM dbo.UserRoleDetails URD
                INNER JOIN dbo.UserRoles UR ON UR.RoleId = URD.UserRoleId
                WHERE URD.UserRoleId = @userRoleId AND UR.RoleName LIKE ''Admin''
            )
            BEGIN
                INSERT INTO #temp
                SELECT
                    M.MenuLevel, M.FormId, M.MenuText, M.MenuDescription, M.NavigationUrl,
                    M.ParentId, M.DeActivated, M.Controller, M.Action, M.Class, M.ImageSrc,
                    ISNULL(M.DisplayRank, 9999), 1, 0, 1, 1, 1, 1, 1, ''M'', 1, M.IsAppMenu
                FROM dbo.MenuMaster M
                WHERE M.DeActivated = 0 AND M.FormId IN (4, 12);
            END
        END

        SELECT *, ROW_NUMBER() OVER (ORDER BY (SELECT 100)) row_num
        FROM #temp
        ORDER BY DisplayRank, MenuType, FormId;

        IF OBJECT_ID(''tempdb.dbo.#temp'', ''U'') IS NOT NULL DROP TABLE #temp;
    END
    ');
END
GO

-- 8. Seed "Menu Layout" under Settings (228) + Admin Role Rights
DECLARE @SettingsId NUMERIC(18,0) = (SELECT TOP 1 FormId FROM dbo.MenuMaster WHERE FormId = 228 OR MenuText = 'Settings');
DECLARE @MenuLayoutFormId NUMERIC(18,0) = (
    SELECT TOP 1 FormId FROM dbo.MenuMaster
    WHERE Controller = 'MenuLayout' OR NavigationUrl = '/setting/menu-layout'
);

IF @MenuLayoutFormId IS NULL
BEGIN
    SELECT @MenuLayoutFormId = ISNULL(MAX(FormId), 235) + 1 FROM dbo.MenuMaster;
    INSERT INTO dbo.MenuMaster (
        MenuLevel, FormId, MenuText, MenuDescription, NavigationUrl,
        ParentId, Controller, Action, Class, ImageSrc, DisplayRank, DeActivated, IsApplyFormId
    )
    VALUES (
        3, @MenuLayoutFormId, 'Menu Layout', 'Customize sidebar menu hierarchy, labels, order, and visibility.',
        '/setting/menu-layout', ISNULL(@SettingsId, 228), 'MenuLayout', 'Index', NULL, NULL, 3, 0, 1
    );
END

INSERT INTO dbo.UserRoleDetails (UserRoleId, FormId, MenuType, AllowRights, AllowAdd, AllowView, AllowEdit, AllowDelete, AllowPrint)
SELECT 1, @MenuLayoutFormId, 'M', 1, 1, 1, 1, 1, 1
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.UserRoleDetails WHERE UserRoleId = 1 AND FormId = @MenuLayoutFormId AND MenuType = 'M'
);
GO

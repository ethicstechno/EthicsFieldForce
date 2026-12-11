SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_GlobalSearch')
    DROP PROCEDURE dbo.ECSP_GlobalSearch;
GO

CREATE PROCEDURE [dbo].[ECSP_GlobalSearch]
(
    @q            NVARCHAR(200),
    @userMasterId INT = 0,
    @limit        INT = 5
)
AS
BEGIN
    SET NOCOUNT ON;

    SET @q = LTRIM(RTRIM(ISNULL(@q, N'')));
    IF LEN(@q) < 2
    BEGIN
        SELECT
            CAST(NULL AS NVARCHAR(100)) AS Module,
            CAST(0 AS BIGINT)           AS Id,
            CAST(NULL AS NVARCHAR(300)) AS Title,
            CAST(NULL AS NVARCHAR(300)) AS Subtitle,
            CAST(0 AS BIGINT)           AS FormId,
            CAST(NULL AS NVARCHAR(150)) AS PageName,
            CAST(NULL AS NVARCHAR(300)) AS PageDescription,
            CAST(NULL AS NVARCHAR(300)) AS NavigationPath
        WHERE 1 = 0;
        RETURN;
    END

    IF ISNULL(@limit, 0) <= 0 OR @limit > 20
        SET @limit = 5;

    DECLARE @likeTerm NVARCHAR(210) = N'%' + @q + N'%';

    CREATE TABLE #Results (
        Module          NVARCHAR(100),
        Id              BIGINT,
        Title           NVARCHAR(300),
        Subtitle        NVARCHAR(300),
        FormId          BIGINT,
        PageName        NVARCHAR(150),
        PageDescription NVARCHAR(300),
        NavigationPath  NVARCHAR(300)
    );

    -- Discover searchable tables from ControlSettingMaster + MenuMaster
    ;WITH RawModules AS (
        SELECT DISTINCT
            LTRIM(RTRIM(CSM.TableName)) AS RawTableName,
            CAST(MM.FormId AS BIGINT)   AS FormId,
            ISNULL(MM.MenuText, CSM.TableName) AS PageName,
            ISNULL(MM.MenuDescription, '')     AS PageDescription,
            ISNULL(MM.NavigationUrl, '')       AS NavigationPath
        FROM dbo.ControlSettingMaster CSM WITH (NOLOCK)
        INNER JOIN dbo.MenuMaster MM WITH (NOLOCK)
            ON MM.FormId = CSM.FormId
        WHERE ISNULL(CSM.IsActive, 1) = 1
          AND ISNULL(CSM.IsDeleted, 0) = 0
          AND ISNULL(MM.DeActivated, 0) = 0
          AND ISNULL(LTRIM(RTRIM(CSM.TableName)), '') <> ''
          AND CSM.TableName NOT IN ('DashboardComponent', 'ControlSettingMaster')
    ),
    ResolvedTables AS (
        SELECT
            RM.FormId,
            RM.PageName,
            RM.PageDescription,
            RM.NavigationPath,
            COALESCE(
                CASE WHEN OBJECT_ID('dbo.' + RM.RawTableName, 'U') IS NOT NULL THEN RM.RawTableName END,
                CASE WHEN OBJECT_ID('dbo.tbl' + RM.RawTableName, 'U') IS NOT NULL THEN 'tbl' + RM.RawTableName END,
                CASE WHEN OBJECT_ID('dbo.tbl' + RM.RawTableName + 'Master', 'U') IS NOT NULL THEN 'tbl' + RM.RawTableName + 'Master' END
            ) AS ActualTable
        FROM RawModules RM
    ),
    DistinctTables AS (
        SELECT
            ActualTable,
            MIN(FormId) AS FormId,
            MAX(PageName) AS PageName,
            MAX(PageDescription) AS PageDescription,
            MAX(NavigationPath) AS NavigationPath
        FROM ResolvedTables
        WHERE ActualTable IS NOT NULL
        GROUP BY ActualTable
    )
    SELECT
        ROW_NUMBER() OVER (ORDER BY FormId) AS RowIdx,
        ActualTable,
        FormId,
        PageName,
        PageDescription,
        NavigationPath
    INTO #Targets
    FROM DistinctTables;

    DECLARE
        @idx INT = 1,
        @maxIdx INT = (SELECT ISNULL(MAX(RowIdx), 0) FROM #Targets),
        @tbl SYSNAME,
        @formId BIGINT,
        @pageName NVARCHAR(150),
        @pageDesc NVARCHAR(300),
        @navPath NVARCHAR(300),
        @pkCol SYSNAME,
        @titleCol SYSNAME,
        @subCol SYSNAME,
        @whereLike NVARCHAR(MAX),
        @hasIsDeleted BIT,
        @sql NVARCHAR(MAX);

    WHILE @idx <= @maxIdx
    BEGIN
        SELECT
            @tbl = ActualTable,
            @formId = FormId,
            @pageName = PageName,
            @pageDesc = PageDescription,
            @navPath = NavigationPath
        FROM #Targets WHERE RowIdx = @idx;

        -- Auto-detect Primary Key
        SET @pkCol = NULL;
        SELECT TOP 1 @pkCol = KCU.COLUMN_NAME
        FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS TC WITH (NOLOCK)
        INNER JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE KCU WITH (NOLOCK)
            ON TC.CONSTRAINT_NAME = KCU.CONSTRAINT_NAME AND TC.TABLE_NAME = KCU.TABLE_NAME
        WHERE TC.TABLE_NAME = @tbl AND TC.CONSTRAINT_TYPE = 'PRIMARY KEY'
        ORDER BY KCU.ORDINAL_POSITION;

        IF @pkCol IS NULL
        BEGIN
            SELECT TOP 1 @pkCol = COLUMN_NAME
            FROM INFORMATION_SCHEMA.COLUMNS WITH (NOLOCK)
            WHERE TABLE_NAME = @tbl AND COLUMN_NAME LIKE '%Id'
            ORDER BY ORDINAL_POSITION;
        END

        -- Auto-detect Title & Subtitle columns
        SET @titleCol = NULL;
        SELECT TOP 1 @titleCol = COLUMN_NAME
        FROM INFORMATION_SCHEMA.COLUMNS WITH (NOLOCK)
        WHERE TABLE_NAME = @tbl
          AND DATA_TYPE IN ('varchar', 'nvarchar', 'char', 'nchar')
          AND (COLUMN_NAME LIKE '%Name%' OR COLUMN_NAME LIKE '%Title%' OR COLUMN_NAME LIKE '%Subject%' OR COLUMN_NAME LIKE '%FirstName%')
          AND COLUMN_NAME NOT LIKE '%Password%'
        ORDER BY CASE WHEN COLUMN_NAME LIKE '%Name%' THEN 0 ELSE 1 END, ORDINAL_POSITION;

        SET @subCol = NULL;
        SELECT TOP 1 @subCol = COLUMN_NAME
        FROM INFORMATION_SCHEMA.COLUMNS WITH (NOLOCK)
        WHERE TABLE_NAME = @tbl
          AND DATA_TYPE IN ('varchar', 'nvarchar', 'char', 'nchar')
          AND COLUMN_NAME <> ISNULL(@titleCol, '')
          AND (COLUMN_NAME LIKE '%Code%' OR COLUMN_NAME LIKE '%No%' OR COLUMN_NAME LIKE '%Mobile%' OR COLUMN_NAME LIKE '%Email%' OR COLUMN_NAME LIKE '%City%')
          AND COLUMN_NAME NOT LIKE '%Password%'
        ORDER BY ORDINAL_POSITION;

        SET @hasIsDeleted = CASE WHEN EXISTS (
            SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WITH (NOLOCK)
            WHERE TABLE_NAME = @tbl AND COLUMN_NAME = 'IsDeleted'
        ) THEN 1 ELSE 0 END;

        -- Build LIKE conditions across all safe text columns
        SET @whereLike = NULL;
        SELECT @whereLike = STRING_AGG(
            CAST(N'ISNULL(CAST(' + QUOTENAME(COLUMN_NAME) + N' AS NVARCHAR(MAX)), N'''') LIKE @likeTerm' AS NVARCHAR(MAX)),
            N' OR '
        )
        FROM INFORMATION_SCHEMA.COLUMNS WITH (NOLOCK)
        WHERE TABLE_NAME = @tbl
          AND DATA_TYPE IN ('varchar', 'nvarchar', 'char', 'nchar')
          AND COLUMN_NAME NOT LIKE '%Password%'
          AND COLUMN_NAME NOT LIKE '%Token%'
          AND COLUMN_NAME NOT LIKE '%Salt%'
          AND COLUMN_NAME NOT LIKE '%FilePath%';

        IF @pkCol IS NOT NULL AND @titleCol IS NOT NULL AND @whereLike IS NOT NULL
        BEGIN
            SET @sql = N'
                INSERT INTO #Results (Module, Id, Title, Subtitle, FormId, PageName, PageDescription, NavigationPath)
                SELECT TOP (' + CAST(@limit AS NVARCHAR(10)) + N')
                    @pageName,
                    CAST(' + QUOTENAME(@pkCol) + N' AS BIGINT),
                    CAST(' + QUOTENAME(@titleCol) + N' AS NVARCHAR(300)),
                    ' + CASE WHEN @subCol IS NOT NULL THEN N'CAST(' + QUOTENAME(@subCol) + N' AS NVARCHAR(300))' ELSE N'NULL' END + N',
                    @formId,
                    @pageName,
                    @pageDesc,
                    @navPath
                FROM dbo.' + QUOTENAME(@tbl) + N' WITH (NOLOCK)
                WHERE (' + @whereLike + N')'
                + CASE WHEN @hasIsDeleted = 1 THEN N' AND ISNULL(IsDeleted, 0) = 0' ELSE N'' END + N';';

            BEGIN TRY
                EXEC sp_executesql
                    @sql,
                    N'@likeTerm NVARCHAR(210), @formId BIGINT, @pageName NVARCHAR(150), @pageDesc NVARCHAR(300), @navPath NVARCHAR(300)',
                    @likeTerm = @likeTerm,
                    @formId = @formId,
                    @pageName = @pageName,
                    @pageDesc = @pageDesc,
                    @navPath = @navPath;
            END TRY
            BEGIN CATCH
                -- Skip any table with incompatible column types without failing overall search
            END CATCH
        END

        SET @idx += 1;
    END

    SELECT
        Module,
        Id,
        Title,
        Subtitle,
        FormId,
        PageName,
        PageDescription,
        NavigationPath
    FROM #Results
    WHERE ISNULL(LTRIM(RTRIM(Title)), N'') <> N''
    ORDER BY Module ASC, Title ASC;
END
GO

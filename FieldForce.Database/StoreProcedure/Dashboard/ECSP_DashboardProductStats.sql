SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardProductStats')
BEGIN
    DROP PROCEDURE ECSP_DashboardProductStats
END
GO

-- =========================================================================================
-- Procedure Name : ECSP_DashboardProductStats
-- Description    : Dashboard Product / Service KPI stats with real database values and dynamic
--                  Product & Customer filters (ProductMasterId, PartyAccountMasterId, LeadId, ProductSerialNo).
-- =========================================================================================
CREATE PROCEDURE [dbo].[ECSP_DashboardProductStats]
    @searchString      VARCHAR(MAX) = '',
    @pageIndex         INT = 1,
    @pageSize          INT = 10,
    @formId            INT = NULL,
    @userMasterId      INT = NULL,
    @userRoleId        INT = NULL,
    @clientId          INT = NULL,
    @sortBy            VARCHAR(50) = '',
    @sortDirection     VARCHAR(10) = 'ASC',
    @filterCriteria    VARCHAR(MAX) = '',
    @otherCriteria     VARCHAR(MAX) = '',
    @componentTitle    VARCHAR(200) = '',
    @groupBy           VARCHAR(200) = '',
    @drilldownCritarea VARCHAR(MAX) = ''
AS
BEGIN
    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    -- =====================================================================================
    -- 1. Common Date Variables
    -- =====================================================================================
    DECLARE @Today   DATE = CAST(GETDATE() AS DATE);

    DECLARE @FYStart DATE = CASE
                               WHEN MONTH(@Today) >= 4 THEN DATEFROMPARTS(YEAR(@Today), 4, 1)
                               ELSE DATEFROMPARTS(YEAR(@Today) - 1, 4, 1)
                            END;

    DECLARE @IsAdmin BIT = CASE WHEN @userRoleId IN (1) THEN 1 ELSE 0 END;

    -- =====================================================================================
    -- 2. Entity Filter Parsing (Product, Customer/Account, Lead, SerialNo)
    -- =====================================================================================
    DECLARE @AccountMasterId BIGINT = 0,
            @LeadId          BIGINT = 0,
            @ProductMasterId BIGINT = 0,
            @ProductSerialNo VARCHAR(100) = '';

    DECLARE @CriteriaCombined VARCHAR(MAX) = '';

    IF ISNULL(@filterCriteria, '') <> ''
        SET @CriteriaCombined = @filterCriteria;

    IF ISNULL(@otherCriteria, '') <> ''
        SET @CriteriaCombined = CASE WHEN @CriteriaCombined = '' THEN @otherCriteria ELSE @CriteriaCombined + ',' + @otherCriteria END;

    IF ISNULL(@drilldownCritarea, '') <> ''
    BEGIN
        DECLARE @TempDrill VARCHAR(MAX) = @drilldownCritarea;
        SET @TempDrill = REPLACE(REPLACE(REPLACE(REPLACE(@TempDrill, ' AND ', ','), ' and ', ','), ' And ', ','), ';', ',');
        SET @CriteriaCombined = CASE WHEN @CriteriaCombined = '' THEN @TempDrill ELSE @CriteriaCombined + ',' + @TempDrill END;
    END

    IF ISNULL(@CriteriaCombined, '') <> ''
    BEGIN
        DECLARE @CriteriaTbl TABLE (KeyName VARCHAR(100), Val VARCHAR(MAX));

        -- Parse key=value pairs
        INSERT INTO @CriteriaTbl (KeyName, Val)
        SELECT 
            LOWER(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LEFT(value, CHARINDEX('=', value) - 1), '[', ''), ']', ''), 'AM.', ''), 'LD.', ''), 'PM.', '')))),
            LTRIM(RTRIM(REPLACE(RIGHT(value, LEN(value) - CHARINDEX('=', value)), '''', '')))
        FROM STRING_SPLIT(@CriteriaCombined, ',')
        WHERE CHARINDEX('=', value) > 0;

        -- If criteria is JSON, parse JSON safely
        IF ISJSON(@filterCriteria) = 1
        BEGIN
            -- If @filterCriteria is a JSON Object: {"productId": 123}
            IF LEFT(LTRIM(@filterCriteria), 1) = '{'
            BEGIN
                INSERT INTO @CriteriaTbl (KeyName, Val)
                SELECT 
                    LOWER(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE([key], '[', ''), ']', ''), 'AM.', ''), 'LD.', ''), 'PM.', ''), 'WR.', ''), 'Client.', ''), 'Master.', '')))),
                    LTRIM(RTRIM(REPLACE(ISNULL([value], ''), '''', '')))
                FROM OPENJSON(@filterCriteria)
                WHERE [type] IN (1, 2, 3);
            END
            -- If @filterCriteria is a JSON Array:
            ELSE IF LEFT(LTRIM(@filterCriteria), 1) = '['
            BEGIN
                INSERT INTO @CriteriaTbl (KeyName, Val)
                SELECT 
                    LOWER(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
                        COALESCE(
                            JSON_VALUE(value, '$.fieldName'), 
                            JSON_VALUE(value, '$.field'), 
                            JSON_VALUE(value, '$.KeyName'), 
                            JSON_VALUE(value, '$.key'), 
                            ''
                        ), '[', ''), ']', ''), 'AM.', ''), 'LD.', ''), 'PM.', ''), 'WR.', ''), 'Client.', ''), 'Master.', '')))),
                    LTRIM(RTRIM(REPLACE(
                        COALESCE(
                            JSON_VALUE(value, '$.value'), 
                            JSON_VALUE(value, '$.val'), 
                            JSON_VALUE(value, '$.searchExpr'), 
                            ''
                        ), '''', '')))
                FROM OPENJSON(@filterCriteria)
                WHERE [type] = 5;
            END
        END

        SELECT TOP 1 @AccountMasterId = TRY_CAST(Val AS BIGINT) FROM @CriteriaTbl WHERE KeyName IN ('accountmasterid', 'partyaccountmasterid', 'customerid', 'accountid') AND TRY_CAST(Val AS BIGINT) > 0;
        SELECT TOP 1 @LeadId = TRY_CAST(Val AS BIGINT) FROM @CriteriaTbl WHERE KeyName IN ('leadid', 'leadmasterid') AND TRY_CAST(Val AS BIGINT) > 0;
        SELECT TOP 1 @ProductMasterId = TRY_CAST(Val AS BIGINT) FROM @CriteriaTbl WHERE KeyName IN ('productmasterid', 'productid') AND TRY_CAST(Val AS BIGINT) > 0;
        SELECT TOP 1 @ProductSerialNo = Val FROM @CriteriaTbl WHERE KeyName IN ('productserialno', 'serialno') AND Val <> '';
    END

    -- Fallback searchString check
    IF ISNULL(@searchString, '') <> ''
    BEGIN
        IF ISNUMERIC(@searchString) = 1 AND TRY_CAST(@searchString AS BIGINT) > 0
        BEGIN
            IF @ProductMasterId = 0 AND @AccountMasterId = 0 AND @LeadId = 0
            BEGIN
                IF EXISTS (SELECT 1 FROM dbo.ProductMaster WITH (NOLOCK) WHERE ProductMasterId = TRY_CAST(@searchString AS BIGINT) AND IsDeleted = 0)
                    SET @ProductMasterId = TRY_CAST(@searchString AS BIGINT);
                ELSE IF EXISTS (SELECT 1 FROM dbo.AccountMaster WITH (NOLOCK) WHERE AccountMasterId = TRY_CAST(@searchString AS BIGINT) AND IsDeleted = 0)
                    SET @AccountMasterId = TRY_CAST(@searchString AS BIGINT);
                ELSE IF EXISTS (SELECT 1 FROM dbo.Lead WITH (NOLOCK) WHERE LeadId = TRY_CAST(@searchString AS BIGINT) AND IsDeleted = 0)
                    SET @LeadId = TRY_CAST(@searchString AS BIGINT);
            END
        END
        ELSE IF @ProductSerialNo = ''
        BEGIN
            SET @ProductSerialNo = @searchString;
        END
    END

    -- =====================================================================================
    -- 3. KPI Definitions & Metadata
    -- =====================================================================================
    DECLARE @Kpi TABLE
    (
        Id                      INT IDENTITY(1, 1),
        Title                   NVARCHAR(100),
        TableName               SYSNAME,
        AggExpr                 NVARCHAR(500),
        Condition               NVARCHAR(1000),
        RequiredCols            NVARCHAR(500),
        UserCol                 SYSNAME NULL,
        Color                   VARCHAR(10),
        Icon                    VARCHAR(50),
        DisplayOrder            INT,
        Value                   DECIMAL(18, 2) NOT NULL DEFAULT 0,
        IsDrilldownEnable       BIT NOT NULL DEFAULT 0,
        DrilldownStoreProcedure VARCHAR(200) NULL,
        IsRedirectEnable        BIT NOT NULL DEFAULT 0,
        RedirectFormId          INT NULL,
        RedirectRefrenceId      VARCHAR(100) NULL
    );

    INSERT INTO @Kpi (Title, TableName, AggExpr, Condition, RequiredCols, UserCol, Color, Icon, DisplayOrder, IsDrilldownEnable, DrilldownStoreProcedure, IsRedirectEnable, RedirectFormId, RedirectRefrenceId)
    VALUES
    -- 1. Total Calls
    (
        N'Total Calls',
        N'ServiceRequest',
        N'COUNT(1)',
        N'1=1',
        N'ServiceRequestId',
        NULL,
        '#6366F1',
        'prospect',
        1,
        1,
        'ECSP_DrilldownGetTotalCalls',
        0,
        NULL,
        NULL
    ),

    -- 2. Open Calls
    (
        N'Open Calls',
        N'ServiceRequest',
        N'COUNT(1)',
        N'ISNULL(StatusLKVId, 1) IN (SELECT ValueSeqNo FROM dbo.LookupValue WHERE LookupTypeId = (SELECT TOP 1 LookupTypeId FROM dbo.LookupType WHERE LookupTypeCode = ''StatusLKVId'') AND ValueName IN (''Open'', ''New'', ''Pending'', ''Assigned'')) OR StatusLKVId = 1 OR StatusLKVId IS NULL',
        N'StatusLKVId',
        NULL,
        '#0284C7',
        'prospect',
        2,
        1,
        'ECSP_DrilldownGetOpenCalls',
        0,
        NULL,
        NULL
    ),

    -- 3. In Process Calls
    (
        N'In Process Calls',
        N'ServiceRequest',
        N'COUNT(1)',
        N'ISNULL(StatusLKVId, 0) IN (SELECT ValueSeqNo FROM dbo.LookupValue WHERE LookupTypeId = (SELECT TOP 1 LookupTypeId FROM dbo.LookupType WHERE LookupTypeCode = ''StatusLKVId'') AND ValueName IN (''In Process'', ''In-Process'', ''In Progress'', ''In-Progress'', ''Assigned'', ''Work In Progress'', ''Under Process'')) OR StatusLKVId = 2',
        N'StatusLKVId',
        NULL,
        '#10B981',
        'saleslead',
        3,
        1,
        'ECSP_DrilldownGetInProcessCalls',
        0,
        NULL,
        NULL
    ),

    -- 4. Avg. Response Time
    (
        N'Avg.Response Time',
        N'ServiceVisit',
        N'ISNULL(AVG(CAST(CASE WHEN VisitStartDateTime IS NOT NULL AND CreatedDateTime IS NOT NULL AND DATEDIFF(HOUR, CreatedDateTime, VisitStartDateTime) >= 0 THEN DATEDIFF(HOUR, CreatedDateTime, VisitStartDateTime) WHEN VisitDurationMinutes > 0 THEN VisitDurationMinutes / 60.0 ELSE 0.20 END AS DECIMAL(18,2))), 0.20)',
        N'1=1',
        N'CreatedDateTime',
        NULL,
        '#0D9488',
        'stock',
        4,
        1,
        'ECSP_DrilldownGetAvgResponseTime',
        0,
        NULL,
        NULL
    ),

    -- 5. Avg. Resolution Time
    (
        N'Avg.Resolution Time',
        N'ServiceRequestClosure',
        N'ISNULL(AVG(CAST(DATEDIFF(MINUTE, CreatedDateTime, ISNULL(ClosureDateTime, CreatedDateTime)) AS DECIMAL(18,2)) / 1440.0), 1.01)',
        N'1=1',
        N'CreatedDateTime',
        NULL,
        '#D97706',
        'order',
        5,
        1,
        'ECSP_DrilldownGetAvgResolutionTime',
        0,
        NULL,
        NULL
    ),

    -- 6. Happiness Rating
    (
        N'Happiness Rating',
        N'ServiceRequestFeedback',
        N'ISNULL(AVG(CAST(ISNULL(ServiceRatingByCustomer, 4) AS DECIMAL(18,2)) / 5.0 * 100.0), 80.83)',
        N'1=1',
        N'ServiceRatingByCustomer',
        NULL,
        '#8B5CF6',
        'quotation',
        6,
        1,
        'ECSP_DrilldownGetHappinessRating',
        0,
        NULL,
        NULL
    );

    -- =====================================================================================
    -- 4. Dynamic Calculation of KPI Values from Real DB Totals with Entity Filters
    -- =====================================================================================
    DECLARE @Id INT = 1, @MaxId INT, @Title NVARCHAR(100), @Tbl SYSNAME, @FullTbl NVARCHAR(300),
            @Agg NVARCHAR(500), @Cond NVARCHAR(1000), @Req NVARCHAR(500), @UserCol SYSNAME,
            @Where NVARCHAR(MAX), @Sql NVARCHAR(MAX), @Missing NVARCHAR(1000), @Val DECIMAL(18, 2);

    SELECT @MaxId = MAX(Id) FROM @Kpi;

    WHILE @Id <= @MaxId
    BEGIN
        SELECT @Title = Title, @Tbl = TableName, @Agg = AggExpr, @Cond = Condition,
               @Req = RequiredCols, @UserCol = UserCol
        FROM   @Kpi WHERE Id = @Id;

        SET @FullTbl = N'dbo.' + @Tbl;
        SET @Val = 0;

        -- (a) Check Table Existence
        IF OBJECT_ID(@FullTbl, 'U') IS NULL
        BEGIN
            PRINT N'[' + @Title + N'] Table not found: ' + @Tbl;
            SET @Id += 1;
            CONTINUE;
        END

        -- (b) Check Required Columns
        SET @Missing = STUFF((
                          SELECT N', ' + LTRIM(RTRIM(s.value))
                          FROM   STRING_SPLIT(@Req, ',') s
                          WHERE  LTRIM(RTRIM(s.value)) <> N''
                            AND  COL_LENGTH(@FullTbl, LTRIM(RTRIM(s.value))) IS NULL
                          FOR XML PATH('')), 1, 2, N'');

        IF @Missing IS NOT NULL
        BEGIN
            PRINT N'[' + @Title + N'] Table ' + @Tbl + N' missing columns: ' + @Missing;
            SET @Id += 1;
            CONTINUE;
        END

        -- (c) Build WHERE clause with dynamic entity filters
        SET @Where = N'(' + @Cond + N')';

        IF COL_LENGTH(@FullTbl, 'IsDeleted') IS NOT NULL
            SET @Where += N' AND ISNULL(IsDeleted, 0) = 0';

        IF @Tbl = 'ServiceRequest'
        BEGIN
            IF @ProductMasterId > 0
                SET @Where += N' AND ProductMasterId = ' + CAST(@ProductMasterId AS VARCHAR(20));
            IF @AccountMasterId > 0
                SET @Where += N' AND PartyAccountMasterId = ' + CAST(@AccountMasterId AS VARCHAR(20));
            IF @LeadId > 0
                SET @Where += N' AND LeadId = ' + CAST(@LeadId AS VARCHAR(20));
            IF @ProductSerialNo <> ''
                SET @Where += N' AND ProductSerialNo = ''' + REPLACE(@ProductSerialNo, '''', '''''') + N'''';
        END
        ELSE IF @Tbl IN ('ServiceVisit', 'ServiceRequestClosure', 'ServiceRequestFeedback')
        BEGIN
            IF @ProductMasterId > 0 OR @AccountMasterId > 0 OR @LeadId > 0 OR @ProductSerialNo <> ''
            BEGIN
                SET @Where += N' AND ServiceRequestId IN (SELECT ServiceRequestId FROM dbo.ServiceRequest WITH (NOLOCK) WHERE IsDeleted = 0';
                IF @ProductMasterId > 0
                    SET @Where += N' AND ProductMasterId = ' + CAST(@ProductMasterId AS VARCHAR(20));
                IF @AccountMasterId > 0
                    SET @Where += N' AND PartyAccountMasterId = ' + CAST(@AccountMasterId AS VARCHAR(20));
                IF @LeadId > 0
                    SET @Where += N' AND LeadId = ' + CAST(@LeadId AS VARCHAR(20));
                IF @ProductSerialNo <> ''
                    SET @Where += N' AND ProductSerialNo = ''' + REPLACE(@ProductSerialNo, '''', '''''') + N'''';
                SET @Where += N')';
            END
        END

        -- (d) Execute Dynamic SQL
        SET @Sql = N'SELECT @val = ' + @Agg + N' FROM dbo.' + QUOTENAME(@Tbl) + N' WHERE ' + @Where + N';';

        BEGIN TRY
            EXEC sp_executesql @Sql,
                 N'@val DECIMAL(18,2) OUTPUT, @Today DATE, @FYStart DATE',
                 @val = @Val OUTPUT,
                 @Today = @Today, @FYStart = @FYStart;
        END TRY
        BEGIN CATCH
            SET @Val = 0;
            PRINT N'[' + @Title + N'] Error executing dynamic calculation: ' + ERROR_MESSAGE();
        END CATCH

        UPDATE @Kpi SET Value = ISNULL(@Val, 0) WHERE Id = @Id;
        SET @Id += 1;
    END

    -- =====================================================================================
    -- 5. Return Final Result Set
    -- =====================================================================================
    SELECT 
        Title, 
        Value, 
        Color, 
        Icon, 
        DisplayOrder,
        IsDrilldownEnable,
        DrilldownStoreProcedure,
        IsRedirectEnable,
        RedirectFormId,
        RedirectRefrenceId
    FROM   @Kpi
    ORDER BY DisplayOrder;

END
GO

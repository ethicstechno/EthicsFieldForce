IF OBJECT_ID('dbo.ECSP_ApplyDateRangeFilter', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ECSP_ApplyDateRangeFilter];
GO

CREATE PROCEDURE [dbo].[ECSP_ApplyDateRangeFilter]
(
    @filterCriteria    VARCHAR(MAX),
    @otherCriteria     VARCHAR(MAX),
    @dateColumnExpr    VARCHAR(200) = NULL,                                            -- e.g. 'LD.DocumentDate', 'SO.OrderDate', 'SR.DocumentDate'
    @fromDateFields    VARCHAR(500) = 'fromdate,startdate,leaddate,documentdate',      -- CSV, lowercase -- filterCriteria field names ganvava fromDate tarike
    @toDateFields      VARCHAR(500) = 'todate,enddate',                                -- CSV, lowercase -- filterCriteria field names ganvava toDate tarike
    @filterCriteriaOut VARCHAR(MAX) OUTPUT,
    @otherCriteriaOut  VARCHAR(MAX) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;

    SET @filterCriteriaOut = @filterCriteria;
    SET @otherCriteriaOut  = @otherCriteria;

    -- Quick exit if empty or null filterCriteria
    IF ISNULL(@filterCriteria, '') = '' OR @filterCriteria = '[]'
    BEGIN
        RETURN;
    END

    -- Prepare CSV search strings with boundary commas for zero-TempDB matching
    DECLARE @fromFieldsCSV VARCHAR(510) = ',' + LOWER(ISNULL(@fromDateFields, '')) + ',';
    DECLARE @toFieldsCSV   VARCHAR(510) = ',' + LOWER(ISNULL(@toDateFields, ''))   + ',';

    DECLARE @effFromDate VARCHAR(50)  = NULL;
    DECLARE @effToDate   VARCHAR(50)  = NULL;
    DECLARE @fromDateCol VARCHAR(200) = NULL;
    DECLARE @toDateCol   VARCHAR(200) = NULL;
    DECLARE @cleanFilterCriteria VARCHAR(MAX) = NULL;

    -- Single-pass OPENJSON for maximum performance (0 TempDB overhead, 1x JSON parse)
    SELECT 
        @effFromDate = MAX(CASE WHEN CHARINDEX(',' + LOWER(J.[field]) + ',', @fromFieldsCSV) > 0 THEN J.[value] END),
        @fromDateCol = MAX(CASE WHEN CHARINDEX(',' + LOWER(J.[field]) + ',', @fromFieldsCSV) > 0 THEN NULLIF(LTRIM(RTRIM(J.[dateField])), '') END),
        @effToDate   = MAX(CASE WHEN CHARINDEX(',' + LOWER(J.[field]) + ',', @toFieldsCSV)   > 0 THEN J.[value] END),
        @toDateCol   = MAX(CASE WHEN CHARINDEX(',' + LOWER(J.[field]) + ',', @toFieldsCSV)   > 0 THEN NULLIF(LTRIM(RTRIM(J.[dateField])), '') END),
        @cleanFilterCriteria = STRING_AGG(
            CASE 
                WHEN CHARINDEX(',' + LOWER(J.[field]) + ',', @fromFieldsCSV) = 0 
                 AND CHARINDEX(',' + LOWER(J.[field]) + ',', @toFieldsCSV) = 0 
                THEN '{"field":"' + J.[field] + '","op":"' + J.[op] + '","value":"' + REPLACE(J.[value], '"', '\"') + '"' +
                     CASE WHEN J.[dateField] IS NOT NULL AND J.[dateField] <> '' THEN ',"dateField":"' + REPLACE(J.[dateField], '"', '\"') + '"' ELSE '' END +
                     '}'
            END, ','
        )
    FROM OPENJSON(@filterCriteria)
    WITH (
        [field]     VARCHAR(100) '$.field',
        [op]        VARCHAR(50)  '$.op',
        [value]     VARCHAR(MAX) '$.value',
        [dateField] VARCHAR(200) '$.dateField'
    ) J;

    -- Set cleaned filter criteria
    SET @filterCriteriaOut = CASE WHEN ISNULL(@cleanFilterCriteria, '') <> '' THEN '[' + @cleanFilterCriteria + ']' ELSE '[]' END;

    -- Quick exit if no date parameters found
    IF (@effFromDate IS NULL OR @effFromDate = '' OR @effFromDate = 'null')
   AND (@effToDate IS NULL OR @effToDate = '' OR @effToDate = 'null')
    BEGIN
        RETURN;
    END

    -- Helper: resolve alias prefix from @dateColumnExpr if provided (e.g., 'LD.' from 'LD.DocumentDate')
    DECLARE @defaultAliasPrefix VARCHAR(50) = '';
    IF ISNULL(@dateColumnExpr, '') <> '' AND CHARINDEX('.', @dateColumnExpr) > 0
    BEGIN
        SET @defaultAliasPrefix = LEFT(@dateColumnExpr, CHARINDEX('.', @dateColumnExpr));
    END

    -- Resolve effective column for From Date
    DECLARE @targetFromCol VARCHAR(200) = NULL;
    IF @fromDateCol IS NOT NULL AND @fromDateCol <> ''
    BEGIN
        IF CHARINDEX('.', @fromDateCol) > 0
            SET @targetFromCol = @fromDateCol;
        ELSE
            SET @targetFromCol = @defaultAliasPrefix + @fromDateCol;
    END
    ELSE
    BEGIN
        SET @targetFromCol = @dateColumnExpr;
    END

    -- Resolve effective column for To Date
    DECLARE @targetToCol VARCHAR(200) = NULL;
    IF @toDateCol IS NOT NULL AND @toDateCol <> ''
    BEGIN
        IF CHARINDEX('.', @toDateCol) > 0
            SET @targetToCol = @toDateCol;
        ELSE
            SET @targetToCol = @defaultAliasPrefix + @toDateCol;
    END
    ELSE
    BEGIN
        SET @targetToCol = @dateColumnExpr;
    END

    -- 3. Apply From Date condition to otherCriteria
    IF @effFromDate IS NOT NULL AND @effFromDate <> '' AND @effFromDate <> 'null' AND ISNULL(@targetFromCol, '') <> ''
    BEGIN
        IF LEN(@effFromDate) = 10 AND CHARINDEX('-', @effFromDate) > 0
        BEGIN
            -- SARGable condition for YYYY-MM-DD
            SET @otherCriteriaOut = CASE WHEN ISNULL(@otherCriteriaOut, '') <> '' THEN @otherCriteriaOut + ' AND ' ELSE '' END
                + @targetFromCol + ' >= ''' + REPLACE(@effFromDate, '''', '''''') + ' 00:00:00''';
        END
        ELSE
        BEGIN
            SET @otherCriteriaOut = CASE WHEN ISNULL(@otherCriteriaOut, '') <> '' THEN @otherCriteriaOut + ' AND ' ELSE '' END
                + 'CAST(' + @targetFromCol + ' AS DATE) >= ''' + REPLACE(@effFromDate, '''', '''''') + '''';
        END
    END

    -- 4. Apply To Date condition to otherCriteria
    IF @effToDate IS NOT NULL AND @effToDate <> '' AND @effToDate <> 'null' AND ISNULL(@targetToCol, '') <> ''
    BEGIN
        IF LEN(@effToDate) = 10 AND CHARINDEX('-', @effToDate) > 0
        BEGIN
            -- SARGable condition for YYYY-MM-DD (< next day 00:00:00)
            SET @otherCriteriaOut = CASE WHEN ISNULL(@otherCriteriaOut, '') <> '' THEN @otherCriteriaOut + ' AND ' ELSE '' END
                + @targetToCol + ' < DATEADD(DAY, 1, ''' + REPLACE(@effToDate, '''', '''''') + ''')';
        END
        ELSE
        BEGIN
            SET @otherCriteriaOut = CASE WHEN ISNULL(@otherCriteriaOut, '') <> '' THEN @otherCriteriaOut + ' AND ' ELSE '' END
                + 'CAST(' + @targetToCol + ' AS DATE) <= ''' + REPLACE(@effToDate, '''', '''''') + '''';
        END
    END

    SET NOCOUNT OFF;
END
GO

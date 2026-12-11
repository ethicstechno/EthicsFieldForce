IF OBJECT_ID('dbo.ECSP_BuildListQueryParts', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ECSP_BuildListQueryParts];
GO

CREATE PROCEDURE [dbo].[ECSP_BuildListQueryParts]  
(  
    @formId                  INT,  
    @userMasterId            INT,  
    @pageName                VARCHAR(100),  
    @headerTableAlias        NVARCHAR(20)  = 'CTM',  
    @udfTableAlias           NVARCHAR(20)  = 'CMU',  
    @columnAliasOverrideJson NVARCHAR(MAX) = NULL,  
    @searchString            VARCHAR(MAX)  = '',  
    @pageIndex               INT           = 1,  
    @pageSize                INT           = 10,  
    @sortBy                  VARCHAR(50)   = '',  
    @sortDirection           VARCHAR(10)   = 'ASC',  
    @filterCriteria          VARCHAR(MAX)  = '',  
    @defaultSortCol          NVARCHAR(200) = 'CTM.DisplayOrder',  
  
	@orTogetherFields        NVARCHAR(500) = NULL,

    @udfFieldList            NVARCHAR(MAX) OUTPUT,  
    @searchCondition         NVARCHAR(MAX) OUTPUT,  
    @filterWhere             NVARCHAR(MAX) OUTPUT,  
    @orderBy                 NVARCHAR(MAX) OUTPUT,  
    @paging                  NVARCHAR(MAX) OUTPUT,  
    @filterWhitelist         NVARCHAR(MAX) OUTPUT,  
    @sortWhitelist           NVARCHAR(MAX) OUTPUT  
)  
AS  
BEGIN  
    SET NOCOUNT ON;  
  
    SET @searchString = LTRIM(RTRIM(ISNULL(@searchString, '')));
    
    SELECT  
        @udfFieldList    = '',  
        @searchCondition = '',  
        @filterWhere     = '',  
        @orderBy         = '',  
        @paging          = '',  
        @filterWhitelist = '',  
        @sortWhitelist   = '';  
  
    DECLARE @ControlMap TABLE  
    (  
        FieldName              NVARCHAR(100),  
        ColumnExpr             NVARCHAR(300),  
        SearchExpr             NVARCHAR(MAX),  -- search + sort + filter  
		FilterExpr             NVARCHAR(300),   --   NEW
        IsFilterable           BIT,  
        IsSortable             BIT,  
        IsSearchable           BIT,  
        IsVisible              BIT,  
        IsUserDefinedField     BIT,  
        ControlName            NVARCHAR(100),  
        ControlType            NVARCHAR(50),  
        DataType               NVARCHAR(50),  
        MaxLength              INT,  
        IsEditable             BIT,  
        DisplayOrder           INT,  
        ColumnWidth            INT,  
        ControlSettingMasterId INT  
    );  
  
    INSERT INTO @ControlMap  
    SELECT
        LOWER(CSM.FieldName) AS FieldName,

        -- ColumnExpr
        CAST(
            CASE
                WHEN ISNULL(CSM.IsUserDefinedField, 0) = 1
                    THEN @udfTableAlias + '.' + QUOTENAME(CSM.FieldName)

                WHEN @columnAliasOverrideJson IS NOT NULL
                  AND EXISTS (
                        SELECT 1
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (fieldName NVARCHAR(100) '$.fieldName')
                        WHERE LOWER(fieldName) = LOWER(CSM.ControlName) OR LOWER(fieldName) = LOWER(CSM.FieldName)
                    )
                    THEN (
                        SELECT TOP 1 
                            CASE 
                                WHEN columnExpr IS NOT NULL THEN columnExpr
                                ELSE tableAlias + '.' + QUOTENAME(CSM.FieldName)
                            END
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (
                            fieldName  NVARCHAR(100) '$.fieldName',
                            tableAlias NVARCHAR(20)  '$.tableAlias',
                            columnExpr NVARCHAR(300) '$.columnExpr'
                        )
                        WHERE LOWER(fieldName) = LOWER(CSM.ControlName) OR LOWER(fieldName) = LOWER(CSM.FieldName)
                    )

                ELSE @headerTableAlias + '.' + QUOTENAME(CSM.FieldName)
            END
        AS NVARCHAR(300)) AS ColumnExpr,

        -- SearchExpr
        CAST(
            CASE
                -- 1. Explicit searchExpr in JSON
                WHEN @columnAliasOverrideJson IS NOT NULL
                  AND EXISTS (
                        SELECT 1
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (
                            fieldName  NVARCHAR(100) '$.fieldName',
                            searchExpr NVARCHAR(MAX) '$.searchExpr'
                        )
                        WHERE LOWER(fieldName) = LOWER(CSM.ControlName) OR LOWER(fieldName) = LOWER(CSM.FieldName)
                          AND searchExpr IS NOT NULL
                    )
                    THEN (
                        SELECT TOP 1 searchExpr
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (
                            fieldName  NVARCHAR(100) '$.fieldName',
                            searchExpr NVARCHAR(MAX) '$.searchExpr'
                        )
                        WHERE LOWER(fieldName) = LOWER(CSM.ControlName) OR LOWER(fieldName) = LOWER(CSM.FieldName)
                    )

                -- 2. UDF
                WHEN ISNULL(CSM.IsUserDefinedField, 0) = 1
                    THEN @udfTableAlias + '.' + QUOTENAME(CSM.FieldName)

                -- 3. JSON tableAlias override (no searchExpr)
                WHEN @columnAliasOverrideJson IS NOT NULL
                  AND EXISTS (
                        SELECT 1
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (fieldName NVARCHAR(100) '$.fieldName')
                        WHERE LOWER(fieldName) = LOWER(CSM.ControlName) OR LOWER(fieldName) = LOWER(CSM.FieldName)
                    )
                    THEN (
                        SELECT TOP 1 tableAlias + '.' + QUOTENAME(CSM.FieldName)
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (
                            fieldName  NVARCHAR(100) '$.fieldName',
                            tableAlias NVARCHAR(20)  '$.tableAlias'
                        )
                        WHERE LOWER(fieldName) = LOWER(CSM.ControlName) OR LOWER(fieldName) = LOWER(CSM.FieldName)
                    )

                -- 4. Default
                ELSE @headerTableAlias + '.' + QUOTENAME(CSM.FieldName)
            END
        AS NVARCHAR(MAX)) AS SearchExpr,

        -- FilterExpr
        CAST(
			CASE
				WHEN ISNULL(CSM.IsUserDefinedField, 0) = 1
					THEN @udfTableAlias + '.' + QUOTENAME(CSM.FieldName)

				ELSE @headerTableAlias + '.' + QUOTENAME(CSM.FieldName)
			END
		AS NVARCHAR(300)) AS FilterExpr,

        CAST(COALESCE(CSC.IsFilterable, CSM.IsFilterable)                   AS BIT) AS IsFilterable,
        CAST(COALESCE(CSC.IsSortable,   CSM.IsSortable)                     AS BIT) AS IsSortable,
        CAST(COALESCE(CSC.IsSearchable, CSM.IsSearchable)                   AS BIT) AS IsSearchable,
        CAST(COALESCE(CSU.IsVisible, CSC.IsVisible, CSM.IsVisible)           AS BIT) AS IsVisible,
        CAST(ISNULL(CSM.IsUserDefinedField, 0)                               AS BIT) AS IsUserDefinedField,
        CSM.ControlName,
        CSM.ControlType,
        CSM.DataType,
        CSM.MaxLength,
        CAST(COALESCE(CSC.IsEditable, CSM.IsEditable)                        AS BIT) AS IsEditable,
        CAST(COALESCE(CSU.DisplayOrder, CSC.DisplayOrder, CSM.DisplayOrder)  AS INT) AS DisplayOrder,
        CAST(COALESCE(CSU.ColumnWidth,  CSC.ColumnWidth,  CSM.ColumnWidth)   AS INT) AS ColumnWidth,
        CSM.ControlSettingMasterId

    FROM ControlSettingMaster CSM

    LEFT JOIN ControlSettingClient CSC
        ON  CSC.ControlSettingMasterId = CSM.ControlSettingMasterId
        AND CSC.IsDeleted = 0

    LEFT JOIN ControlSettingUser CSU
        ON  CSU.ControlSettingMasterId = CSM.ControlSettingMasterId
        AND CSU.UserMasterId = @userMasterId
        AND CSU.IsDeleted    = 0
        AND CSU.IsActive     = 1

    WHERE
        CSM.FormId    = @formId
        AND (@pageName = '' OR CSM.PageName = @pageName)
        AND CSM.IsDeleted = 0
        AND CSM.IsActive  = 1;

	INSERT INTO @ControlMap  
    SELECT
        LOWER(CSC.FieldName) AS FieldName,

        -- ColumnExpr
        CAST(
            CASE
                WHEN ISNULL(CSC.IsUserDefinedField, 0) = 1
                    THEN @udfTableAlias + '.' + QUOTENAME(CSC.FieldName)

                WHEN @columnAliasOverrideJson IS NOT NULL
                  AND EXISTS (
                        SELECT 1
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (fieldName NVARCHAR(100) '$.fieldName')
                        WHERE LOWER(fieldName) = LOWER(CSC.ControlName) OR LOWER(fieldName) = LOWER(CSC.FieldName)
                    )
                    THEN (
                        SELECT TOP 1 
                            CASE 
                                WHEN columnExpr IS NOT NULL THEN columnExpr
                                ELSE tableAlias + '.' + QUOTENAME(CSC.FieldName)
                            END
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (
                            fieldName  NVARCHAR(100) '$.fieldName',
                            tableAlias NVARCHAR(20)  '$.tableAlias',
                            columnExpr NVARCHAR(300) '$.columnExpr'
                        )
                        WHERE LOWER(fieldName) = LOWER(CSC.ControlName) OR LOWER(fieldName) = LOWER(CSC.FieldName)
                    )

                ELSE @headerTableAlias + '.' + QUOTENAME(CSC.FieldName)
            END
        AS NVARCHAR(300)) AS ColumnExpr,

        -- SearchExpr
        CAST(
            CASE
                -- 1. Explicit searchExpr in JSON
                WHEN @columnAliasOverrideJson IS NOT NULL
                  AND EXISTS (
                        SELECT 1
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (
                            fieldName  NVARCHAR(100) '$.fieldName',
                            searchExpr NVARCHAR(MAX) '$.searchExpr'
                        )
                        WHERE LOWER(fieldName) = LOWER(CSC.ControlName) OR LOWER(fieldName) = LOWER(CSC.FieldName) AND searchExpr IS NOT NULL
                    )
                    THEN (
                        SELECT TOP 1 searchExpr
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (
                            fieldName  NVARCHAR(100) '$.fieldName',
                            searchExpr NVARCHAR(MAX) '$.searchExpr'
                        )
                        WHERE LOWER(fieldName) = LOWER(CSC.ControlName) OR LOWER(fieldName) = LOWER(CSC.FieldName)
                    )

                -- 2. UDF
                WHEN ISNULL(CSC.IsUserDefinedField, 0) = 1
                    THEN @udfTableAlias + '.' + QUOTENAME(CSC.FieldName)

                -- 3. JSON tableAlias override (no searchExpr)
                WHEN @columnAliasOverrideJson IS NOT NULL
                  AND EXISTS (
                        SELECT 1
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (fieldName NVARCHAR(100) '$.fieldName')
                        WHERE LOWER(fieldName) = LOWER(CSC.ControlName) OR LOWER(fieldName) = LOWER(CSC.FieldName)
                    )
                    THEN (
                        SELECT TOP 1 tableAlias + '.' + QUOTENAME(CSC.FieldName)
                        FROM OPENJSON(@columnAliasOverrideJson)
                        WITH (
                            fieldName  NVARCHAR(100) '$.fieldName',
                            tableAlias NVARCHAR(20)  '$.tableAlias'
                        )
                        WHERE LOWER(fieldName) = LOWER(CSC.ControlName) OR LOWER(fieldName) = LOWER(CSC.FieldName)
                    )

                -- 4. Default
                ELSE @headerTableAlias + '.' + QUOTENAME(CSC.FieldName)
            END
        AS NVARCHAR(MAX)) AS SearchExpr,

        -- FilterExpr
        CAST(
			CASE
				WHEN ISNULL(CSC.IsUserDefinedField, 0) = 1
					THEN @udfTableAlias + '.' + QUOTENAME(CSC.FieldName)

				ELSE @headerTableAlias + '.' + QUOTENAME(CSC.FieldName)
			END
		AS NVARCHAR(300)) AS FilterExpr,

        CSC.IsFilterable AS IsFilterable,
        CSC.IsSortable AS IsSortable,
        CSC.IsSearchable AS IsSearchable,
        CSC.IsVisible AS IsVisible,
        CAST(ISNULL(CSC.IsUserDefinedField, 0)                               AS BIT) AS IsUserDefinedField,
        CSC.ControlName,
        CSC.ControlType,
        CSC.DataType,
        CSC.MaxLength,
        CSC.IsEditable AS IsEditable,
        CSC.DisplayOrder AS DisplayOrder,
        CSC.ColumnWidth AS ColumnWidth,
        CSC.ControlSettingMasterId
    FROM ControlSettingClient CSC
    WHERE
        CSC.FormId    = @formId
        AND (@pageName = '' OR CSC.PageName = @pageName)
		AND ISNULL(CSC.IsUserDefinedField, 0) = 1
        AND CSC.IsDeleted = 0
        AND CSC.IsActive  = 1;
  
    -- UDF field list
    SELECT @udfFieldList = STRING_AGG(  
        @udfTableAlias + '.' + QUOTENAME(SUBSTRING(FieldName, 1, 100)), ', '  
    )  
    FROM @ControlMap  
    WHERE IsUserDefinedField = 1  
      AND IsVisible          = 1;  

    IF ISNULL(@udfFieldList, '') <> ''  
        SET @udfFieldList = ', ' + @udfFieldList;  
  
    -- Whitelists
    SELECT @filterWhitelist = STRING_AGG(FilterExpr, '|')  
    FROM @ControlMap WHERE IsFilterable = 1;  
  
    SELECT @sortWhitelist = STRING_AGG(SearchExpr, '|')  
    FROM @ControlMap WHERE IsSortable = 1;  
  
    -- Search
    IF ISNULL(@searchString, '') <> ''  
    BEGIN  
        DECLARE @srchBuild NVARCHAR(MAX);  
  
        SELECT @srchBuild =  
            STRING_AGG(  
                N'TRY_CAST(' + SearchExpr + N' AS NVARCHAR(MAX)) LIKE ''%'' + @searchString + ''%''',  
                N' OR '  
            )  
        FROM @ControlMap  
        WHERE IsSearchable = 1;  
  
        IF ISNULL(@srchBuild, '') <> ''  
            SET @searchCondition = N' AND (' + @srchBuild + N')';  
    END  
  
	-- Filter
    DECLARE @mappedFilter  NVARCHAR(MAX) = @filterCriteria;
    DECLARE @orRawWhere    NVARCHAR(MAX) = NULL;

    IF ISNULL(@filterCriteria, '') <> ''  
    BEGIN  
	
		IF @mappedFilter LIKE '%Account_%'
            SET @mappedFilter = REPLACE(@mappedFilter, 'Account_', '');
            
        IF @mappedFilter LIKE '%Lead_%'
            SET @mappedFilter = REPLACE(@mappedFilter, 'Lead_', '');

        -- OR-together fields
        IF ISNULL(@orTogetherFields, '') <> ''
        BEGIN
            DECLARE @OrFieldList TABLE (fld NVARCHAR(200));
            INSERT INTO @OrFieldList (fld)
            SELECT LTRIM(RTRIM(value)) FROM STRING_SPLIT(@orTogetherFields, ',');

            DECLARE @SrcAll TABLE (rn INT, field VARCHAR(200), op VARCHAR(50), val VARCHAR(MAX));
            INSERT INTO @SrcAll (rn, field, op, val)
            SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)), [field], [op], [value]
            FROM OPENJSON(@mappedFilter)
            WITH ([field] VARCHAR(200) '$.field',
                  [op]    VARCHAR(50)  '$.op',
                  [value] VARCHAR(MAX) '$.value');

            DECLARE @orParts TABLE (expr NVARCHAR(MAX));
            INSERT INTO @orParts (expr)
            SELECT CM.FilterExpr + ' IN (' + s.val + ')'
            FROM @SrcAll s
            INNER JOIN @OrFieldList f ON LOWER(f.fld) = LOWER(s.field)
            INNER JOIN @ControlMap CM ON LOWER(CM.FieldName) = LOWER(s.field) OR LOWER(ISNULL(CM.ControlName,'')) = LOWER(s.field)
            WHERE s.op = 'in';

            INSERT INTO @orParts (expr)
            SELECT @headerTableAlias + '.' + QUOTENAME(s.field) + ' IN (' + s.val + ')'
            FROM @SrcAll s
            INNER JOIN @OrFieldList f ON LOWER(f.fld) = LOWER(s.field)
            WHERE s.op = 'in'
              AND NOT EXISTS (
                    SELECT 1 FROM @ControlMap CM
                    WHERE LOWER(CM.FieldName) = LOWER(s.field) OR LOWER(ISNULL(CM.ControlName,'')) = LOWER(s.field)
              );

            SELECT @orRawWhere = STRING_AGG(expr, ' OR ') FROM @orParts;
            IF @orRawWhere IS NOT NULL
                SET @orRawWhere = '(' + @orRawWhere + ')';

            SELECT @mappedFilter = '[' + ISNULL(STRING_AGG(
                '{"field":"' + field + '","op":"' + op + '","value":"' + val + '"}', ','
            ), '') + ']'
            FROM @SrcAll s
            WHERE NOT EXISTS (SELECT 1 FROM @OrFieldList f WHERE LOWER(f.fld) = LOWER(s.field));
        END

        SELECT @mappedFilter = REPLACE(
            @mappedFilter COLLATE SQL_Latin1_General_CP1_CI_AS,
            '"field":"' + ControlName + '"' COLLATE SQL_Latin1_General_CP1_CI_AS,
            '"field":"' + FilterExpr + '"'
        )
        FROM @ControlMap
        WHERE ControlName IS NOT NULL;

        SELECT @mappedFilter = REPLACE(  
            @mappedFilter COLLATE SQL_Latin1_General_CP1_CI_AS,  
            '"field":"' + FieldName + '"' COLLATE SQL_Latin1_General_CP1_CI_AS,  
            '"field":"' + FilterExpr + '"'  
        )  
        FROM @ControlMap;  
    END  
  
    SET @filterWhere = N'';
    IF ISNULL(@mappedFilter, '') <> ''
    BEGIN
        SELECT
            @filterWhere = @filterWhere + 
            CASE 
                WHEN CHARINDEX('|' + JSON_VALUE([value], '$.field') + '|', '|' + @filterWhitelist + '|') = 0
                    THEN N''
                WHEN ISNULL(JSON_VALUE([value], '$.value'), '') = ''
                    THEN N''
                WHEN LOWER(JSON_VALUE([value], '$.op')) IN ('gt','gte','lt','lte') 
                     AND TRY_CAST(JSON_VALUE([value], '$.value') AS DECIMAL(18,4)) IS NULL
                    THEN N''
                ELSE
                    CASE LOWER(JSON_VALUE([value], '$.op'))
                        WHEN 'eq'
                            THEN N' AND ' + JSON_VALUE([value], '$.field') + N' = '''  + REPLACE(JSON_VALUE([value], '$.value'), '''', '''''') + N''''
                        WHEN 'neq'
                            THEN N' AND ' + JSON_VALUE([value], '$.field') + N' <> ''' + REPLACE(JSON_VALUE([value], '$.value'), '''', '''''') + N''''
                        WHEN 'gt'
                            THEN N' AND TRY_CAST(' + JSON_VALUE([value], '$.field') + N' AS DECIMAL(18,4)) > '  + CAST(TRY_CAST(JSON_VALUE([value], '$.value') AS DECIMAL(18,4)) AS NVARCHAR(50))
                        WHEN 'gte'
                            THEN N' AND TRY_CAST(' + JSON_VALUE([value], '$.field') + N' AS DECIMAL(18,4)) >= ' + CAST(TRY_CAST(JSON_VALUE([value], '$.value') AS DECIMAL(18,4)) AS NVARCHAR(50))
                        WHEN 'lt'
                            THEN N' AND TRY_CAST(' + JSON_VALUE([value], '$.field') + N' AS DECIMAL(18,4)) < '  + CAST(TRY_CAST(JSON_VALUE([value], '$.value') AS DECIMAL(18,4)) AS NVARCHAR(50))
                        WHEN 'lte'
                            THEN N' AND TRY_CAST(' + JSON_VALUE([value], '$.field') + N' AS DECIMAL(18,4)) <= ' + CAST(TRY_CAST(JSON_VALUE([value], '$.value') AS DECIMAL(18,4)) AS NVARCHAR(50))
                        WHEN 'like'
                            THEN N' AND ' + JSON_VALUE([value], '$.field') + N' LIKE ''%'' + ''' + REPLACE(JSON_VALUE([value], '$.value'), '''', '''''') + N''' + ''%'''
                        --WHEN 'in'
                        --    THEN N' AND ' + JSON_VALUE([value], '$.field') + N' IN (' +
                        --         CASE 
                        --             WHEN TRY_CAST(REPLACE(JSON_VALUE([value], '$.value'), ',', '') AS BIGINT) IS NOT NULL
                        --                 THEN REPLACE(JSON_VALUE([value], '$.value'), ',', ',')
                        --             ELSE '''' + REPLACE(REPLACE(JSON_VALUE([value], '$.value'), '''', ''''''), ',', ''',''') + ''''
                        --         END
                        --         + N')'
						WHEN 'in'
							THEN N' AND ' + JSON_VALUE([value], '$.field') + N' IN (' +
								 N'''' + REPLACE(REPLACE(JSON_VALUE([value], '$.value'), '''', '''''' ), ',', ''',''') + N'''' +
								 N')'
						WHEN 'notin'
							THEN N' AND ' + JSON_VALUE([value], '$.field') + N' NOT IN (' +
								 N'''' + REPLACE(REPLACE(JSON_VALUE([value], '$.value'), '''', '''''' ), ',', ''',''') + N'''' +
								 N')'
                        WHEN 'between'
                            THEN N' AND ' + JSON_VALUE([value], '$.field') + N' BETWEEN '''
                                        + REPLACE(LEFT(JSON_VALUE([value], '$.value'), CHARINDEX(',', JSON_VALUE([value], '$.value')) - 1), '''', '''''')
                                        + N''' AND '''
                                        + REPLACE(SUBSTRING(JSON_VALUE([value], '$.value'), CHARINDEX(',', JSON_VALUE([value], '$.value')) + 1, LEN(JSON_VALUE([value], '$.value'))), '''', '''''')
                                        + N''''
                        WHEN 'isnull'
                            THEN N' AND ' + JSON_VALUE([value], '$.field') + N' IS NULL'
                        WHEN 'isnotnull'
                            THEN N' AND ' + JSON_VALUE([value], '$.field') + N' IS NOT NULL'
                        ELSE N''
                    END
            END
        FROM OPENJSON(@mappedFilter);
    END

    IF @orRawWhere IS NOT NULL
        SET @filterWhere = @filterWhere + N' AND ' + @orRawWhere;
  
    -- Sort
    DECLARE @mappedSortBy NVARCHAR(MAX) = NULL;  
    DECLARE @sortByNorm NVARCHAR(200) = LOWER(LTRIM(RTRIM(ISNULL(@sortBy, ''))));

    SELECT TOP 1 @mappedSortBy = SearchExpr  
    FROM @ControlMap  
    WHERE IsSortable = 1
      AND (FieldName = @sortByNorm
           OR LOWER(ISNULL(ControlName, '')) = @sortByNorm);  
  
    DECLARE @sortColActual NVARCHAR(MAX);
	DECLARE @sortDirActual NVARCHAR(10) =
		CASE 
			WHEN UPPER(@sortDirection) = 'DESC' THEN 'DESC'
			ELSE 'ASC'
		END;

	IF ISNULL(@mappedSortBy, '') <> ''
	   AND CHARINDEX('|' + @mappedSortBy + '|', '|' + @sortWhitelist + '|') > 0
	BEGIN
		  SET @sortColActual = @mappedSortBy + N' ' + @sortDirActual;
	END
	ELSE
	BEGIN
		  SET @sortColActual = @defaultSortCol + N' DESC';
	END;
	SET @orderBy = N' ORDER BY ' + @sortColActual 
    -- Paging
    IF ISNULL(@pageSize, 0) > 0  
    BEGIN
        DECLARE @offset INT = (@pageIndex - 1) * @pageSize;
        SET @paging = N' OFFSET '      + CAST(@offset   AS NVARCHAR(20)) + N' ROWS'
                    + N' FETCH NEXT ' + CAST(@pageSize AS NVARCHAR(20)) + N' ROWS ONLY';
    END
    ELSE
    BEGIN
        SET @paging = N'';
    END
  
END
GO

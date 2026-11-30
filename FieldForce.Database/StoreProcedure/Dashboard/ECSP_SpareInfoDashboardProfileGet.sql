SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_SpareInfoDashboardProfileGet')
BEGIN
    DROP PROCEDURE ECSP_SpareInfoDashboardProfileGet
END
GO

CREATE PROCEDURE [dbo].[ECSP_SpareInfoDashboardProfileGet]
    @searchString     VARCHAR(MAX) = '',
    @pageIndex        INT = 1,
    @pageSize         INT = 10,
    @formId           INT = NULL,
    @userMasterId     INT = NULL,
    @userRoleId       INT = NULL,
    @sortBy           VARCHAR(50) = '',
    @sortDirection    VARCHAR(10) = 'ASC',
    @filterCriteria   VARCHAR(MAX) = '',
    @otherCriteria    VARCHAR(MAX) = '',
    @componentTitle   VARCHAR(200) = '',
    @groupBy          VARCHAR(200) = '',
    @drilldownCritarea VARCHAR(MAX) = ''
AS
BEGIN
    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    -- Declare internal variables for spare/product lookup
    DECLARE @ProductId          BIGINT = 0,
            @ProductMasterId    BIGINT = 0,
            @ProductSerialNo    VARCHAR(100) = '',
            @ProductName        VARCHAR(250) = '',
            @PartNo             VARCHAR(100) = '',
            @CriteriaCombined   VARCHAR(MAX) = '';

    -- =========================================================================
    -- 1. CRITERIA PARSING
    -- =========================================================================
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
        DECLARE @tbl TABLE (KeyName VARCHAR(100), Val VARCHAR(MAX));

        -- Comma-separated key=value pairs
        INSERT INTO @tbl (KeyName, Val)
        SELECT 
            LOWER(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LEFT(value, CHARINDEX('=', value) - 1), '[', ''), ']', ''), 'AM.', ''), 'PM.', ''), 'WR.', '')))),
            LTRIM(RTRIM(REPLACE(RIGHT(value, LEN(value) - CHARINDEX('=', value)), '''', '')))
        FROM STRING_SPLIT(@CriteriaCombined, ',')
        WHERE CHARINDEX('=', value) > 0;

        -- 2. If @filterCriteria contains JSON, extract safely
        IF ISJSON(@filterCriteria) = 1
        BEGIN
            -- 2A. If @filterCriteria is a JSON Object: {"productId": 123}
            IF LEFT(LTRIM(@filterCriteria), 1) = '{'
            BEGIN
                INSERT INTO @tbl (KeyName, Val)
                SELECT 
                    LOWER(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE([key], '[', ''), ']', ''), 'AM.', ''), 'LD.', ''), 'PM.', ''), 'WR.', ''), 'Client.', ''), 'Master.', '')))),
                    LTRIM(RTRIM(REPLACE(ISNULL([value], ''), '''', '')))
                FROM OPENJSON(@filterCriteria)
                WHERE [type] IN (1, 2, 3); -- only scalar values (string, number, boolean)
            END
            -- 2B. If @filterCriteria is a JSON Array:
            ELSE IF LEFT(LTRIM(@filterCriteria), 1) = '['
            BEGIN
                -- 2B.1 Array of objects: [{"fieldName": "productId", "value": 123}]
                INSERT INTO @tbl (KeyName, Val)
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
                WHERE [type] = 5; -- ONLY when element is an OBJECT!

                -- 2B.2 Nested DevExtreme array: [["ProductId", "=", 123]]
                INSERT INTO @tbl (KeyName, Val)
                SELECT 
                    LOWER(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
                        ISNULL(JSON_VALUE(value, '$[0]'), ''), '[', ''), ']', ''), 'AM.', ''), 'LD.', ''), 'PM.', ''), 'WR.', ''), 'Client.', ''), 'Master.', '')))),
                    LTRIM(RTRIM(REPLACE(ISNULL(JSON_VALUE(value, '$[2]'), ''), '''', '')))
                FROM OPENJSON(@filterCriteria)
                WHERE [type] = 4 -- ONLY when element is an array!
                  AND JSON_VALUE(value, '$[0]') IS NOT NULL
                  AND JSON_VALUE(value, '$[2]') IS NOT NULL;

                -- 2B.3 Single DevExtreme array: ["ProductId", "=", 123]
                IF JSON_VALUE(@filterCriteria, '$[0]') IS NOT NULL 
                   AND JSON_VALUE(@filterCriteria, '$[2]') IS NOT NULL
                   AND JSON_VALUE(@filterCriteria, '$[1]') IN ('=', '<>', 'contains', 'startswith', 'endswith')
                BEGIN
                    INSERT INTO @tbl (KeyName, Val)
                    VALUES (
                        LOWER(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
                            ISNULL(JSON_VALUE(@filterCriteria, '$[0]'), ''), '[', ''), ']', ''), 'AM.', ''), 'LD.', ''), 'PM.', ''), 'WR.', ''), 'Client.', ''), 'Master.', '')))),
                        LTRIM(RTRIM(REPLACE(ISNULL(JSON_VALUE(@filterCriteria, '$[2]'), ''), '''', '')))
                    );
                END
            END
        END

        -- Also check @otherCriteria if it contains JSON
        IF ISJSON(@otherCriteria) = 1
        BEGIN
            IF LEFT(LTRIM(@otherCriteria), 1) = '{'
            BEGIN
                INSERT INTO @tbl (KeyName, Val)
                SELECT 
                    LOWER(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE([key], '[', ''), ']', ''), 'AM.', ''), 'LD.', ''), 'PM.', ''), 'WR.', ''), 'Client.', ''), 'Master.', '')))),
                    LTRIM(RTRIM(REPLACE(ISNULL([value], ''), '''', '')))
                FROM OPENJSON(@otherCriteria)
                WHERE [type] IN (1, 2, 3);
            END
            ELSE IF LEFT(LTRIM(@otherCriteria), 1) = '['
            BEGIN
                INSERT INTO @tbl (KeyName, Val)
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
                FROM OPENJSON(@otherCriteria)
                WHERE [type] = 5;
            END
        END

        SELECT TOP 1 @ProductId = TRY_CAST(Val AS BIGINT) 
        FROM @tbl 
        WHERE KeyName IN ('productid', 'productmasterid') AND TRY_CAST(Val AS BIGINT) > 0;

        IF ISNULL(@ProductId, 0) = 0
            SELECT TOP 1 @ProductId = TRY_CAST(Val AS BIGINT) FROM @tbl WHERE KeyName = 'id' AND TRY_CAST(Val AS BIGINT) > 0;

        SELECT TOP 1 @ProductSerialNo = Val 
        FROM @tbl 
        WHERE KeyName IN ('productserialno', 'serialno') AND Val <> '';

        SELECT TOP 1 @ProductName = Val 
        FROM @tbl 
        WHERE KeyName IN ('productname') AND Val <> '';

        SELECT TOP 1 @PartNo = Val 
        FROM @tbl 
        WHERE KeyName IN ('modelorpartno', 'partno', 'modelnumber') AND Val <> '';
    END

    -- SearchString support
    IF ISNULL(@searchString, '') <> ''
    BEGIN
        IF ISNUMERIC(@searchString) = 1 AND TRY_CAST(@searchString AS BIGINT) > 0
        BEGIN
            IF ISNULL(@ProductId, 0) = 0
                SET @ProductId = TRY_CAST(@searchString AS BIGINT);
        END
        ELSE
        BEGIN
            IF ISNULL(@ProductSerialNo, '') = '' AND ISNULL(@ProductName, '') = ''
                SET @ProductSerialNo = @searchString;
        END
    END

    -- =========================================================================
    -- 2. RESOLUTION
    -- =========================================================================
    -- Serial Number provided but ProductId not known -> lookup from WarrantyRegistration
    IF ISNULL(@ProductId, 0) = 0 AND ISNULL(@ProductSerialNo, '') <> ''
    BEGIN
        SELECT TOP 1 @ProductId = ProductMasterId
        FROM [dbo].[WarrantyRegistration] WITH (NOLOCK)
        WHERE ProductSerialNo = @ProductSerialNo AND IsDeleted = 0;
    END

    -- Part No provided -> lookup from ProductMaster
    IF ISNULL(@ProductId, 0) = 0 AND ISNULL(@PartNo, '') <> ''
    BEGIN
        SELECT TOP 1 @ProductId = ProductMasterId
        FROM [dbo].[ProductMaster] WITH (NOLOCK)
        WHERE (ModelOrPartNo = @PartNo OR ModelNumber = @PartNo) AND IsDeleted = 0;
    END

    -- Product Name provided -> lookup from ProductMaster
    IF ISNULL(@ProductId, 0) = 0 AND ISNULL(@ProductName, '') <> ''
    BEGIN
        IF ISNUMERIC(@ProductName) = 1 AND TRY_CAST(@ProductName AS BIGINT) > 0
            SET @ProductId = TRY_CAST(@ProductName AS BIGINT);
        ELSE
        BEGIN
            SELECT TOP 1 @ProductId = ProductMasterId
            FROM [dbo].[ProductMaster] WITH (NOLOCK)
            WHERE (ProductName = @ProductName OR ProductCode = @ProductName) AND IsDeleted = 0;
        END
    END

    -- =========================================================================
    -- 3. RETURN DATASETS FOR INFO DASHBOARD PROFILE SIDEBAR
    -- =========================================================================
    IF ISNULL(@ProductId, 0) > 0
    BEGIN
        -- ---------------------------------------------------------------------
        -- Table 0: Main Profile Header (Product / Spare Master Details)
        -- ---------------------------------------------------------------------
        SELECT TOP 1
            PM.ProductMasterId,
            PM.ProductMasterId                                                  AS AccountMasterId,
            PM.ProductMasterId                                                  AS Id,
            PM.ProductName                                                      AS CustomerName,
            PM.ProductName                                                      AS AccountName,
            PM.ProductCode                                                      AS AccountCode,
            COALESCE(PV.ProductVerticalName, PG.ProductGroupName, CM.CategoryName, 'Spare / Product') AS Company,
            COALESCE(NULLIF(PM.ModelOrPartNo, ''), NULLIF(PM.ModelNumber, ''), WR.ProductSerialNo, 'Standard Model') AS ContactPerson,
            COALESCE(NULLIF(PM.StockUnit, ''), 'Unit')                          AS Designation,
            COALESCE(NULLIF(WP.PolicyName, ''), NULLIF(PM.Description, ''), '') AS Email,
            COALESCE(NULLIF(@ProductSerialNo, ''), NULLIF(WR.ProductSerialNo, ''), PM.ProductCode, '') AS Phone,
            CASE 
                WHEN PM.StandardWarrantyDays > 0 THEN CONCAT(CAST(PM.StandardWarrantyDays AS VARCHAR(10)), ' Days Standard Warranty')
                ELSE 'Standard Warranty'
            END                                                                 AS Mobile,
            COALESCE(NULLIF(PV.ProductVerticalName, ''), '')                    AS Area,
            COALESCE(NULLIF(CM.CategoryName, ''), '')                           AS City,
            COALESCE(NULLIF(PG.ProductGroupName, ''), '')                       AS State,
            COALESCE(NULLIF(CAST(HSN.HSNCode AS VARCHAR(20)), ''), '')         AS PinCode,
            COALESCE(NULLIF(PM.Description, ''), PM.ProductName, '')            AS Address,
            COALESCE(NULLIF(WR_ADDR.GeoAddress, ''), '')                        AS GeoAddress,
            WR_ADDR.GeoAddressLatitude                                          AS Latitude,
            WR_ADDR.GeoAddressLongitude                                         AS Longitude,
            COALESCE(NULLIF(PM.ModelOrPartNo, ''), '')                          AS GSTINNo,
            COALESCE(NULLIF(PM.DesignOrDrawingNo, ''), '')                      AS PANNumber,
            ''                                                                  AS Avatar,
            'Product'                                                           AS EntityType
        FROM [dbo].[ProductMaster] PM WITH (NOLOCK)
        LEFT JOIN [dbo].[CategoryMaster] CM WITH (NOLOCK)
            ON CM.CategoryMasterId = PM.CategoryMasterId
        LEFT JOIN [dbo].[ProductVerticalMaster] PV WITH (NOLOCK)
            ON PV.ProductVerticalMasterId = PM.ProductVerticalMasterId
        LEFT JOIN [dbo].[ProductGroupMaster] PG WITH (NOLOCK)
            ON PG.ProductGroupMasterId = PM.ProductGroupMasterId
        LEFT JOIN [dbo].[PolicyMaster] WP WITH (NOLOCK)
            ON WP.PolicyMasterId = PM.WarrantyPolicyMasterId
        LEFT JOIN [dbo].[HSNMaster] HSN WITH (NOLOCK)
            ON HSN.HSNMasterId = PM.HSNMasterId
        OUTER APPLY (
            SELECT TOP 1
                WR1.WarrantyRegistrationId,
                WR1.ProductSerialNo,
                WR1.PartyAccountMasterId,
                WR1.LeadId,
                WR1.PartySiteAddressMasterId,
                WR1.EquipmentLocation,
                WR1.WarrantyStartDate,
                WR1.WarrantyEndDate
            FROM [dbo].[WarrantyRegistration] WR1 WITH (NOLOCK)
            WHERE WR1.ProductMasterId = PM.ProductMasterId
              AND WR1.IsDeleted = 0
              AND (ISNULL(@ProductSerialNo, '') = '' OR WR1.ProductSerialNo = @ProductSerialNo)
            ORDER BY 
                CASE WHEN ISNULL(@ProductSerialNo, '') <> '' AND WR1.ProductSerialNo = @ProductSerialNo THEN 0 ELSE 1 END,
                WR1.WarrantyRegistrationId DESC
        ) WR
        OUTER APPLY (
            SELECT TOP 1
                AA.GeoAddress,
                AA.GeoAddressLatitude,
                AA.GeoAddressLongitude
            FROM [dbo].[AccountAddress] AA WITH (NOLOCK)
            WHERE AA.AccountAddressId = WR.PartySiteAddressMasterId
              AND AA.IsDeleted = 0
        ) WR_ADDR
        WHERE PM.ProductMasterId = @ProductId;

        -- ---------------------------------------------------------------------
        -- Table 1: Registered Units / Associated Customers List
        -- ---------------------------------------------------------------------
        IF EXISTS (SELECT 1 FROM [dbo].[WarrantyRegistration] WITH (NOLOCK) WHERE ProductMasterId = @ProductId AND IsDeleted = 0)
        BEGIN
            SELECT TOP 20
                WR.WarrantyRegistrationId                                           AS ContactMasterId,
                COALESCE(NULLIF(AM.AccountName, ''), NULLIF(LM.OrganizationName, ''), NULLIF(LM.LeadTitle, ''), 'Customer Unit') AS ContactName,
                CONCAT('Serial: ', WR.ProductSerialNo)                              AS Designation,
                CASE 
                    WHEN WR.WarrantyEndDate IS NOT NULL 
                    THEN CONCAT('Warranty End: ', CONVERT(VARCHAR(11), WR.WarrantyEndDate, 106))
                    ELSE 'Registered Unit'
                END                                                                 AS Department,
                COALESCE(NULLIF(AM.PrimaryPhone, ''), NULLIF(LM.PrimaryPhoneNo, ''), '')     AS PrimaryPhone,
                COALESCE(NULLIF(AM.SecondaryPhone, ''), NULLIF(LM.SecondaryPhoneNo, ''), '') AS SecondaryPhone,
                COALESCE(NULLIF(AM.PrimaryEmail, ''), NULLIF(LM.PrimaryEmail, ''), '')       AS PrimaryEmail,
                COALESCE(NULLIF(AM.SecondaryEmail, ''), NULLIF(LM.SecondaryEmail, ''), '')   AS SecondaryEmail,
                COALESCE(NULLIF(LM.WhatsAppNo, ''), '')                             AS WhatsAppNo,
                CASE 
                    WHEN ISNULL(@ProductSerialNo, '') <> '' AND WR.ProductSerialNo = @ProductSerialNo THEN CAST(1 AS BIT)
                    ELSE CAST(0 AS BIT)
                END                                                                 AS IsPrimaryContact
            FROM [dbo].[WarrantyRegistration] WR WITH (NOLOCK)
            LEFT JOIN [dbo].[AccountMaster] AM WITH (NOLOCK)
                ON AM.AccountMasterId = WR.PartyAccountMasterId AND AM.IsDeleted = 0
            LEFT JOIN [dbo].[Lead] LM WITH (NOLOCK)
                ON LM.LeadId = WR.LeadId AND LM.IsDeleted = 0
            WHERE WR.ProductMasterId = @ProductId
              AND WR.IsDeleted = 0
            ORDER BY 
                CASE WHEN ISNULL(@ProductSerialNo, '') <> '' AND WR.ProductSerialNo = @ProductSerialNo THEN 0 ELSE 1 END,
                WR.WarrantyRegistrationId DESC;
        END
        ELSE
        BEGIN
            SELECT
                CAST(1 AS BIGINT)                   AS ContactMasterId,
                PM.ProductName                      AS ContactName,
                'Standard Model'                    AS Designation,
                COALESCE(NULLIF(PM.ModelNumber, ''), NULLIF(PM.ModelOrPartNo, ''), 'Spare / Product') AS Department,
                COALESCE(PM.ProductCode, '')        AS PrimaryPhone,
                ''                                  AS SecondaryPhone,
                ''                                  AS PrimaryEmail,
                ''                                  AS SecondaryEmail,
                ''                                  AS WhatsAppNo,
                CAST(1 AS BIT)                      AS IsPrimaryContact
            FROM [dbo].[ProductMaster] PM WITH (NOLOCK)
            WHERE PM.ProductMasterId = @ProductId;
        END

        -- ---------------------------------------------------------------------
        -- Table 2: Registered Site Addresses / Locations
        -- ---------------------------------------------------------------------
        IF EXISTS (
            SELECT 1 
            FROM [dbo].[WarrantyRegistration] WR WITH (NOLOCK)
            INNER JOIN [dbo].[AccountAddress] AA WITH (NOLOCK) ON AA.AccountAddressId = WR.PartySiteAddressMasterId
            WHERE WR.ProductMasterId = @ProductId AND WR.IsDeleted = 0
        )
        BEGIN
            SELECT TOP 10
                AA.AccountAddressId                                                 AS AccountAddressId,
                COALESCE(NULLIF(WR.EquipmentLocation, ''), NULLIF(AA.SiteOrUnitName, ''), 'Installation Site') AS SiteOrUnitName,
                ISNULL(AA.AddressLine1, '')                                         AS AddressLine1,
                ISNULL(AA.AddressLine2, '')                                         AS AddressLine2,
                ISNULL(AA.AreaOrLocality, '')                                       AS AreaOrLocality,
                ISNULL(CI.CityName, '')                                             AS CityName,
                ISNULL(ST.StateName, '')                                            AS StateName,
                ISNULL(AA.PinCode, '')                                              AS PinCode,
                ISNULL(AA.PrimaryPhone, '')                                         AS PrimaryPhone,
                ISNULL(AA.PrimaryEmail, '')                                         AS PrimaryEmail,
                ISNULL(AA.GeoAddress, '')                                           AS GeoAddress,
                AA.GeoAddressLatitude                                               AS Latitude,
                AA.GeoAddressLongitude                                              AS Longitude,
                CAST(1 AS BIT)                                                      AS IsDefaultAddress
            FROM [dbo].[WarrantyRegistration] WR WITH (NOLOCK)
            INNER JOIN [dbo].[AccountAddress] AA WITH (NOLOCK)
                ON AA.AccountAddressId = WR.PartySiteAddressMasterId
               AND AA.IsDeleted = 0
            LEFT JOIN [dbo].[CityMaster] CI WITH (NOLOCK)
                ON CI.CityMasterId = AA.CityMasterId
            LEFT JOIN [dbo].[StateMaster] ST WITH (NOLOCK)
                ON ST.StateMasterId = AA.StateMasterId
            WHERE WR.ProductMasterId = @ProductId
              AND WR.IsDeleted = 0
            ORDER BY 
                CASE WHEN ISNULL(@ProductSerialNo, '') <> '' AND WR.ProductSerialNo = @ProductSerialNo THEN 0 ELSE 1 END,
                WR.WarrantyRegistrationId DESC;
        END
        ELSE
        BEGIN
            SELECT
                CAST(1 AS NUMERIC(18,0))            AS AccountAddressId,
                'Product Details'                   AS SiteOrUnitName,
                COALESCE(PM.ProductName, '')        AS AddressLine1,
                ''                                  AS AddressLine2,
                COALESCE(PV.ProductVerticalName, '') AS AreaOrLocality,
                COALESCE(CM.CategoryName, '')       AS CityName,
                COALESCE(PG.ProductGroupName, '')   AS StateName,
                COALESCE(CAST(HSN.HSNCode AS VARCHAR(20)), '')     AS PinCode,
                ''                                  AS PrimaryPhone,
                ''                                  AS PrimaryEmail,
                ''                                  AS GeoAddress,
                CAST(NULL AS DECIMAL(9,6))          AS Latitude,
                CAST(NULL AS DECIMAL(9,6))          AS Longitude,
                CAST(1 AS BIT)                      AS IsDefaultAddress
            FROM [dbo].[ProductMaster] PM WITH (NOLOCK)
            LEFT JOIN [dbo].[CategoryMaster] CM WITH (NOLOCK) ON CM.CategoryMasterId = PM.CategoryMasterId
            LEFT JOIN [dbo].[ProductVerticalMaster] PV WITH (NOLOCK) ON PV.ProductVerticalMasterId = PM.ProductVerticalMasterId
            LEFT JOIN [dbo].[ProductGroupMaster] PG WITH (NOLOCK) ON PG.ProductGroupMasterId = PM.ProductGroupMasterId
            LEFT JOIN [dbo].[HSNMaster] HSN WITH (NOLOCK) ON HSN.HSNMasterId = PM.HSNMasterId
            WHERE PM.ProductMasterId = @ProductId;
        END

        RETURN;
    END

    -- =========================================================================
    -- Fallback empty result sets if no record matched
    -- =========================================================================
    SELECT TOP 0
        CAST(0 AS BIGINT) AS AccountMasterId,
        '' AS CustomerName, '' AS AccountName, '' AS AccountCode, '' AS Company,
        '' AS ContactPerson, '' AS Designation, '' AS Email, '' AS Phone, '' AS Mobile,
        '' AS Area, '' AS City, '' AS State, '' AS PinCode, '' AS Address, '' AS GeoAddress,
        CAST(NULL AS DECIMAL(9,6)) AS Latitude, CAST(NULL AS DECIMAL(9,6)) AS Longitude,
        '' AS GSTINNo, '' AS PANNumber, '' AS Avatar, '' AS EntityType;

    SELECT TOP 0
        CAST(0 AS BIGINT) AS ContactMasterId, '' AS ContactName, '' AS Designation,
        '' AS Department, '' AS PrimaryPhone, '' AS SecondaryPhone, '' AS PrimaryEmail,
        '' AS SecondaryEmail, '' AS WhatsAppNo, CAST(0 AS BIT) AS IsPrimaryContact;

    SELECT TOP 0
        CAST(0 AS NUMERIC(18,0)) AS AccountAddressId, '' AS SiteOrUnitName, '' AS AddressLine1,
        '' AS AddressLine2, '' AS AreaOrLocality, '' AS CityName, '' AS StateName, '' AS PinCode,
        '' AS PrimaryPhone, '' AS PrimaryEmail, '' AS GeoAddress,
        CAST(NULL AS DECIMAL(9,6)) AS Latitude, CAST(NULL AS DECIMAL(9,6)) AS Longitude,
        CAST(0 AS BIT) AS IsDefaultAddress;
END
GO

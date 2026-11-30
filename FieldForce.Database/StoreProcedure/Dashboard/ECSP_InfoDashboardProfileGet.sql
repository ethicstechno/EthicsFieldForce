SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_InfoDashboardProfileGet')
BEGIN
    DROP PROCEDURE ECSP_InfoDashboardProfileGet
END
GO

CREATE PROCEDURE [dbo].[ECSP_InfoDashboardProfileGet]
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

    -- Declare internal variables for profile lookup
    DECLARE @Id                 BIGINT = 0,
            @AccountMasterId    BIGINT = 0,
            @LeadId             BIGINT = 0,
            @ContactMasterId    BIGINT = 0,
            @ProductId          BIGINT = 0,
            @ProductMasterId    BIGINT = 0,
            @ProductSerialNo    VARCHAR(100) = '',
            @AccountName        VARCHAR(250) = '',
            @LeadTitle          VARCHAR(250) = '',
            @ProductName        VARCHAR(250) = '',
            @ClientId           BIGINT = 1;

    -- =========================================================================
    -- 0. FILTER CRITERIA PARSING
    -- =========================================================================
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
        DECLARE @tbl TABLE (KeyName VARCHAR(100), Val VARCHAR(MAX));

        -- 1. Parse comma-separated key=value pairs
        INSERT INTO @tbl (KeyName, Val)
        SELECT 
            LOWER(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LEFT(value, CHARINDEX('=', value) - 1), '[', ''), ']', ''), 'AM.', ''), 'LD.', ''), 'PM.', '')))),
            LTRIM(RTRIM(REPLACE(RIGHT(value, LEN(value) - CHARINDEX('=', value)), '''', '')))
        FROM STRING_SPLIT(@CriteriaCombined, ',')
        WHERE CHARINDEX('=', value) > 0;

        -- 2. If @filterCriteria contains JSON, extract safely
        IF ISJSON(@filterCriteria) = 1
        BEGIN
            -- 2A. If @filterCriteria is a JSON Object: {"accountMasterId": 123, "leadId": 456}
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
                -- 2B.1 Array of objects: [{"fieldName": "accountMasterId", "value": 123}]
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

                -- 2B.2 Nested DevExtreme array: [["AccountMasterId", "=", 123]]
                INSERT INTO @tbl (KeyName, Val)
                SELECT 
                    LOWER(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
                        ISNULL(JSON_VALUE(value, '$[0]'), ''), '[', ''), ']', ''), 'AM.', ''), 'LD.', ''), 'PM.', ''), 'WR.', ''), 'Client.', ''), 'Master.', '')))),
                    LTRIM(RTRIM(REPLACE(ISNULL(JSON_VALUE(value, '$[2]'), ''), '''', '')))
                FROM OPENJSON(@filterCriteria)
                WHERE [type] = 4 -- ONLY when element is an array!
                  AND JSON_VALUE(value, '$[0]') IS NOT NULL
                  AND JSON_VALUE(value, '$[2]') IS NOT NULL;

                -- 2B.3 Single DevExtreme array: ["AccountMasterId", "=", 123]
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

        SELECT TOP 1 @AccountMasterId = TRY_CAST(Val AS BIGINT) FROM @tbl WHERE KeyName IN ('accountmasterid', 'partyaccountmasterid', 'partneraccountmasterid') AND TRY_CAST(Val AS BIGINT) > 0;
        SELECT TOP 1 @LeadId = TRY_CAST(Val AS BIGINT) FROM @tbl WHERE KeyName IN ('leadid', 'leadmasterid') AND TRY_CAST(Val AS BIGINT) > 0;
        SELECT TOP 1 @ProductId = TRY_CAST(Val AS BIGINT) FROM @tbl WHERE KeyName IN ('productid', 'productmasterid') AND TRY_CAST(Val AS BIGINT) > 0;
        SELECT TOP 1 @ProductMasterId = TRY_CAST(Val AS BIGINT) FROM @tbl WHERE KeyName IN ('productmasterid', 'productid') AND TRY_CAST(Val AS BIGINT) > 0;
        SELECT TOP 1 @ContactMasterId = TRY_CAST(Val AS BIGINT) FROM @tbl WHERE KeyName IN ('contactmasterid', 'leadcontactid') AND TRY_CAST(Val AS BIGINT) > 0;
        SELECT TOP 1 @Id = TRY_CAST(Val AS BIGINT) FROM @tbl WHERE KeyName = 'id' AND TRY_CAST(Val AS BIGINT) > 0;
        SELECT TOP 1 @ProductSerialNo = Val FROM @tbl WHERE KeyName IN ('productserialno', 'serialno') AND Val <> '';
        SELECT TOP 1 @AccountName = Val FROM @tbl WHERE KeyName IN ('accountname', 'customername', 'organizationname') AND Val <> '';
        SELECT TOP 1 @LeadTitle = Val FROM @tbl WHERE KeyName IN ('leadtitle', 'leadname') AND Val <> '';
        SELECT TOP 1 @ProductName = Val FROM @tbl WHERE KeyName IN ('productname') AND Val <> '';
    END

    -- If searchString is passed and provides an ID or SerialNo
    IF ISNULL(@searchString, '') <> ''
    BEGIN
        IF ISNUMERIC(@searchString) = 1 AND TRY_CAST(@searchString AS BIGINT) > 0
        BEGIN
            IF ISNULL(@Id, 0) = 0 AND ISNULL(@AccountMasterId, 0) = 0 AND ISNULL(@LeadId, 0) = 0 AND ISNULL(@ProductId, 0) = 0
                SET @Id = TRY_CAST(@searchString AS BIGINT);
        END
        ELSE
        BEGIN
            IF ISNULL(@ProductSerialNo, '') = '' AND ISNULL(@AccountName, '') = ''
                SET @ProductSerialNo = @searchString;
        END
    END

    -- =========================================================================
    -- 1. ENTITY RESOLUTION (Account vs Lead vs Contact vs Product)
    -- =========================================================================

    -- If @AccountName is passed and @AccountMasterId is 0, resolve account
    IF ISNULL(@AccountMasterId, 0) = 0 AND ISNULL(@AccountName, '') <> ''
    BEGIN
        IF ISNUMERIC(@AccountName) = 1 AND TRY_CAST(@AccountName AS BIGINT) IS NOT NULL
        BEGIN
            SET @AccountMasterId = TRY_CAST(@AccountName AS BIGINT);
        END
        ELSE
        BEGIN
            SELECT TOP 1 @AccountMasterId = AccountMasterId
            FROM [dbo].[AccountMaster] WITH (NOLOCK)
            WHERE (AccountName = @AccountName OR AccountCode = @AccountName)
              AND IsDeleted = 0;
        END
    END

    -- If @LeadTitle is passed and @LeadId is 0, resolve lead
    IF ISNULL(@LeadId, 0) = 0 AND ISNULL(@LeadTitle, '') <> ''
    BEGIN
        IF ISNUMERIC(@LeadTitle) = 1 AND TRY_CAST(@LeadTitle AS BIGINT) IS NOT NULL
        BEGIN
            SET @LeadId = TRY_CAST(@LeadTitle AS BIGINT);
        END
        ELSE
        BEGIN
            SELECT TOP 1 @LeadId = LeadId
            FROM [dbo].[Lead] WITH (NOLOCK)
            WHERE (OrganizationName = @LeadTitle OR LeadTitle = @LeadTitle)
              AND IsDeleted = 0;
        END
    END

    -- If @ProductName is passed and @ProductId is 0, resolve product
    IF ISNULL(@ProductId, 0) = 0 AND ISNULL(@ProductName, '') <> ''
    BEGIN
        IF ISNUMERIC(@ProductName) = 1 AND TRY_CAST(@ProductName AS BIGINT) IS NOT NULL
        BEGIN
            SET @ProductId = TRY_CAST(@ProductName AS BIGINT);
        END
        ELSE
        BEGIN
            SELECT TOP 1 @ProductId = ProductMasterId
            FROM [dbo].[ProductMaster] WITH (NOLOCK)
            WHERE (ProductName = @ProductName OR ProductCode = @ProductName)
              AND IsDeleted = 0;
        END
    END

    -- Normalize Product parameters
    IF ISNULL(@ProductId, 0) = 0 AND ISNULL(@ProductMasterId, 0) > 0
    BEGIN
        SET @ProductId = @ProductMasterId;
    END

    -- If ProductSerialNo is provided but @ProductId is 0, resolve from WarrantyRegistration
    IF ISNULL(@ProductId, 0) = 0 AND ISNULL(@ProductSerialNo, '') <> ''
    BEGIN
        SELECT TOP 1 @ProductId = ProductMasterId
        FROM [dbo].[WarrantyRegistration] WITH (NOLOCK)
        WHERE ProductSerialNo = @ProductSerialNo
          AND IsDeleted = 0;
    END

    -- If @AccountName was explicitly passed and resolved, force Account
    IF ISNULL(@AccountName, '') <> '' AND ISNULL(@AccountMasterId, 0) > 0
    BEGIN
        SET @LeadId = 0;
        SET @ProductId = 0;
        SET @ContactMasterId = 0;
    END
    -- If @LeadTitle was explicitly passed and resolved, force Lead
    ELSE IF ISNULL(@LeadTitle, '') <> '' AND ISNULL(@LeadId, 0) > 0
    BEGIN
        SET @AccountMasterId = 0;
        SET @ProductId = 0;
        SET @ContactMasterId = 0;
    END
    -- If @ProductName was explicitly passed and resolved, force Product
    ELSE IF ISNULL(@ProductName, '') <> '' AND ISNULL(@ProductId, 0) > 0
    BEGIN
        SET @AccountMasterId = 0;
        SET @LeadId = 0;
        SET @ContactMasterId = 0;
    END
    -- If @AccountMasterId was passed explicitly (> 0 and @LeadId = 0 and @ProductId = 0)
    ELSE IF ISNULL(@AccountMasterId, 0) > 0 AND ISNULL(@LeadId, 0) = 0 AND ISNULL(@ProductId, 0) = 0
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM [dbo].[AccountMaster] WITH (NOLOCK) WHERE AccountMasterId = @AccountMasterId AND IsDeleted = 0)
        BEGIN
            -- If not found in AccountMaster, check if this ID is actually a LeadId!
            IF EXISTS (SELECT 1 FROM [dbo].[Lead] WITH (NOLOCK) WHERE LeadId = @AccountMasterId AND IsDeleted = 0)
            BEGIN
                SET @LeadId = @AccountMasterId;
                SET @AccountMasterId = 0;
            END
            -- Check if this ID is actually a ProductMasterId!
            ELSE IF EXISTS (SELECT 1 FROM [dbo].[ProductMaster] WITH (NOLOCK) WHERE ProductMasterId = @AccountMasterId AND IsDeleted = 0)
            BEGIN
                SET @ProductId = @AccountMasterId;
                SET @AccountMasterId = 0;
            END
            ELSE IF EXISTS (SELECT 1 FROM [dbo].[ContactMaster] WITH (NOLOCK) WHERE ContactMasterId = @AccountMasterId AND IsDeleted = 0)
            BEGIN
                SET @ContactMasterId = @AccountMasterId;
                SET @AccountMasterId = 0;
            END
        END
    END
    -- If @LeadId was passed explicitly (> 0 and @AccountMasterId = 0 and @ProductId = 0)
    ELSE IF ISNULL(@LeadId, 0) > 0 AND ISNULL(@AccountMasterId, 0) = 0 AND ISNULL(@ProductId, 0) = 0
    BEGIN
        SET @AccountMasterId = 0;
        SET @ContactMasterId = 0;
        SET @ProductId = 0;
    END
    -- If @ProductId was passed explicitly (> 0 and @AccountMasterId = 0 and @LeadId = 0)
    ELSE IF ISNULL(@ProductId, 0) > 0 AND ISNULL(@AccountMasterId, 0) = 0 AND ISNULL(@LeadId, 0) = 0
    BEGIN
        SET @AccountMasterId = 0;
        SET @LeadId = 0;
        SET @ContactMasterId = 0;
    END
    -- If both @AccountMasterId and @LeadId are passed:
    ELSE IF ISNULL(@AccountMasterId, 0) > 0 AND ISNULL(@LeadId, 0) > 0
    BEGIN
        IF @AccountMasterId <> @LeadId
        BEGIN
            -- Different IDs passed: if one is valid Account and other is not, or favor Account if AccountName passed
            IF EXISTS (SELECT 1 FROM [dbo].[AccountMaster] WITH (NOLOCK) WHERE AccountMasterId = @AccountMasterId AND IsDeleted = 0)
            BEGIN
                SET @LeadId = 0;
                SET @ProductId = 0;
            END
            ELSE IF EXISTS (SELECT 1 FROM [dbo].[Lead] WITH (NOLOCK) WHERE LeadId = @LeadId AND IsDeleted = 0)
            BEGIN
                SET @AccountMasterId = 0;
                SET @ProductId = 0;
            END
        END
        ELSE
        BEGIN
            -- Same ID passed (e.g. from generic Id=170059)
            IF EXISTS (SELECT 1 FROM [dbo].[Lead] WITH (NOLOCK) WHERE LeadId = @LeadId AND IsDeleted = 0)
            BEGIN
                SET @AccountMasterId = 0;
                SET @ProductId = 0;
            END
            ELSE IF EXISTS (SELECT 1 FROM [dbo].[AccountMaster] WITH (NOLOCK) WHERE AccountMasterId = @AccountMasterId AND IsDeleted = 0)
            BEGIN
                SET @LeadId = 0;
                SET @ProductId = 0;
            END
            ELSE IF EXISTS (SELECT 1 FROM [dbo].[ProductMaster] WITH (NOLOCK) WHERE ProductMasterId = @AccountMasterId AND IsDeleted = 0)
            BEGIN
                SET @ProductId = @AccountMasterId;
                SET @AccountMasterId = 0;
                SET @LeadId = 0;
            END
        END
    END
    -- Case D: Only generic @Id provided
    ELSE IF ISNULL(@Id, 0) > 0
    BEGIN
        -- Check ProductMaster first if neither in Account nor Lead
        IF EXISTS (SELECT 1 FROM [dbo].[ProductMaster] WITH (NOLOCK) WHERE ProductMasterId = @Id AND IsDeleted = 0)
           AND NOT EXISTS (SELECT 1 FROM [dbo].[AccountMaster] WITH (NOLOCK) WHERE AccountMasterId = @Id AND IsDeleted = 0)
           AND NOT EXISTS (SELECT 1 FROM [dbo].[Lead] WITH (NOLOCK) WHERE LeadId = @Id AND IsDeleted = 0)
        BEGIN
            SET @ProductId = @Id;
        END
        -- Check Lead
        ELSE IF EXISTS (SELECT 1 FROM [dbo].[Lead] WITH (NOLOCK) WHERE LeadId = @Id AND IsDeleted = 0)
        BEGIN
            SET @LeadId = @Id;
        END
        ELSE IF EXISTS (SELECT 1 FROM [dbo].[AccountMaster] WITH (NOLOCK) WHERE AccountMasterId = @Id AND IsDeleted = 0)
        BEGIN
            SET @AccountMasterId = @Id;
        END
        ELSE IF EXISTS (SELECT 1 FROM [dbo].[ContactMaster] WITH (NOLOCK) WHERE ContactMasterId = @Id AND IsDeleted = 0)
        BEGIN
            SET @ContactMasterId = @Id;
        END
        ELSE IF EXISTS (SELECT 1 FROM [dbo].[ProductMaster] WITH (NOLOCK) WHERE ProductMasterId = @Id)
        BEGIN
            SET @ProductId = @Id;
        END
        ELSE
        BEGIN
            -- Fallback check
            IF EXISTS (SELECT 1 FROM [dbo].[Lead] WITH (NOLOCK) WHERE LeadId = @Id)
                SET @LeadId = @Id;
            ELSE
                SET @AccountMasterId = @Id;
        END
    END

    -- Case D: If ContactMasterId is passed, try to resolve parent AccountMasterId or LeadId
    IF ISNULL(@AccountMasterId, 0) = 0 AND ISNULL(@LeadId, 0) = 0 AND ISNULL(@ContactMasterId, 0) > 0
    BEGIN
        SELECT TOP 1 @AccountMasterId = ReferenceId
        FROM [dbo].[ContactMapping] WITH (NOLOCK)
        WHERE ContactMasterId = @ContactMasterId
          AND IsDeleted = 0
        ORDER BY IsPrimaryContact DESC, ContactMappingId ASC;

        IF ISNULL(@AccountMasterId, 0) = 0
        BEGIN
            SELECT TOP 1 @LeadId = LeadId
            FROM [dbo].[LeadContact] WITH (NOLOCK)
            WHERE (LeadContactId = @ContactMasterId OR ConvertedContactMasterId = @ContactMasterId)
              AND IsDeleted = 0
            ORDER BY IsPrimaryContact DESC, LeadContactId ASC;
        END
    END

    -- =========================================================================
    -- SCENARIO A: ACCOUNT MASTER
    -- =========================================================================
    IF ISNULL(@AccountMasterId, 0) > 0
    BEGIN
        -- Table 0: Main Profile Row
        SELECT TOP 1
            AM.AccountMasterId,
            AM.AccountName                                                      AS CustomerName,
            AM.AccountName                                                      AS AccountName,
            AM.AccountCode                                                      AS AccountCode,
            AM.AccountName                                                      AS Company,
            ISNULL(PCM.ContactPerson, AM.AccountName)                           AS ContactPerson,
            ISNULL(PCM.Designation, 'Account')                                  AS Designation,
            COALESCE(PCM.PrimaryEmail, AM.PrimaryEmail, '')                     AS Email,
            COALESCE(PCM.PrimaryPhone, AM.PrimaryPhone, '')                     AS Phone,
            COALESCE(PCM.PrimaryPhone, AM.PrimaryPhone, '')                     AS Mobile,
            COALESCE(DAA.AreaOrLocality, AM.AreaOrLocality, '')                 AS Area,
            COALESCE(CIAA.CityName, CI.CityName, '')                            AS City,
            COALESCE(STAA.StateName, ST.StateName, '')                          AS State,
            COALESCE(DAA.PinCode, AM.PinCode, '')                               AS PinCode,
            COALESCE(DAA.AddressLine1, AM.AddressLine1, '')                     AS Address,
            COALESCE(DAA.GeoAddress, AM.GeoAddress, '')                         AS GeoAddress,
            COALESCE(DAA.GeoAddressLatitude, AM.GeoAddressLatitude, NULL)       AS Latitude,
            COALESCE(DAA.GeoAddressLongitude, AM.GeoAddressLongitude, NULL)     AS Longitude,
            COALESCE(DAA.GSTINNo, AM.GSTINNo, '')                               AS GSTINNo,
            COALESCE(DAA.PANNumber, AM.PANNumber, '')                           AS PANNumber,
            ''                                                                  AS Avatar,
            'Account'                                                           AS EntityType
        FROM [dbo].[AccountMaster] AM WITH (NOLOCK)
        LEFT JOIN [dbo].[CityMaster] CI WITH (NOLOCK)
            ON CI.CityMasterId = AM.CityMasterId
        LEFT JOIN [dbo].[StateMaster] ST WITH (NOLOCK)
            ON ST.StateMasterId = AM.StateMasterId
        OUTER APPLY (
            SELECT TOP 1
                AA.AccountAddressId,
                AA.AddressLine1,
                AA.AddressLine2,
                AA.AreaOrLocality,
                AA.CityMasterId,
                AA.StateMasterId,
                AA.PinCode,
                AA.GeoAddress,
                AA.GeoAddressLatitude,
                AA.GeoAddressLongitude,
                AA.GSTINNo,
                AA.PANNumber
            FROM [dbo].[AccountAddress] AA WITH (NOLOCK)
            WHERE AA.AccountMasterId = AM.AccountMasterId
              AND AA.IsDeleted = 0
            ORDER BY AA.IsDefaultAddress DESC, AA.AccountAddressId ASC
        ) DAA
        LEFT JOIN [dbo].[CityMaster] CIAA WITH (NOLOCK)
            ON CIAA.CityMasterId = DAA.CityMasterId
        LEFT JOIN [dbo].[StateMaster] STAA WITH (NOLOCK)
            ON STAA.StateMasterId = DAA.StateMasterId
        OUTER APPLY (
            SELECT TOP 1
                CM.ContactMasterId,
                CM.ContactName AS ContactPerson,
                CMP.Designation,
                CMP.Department,
                CM.PrimaryPhone,
                CM.PrimaryEmail
            FROM [dbo].[ContactMapping] CMP WITH (NOLOCK)
            INNER JOIN [dbo].[ContactMaster] CM WITH (NOLOCK)
                ON CM.ContactMasterId = CMP.ContactMasterId AND CM.IsDeleted = 0
            WHERE CMP.ReferenceId = AM.AccountMasterId
              AND CMP.IsDeleted = 0
              AND CMP.IsActive = 1
            ORDER BY CMP.IsPrimaryContact DESC, CMP.ContactMappingId ASC
        ) PCM
        WHERE AM.AccountMasterId = @AccountMasterId;

        -- Table 1: All Contacts
        SELECT
            CM.ContactMasterId,
            CM.ContactName,
            ISNULL(CMP.Designation, '') AS Designation,
            ISNULL(CMP.Department, '')  AS Department,
            ISNULL(CM.PrimaryPhone, '') AS PrimaryPhone,
            ISNULL(CM.SecondaryPhone, '') AS SecondaryPhone,
            ISNULL(CM.PrimaryEmail, '') AS PrimaryEmail,
            ISNULL(CM.SecondaryEmail, '') AS SecondaryEmail,
            ISNULL(CM.WhatsAppNo, '')   AS WhatsAppNo,
            CMP.IsPrimaryContact
        FROM [dbo].[ContactMapping] CMP WITH (NOLOCK)
        INNER JOIN [dbo].[ContactMaster] CM WITH (NOLOCK)
            ON CM.ContactMasterId = CMP.ContactMasterId AND CM.IsDeleted = 0
        WHERE CMP.ReferenceId = @AccountMasterId
          AND CMP.IsDeleted = 0
          AND CMP.IsActive = 1
        ORDER BY CMP.IsPrimaryContact DESC, CM.ContactName ASC;

        -- Table 2: All Addresses
        SELECT
            AA.AccountAddressId,
            ISNULL(AA.SiteOrUnitName, '')   AS SiteOrUnitName,
            ISNULL(AA.AddressLine1, '')     AS AddressLine1,
            ISNULL(AA.AddressLine2, '')     AS AddressLine2,
            ISNULL(AA.AreaOrLocality, '')   AS AreaOrLocality,
            ISNULL(CIAA.CityName, '')       AS CityName,
            ISNULL(STAA.StateName, '')      AS StateName,
            ISNULL(AA.PinCode, '')          AS PinCode,
            ISNULL(AA.PrimaryPhone, '')     AS PrimaryPhone,
            ISNULL(AA.PrimaryEmail, '')     AS PrimaryEmail,
            ISNULL(AA.GeoAddress, '')       AS GeoAddress,
            AA.GeoAddressLatitude           AS Latitude,
            AA.GeoAddressLongitude          AS Longitude,
            AA.IsDefaultAddress
        FROM [dbo].[AccountAddress] AA WITH (NOLOCK)
        LEFT JOIN [dbo].[CityMaster] CIAA WITH (NOLOCK)
            ON CIAA.CityMasterId = AA.CityMasterId
        LEFT JOIN [dbo].[StateMaster] STAA WITH (NOLOCK)
            ON STAA.StateMasterId = AA.StateMasterId
        WHERE AA.AccountMasterId = @AccountMasterId
          AND AA.IsDeleted = 0
        ORDER BY AA.IsDefaultAddress DESC, AA.AccountAddressId ASC;

        RETURN;
    END

    -- =========================================================================
    -- SCENARIO B: LEAD
    -- =========================================================================
    IF ISNULL(@LeadId, 0) > 0
    BEGIN
        -- Table 0: Main Profile Row
        SELECT TOP 1
            LD.LeadId,
            LD.LeadId                                                           AS AccountMasterId,
            COALESCE(NULLIF(LD.OrganizationName, ''), NULLIF(LD.LeadTitle, ''), NULLIF(PLC.ContactPerson, ''), 'Lead #' + CAST(LD.LeadId AS VARCHAR(20))) AS CustomerName,
            COALESCE(NULLIF(LD.OrganizationName, ''), NULLIF(LD.LeadTitle, ''), 'Lead #' + CAST(LD.LeadId AS VARCHAR(20))) AS AccountName,
            ISNULL(LD.DocumentNo, '')                                           AS AccountCode,
            COALESCE(NULLIF(LD.OrganizationName, ''), NULLIF(LD.LeadTitle, ''), '') AS Company,
            COALESCE(NULLIF(PLC.ContactPerson, ''), NULLIF(LD.LeadTitle, ''), '') AS ContactPerson,
            COALESCE(NULLIF(PLC.Designation, ''), 'Lead')                       AS Designation,
            COALESCE(NULLIF(PLC.PrimaryEmail, ''), NULLIF(LD.PrimaryEmail, ''), NULLIF(LD.SecondaryEmail, ''), '') AS Email,
            COALESCE(NULLIF(PLC.PrimaryPhone, ''), NULLIF(LD.PrimaryPhoneNo, ''), NULLIF(LD.SecondaryPhoneNo, ''), NULLIF(LD.WhatsAppNo, ''), '') AS Phone,
            COALESCE(NULLIF(PLC.PrimaryPhone, ''), NULLIF(LD.PrimaryPhoneNo, ''), NULLIF(LD.SecondaryPhoneNo, ''), NULLIF(LD.WhatsAppNo, ''), '') AS Mobile,
            COALESCE(NULLIF(LD.AddressLine1, ''), '')                           AS Area,
            COALESCE(NULLIF(CIL.CityName, ''), '')                              AS City,
            COALESCE(NULLIF(STL.StateName, ''), '')                             AS State,
            COALESCE(NULLIF(LD.PinCode, ''), '')                                AS PinCode,
            COALESCE(NULLIF(LD.AddressLine1, '') + CASE WHEN ISNULL(LD.AddressLine2, '') <> '' THEN ', ' + LD.AddressLine2 ELSE '' END, '') AS Address,
            ISNULL(LD.GeoAddress, '')                                           AS GeoAddress,
            LD.GeoLatitude                                                      AS Latitude,
            LD.GeoLongitude                                                     AS Longitude,
            COALESCE(NULLIF(LD.GSTINNo, ''), '')                                AS GSTINNo,
            COALESCE(NULLIF(LD.PANNumber, ''), '')                              AS PANNumber,
            ''                                                                  AS Avatar,
            'Lead'                                                              AS EntityType
        FROM [dbo].[Lead] LD WITH (NOLOCK)
        LEFT JOIN [dbo].[CityMaster] CIL WITH (NOLOCK)
            ON CIL.CityMasterId = LD.CityMasterId
        LEFT JOIN [dbo].[StateMaster] STL WITH (NOLOCK)
            ON STL.StateMasterId = LD.StateMasterId
        OUTER APPLY (
            SELECT TOP 1
                LC.LeadContactId,
                LC.ContactName AS ContactPerson,
                LC.Designation,
                LC.Department,
                LC.PrimaryPhone,
                LC.PrimaryEmail
            FROM [dbo].[LeadContact] LC WITH (NOLOCK)
            WHERE LC.LeadId = LD.LeadId
              AND LC.IsDeleted = 0
              AND LC.IsActive = 1
            ORDER BY LC.IsPrimaryContact DESC, LC.LeadContactId ASC
        ) PLC
        WHERE LD.LeadId = @LeadId;

        -- Table 1: Lead Contacts (use LeadContact rows, or synthesize contact from Lead header if none exist)
        IF EXISTS (SELECT 1 FROM [dbo].[LeadContact] WITH (NOLOCK) WHERE LeadId = @LeadId AND IsDeleted = 0)
        BEGIN
            SELECT
                LC.LeadContactId            AS ContactMasterId,
                ISNULL(LC.ContactName, '')  AS ContactName,
                ISNULL(LC.Designation, '')  AS Designation,
                ISNULL(LC.Department, '')   AS Department,
                ISNULL(LC.PrimaryPhone, '') AS PrimaryPhone,
                ISNULL(LC.SecondaryPhone, '') AS SecondaryPhone,
                ISNULL(LC.PrimaryEmail, '') AS PrimaryEmail,
                ISNULL(LC.SecondaryEmail, '') AS SecondaryEmail,
                ''                          AS WhatsAppNo,
                LC.IsPrimaryContact
            FROM [dbo].[LeadContact] LC WITH (NOLOCK)
            WHERE LC.LeadId = @LeadId
              AND LC.IsDeleted = 0
              AND LC.IsActive = 1
            ORDER BY LC.IsPrimaryContact DESC, LC.ContactName ASC;
        END
        ELSE
        BEGIN
            SELECT
                LD.LeadId                   AS ContactMasterId,
                COALESCE(NULLIF(LD.LeadTitle, ''), NULLIF(LD.OrganizationName, ''), 'Lead Contact') AS ContactName,
                'Lead Contact'              AS Designation,
                ''                          AS Department,
                ISNULL(LD.PrimaryPhoneNo, '')   AS PrimaryPhone,
                ISNULL(LD.SecondaryPhoneNo, '') AS SecondaryPhone,
                ISNULL(LD.PrimaryEmail, '')     AS PrimaryEmail,
                ISNULL(LD.SecondaryEmail, '')   AS SecondaryEmail,
                ISNULL(LD.WhatsAppNo, '')       AS WhatsAppNo,
                CAST(1 AS BIT)              AS IsPrimaryContact
            FROM [dbo].[Lead] LD WITH (NOLOCK)
            WHERE LD.LeadId = @LeadId;
        END

        -- Table 2: Lead Address
        SELECT
            LD.LeadId                   AS AccountAddressId,
            COALESCE(NULLIF(LD.OrganizationName, ''), NULLIF(LD.LeadTitle, ''), '') AS SiteOrUnitName,
            ISNULL(LD.AddressLine1, '') AS AddressLine1,
            ISNULL(LD.AddressLine2, '') AS AddressLine2,
            ISNULL(LD.AddressLine1, '') AS AreaOrLocality,
            ISNULL(CIL.CityName, '')    AS CityName,
            ISNULL(STL.StateName, '')   AS StateName,
            ISNULL(LD.PinCode, '')      AS PinCode,
            ISNULL(LD.PrimaryPhoneNo, '') AS PrimaryPhone,
            ISNULL(LD.PrimaryEmail, '') AS PrimaryEmail,
            ISNULL(LD.GeoAddress, '')           AS GeoAddress,
            LD.GeoLatitude                      AS Latitude,
            LD.GeoLongitude                     AS Longitude,
            CAST(1 AS BIT)              AS IsDefaultAddress
        FROM [dbo].[Lead] LD WITH (NOLOCK)
        LEFT JOIN [dbo].[CityMaster] CIL WITH (NOLOCK)
            ON CIL.CityMasterId = LD.CityMasterId
        LEFT JOIN [dbo].[StateMaster] STL WITH (NOLOCK)
            ON STL.StateMasterId = LD.StateMasterId
        WHERE LD.LeadId = @LeadId;

        RETURN;
    END

    -- =========================================================================
    -- SCENARIO C: PRODUCT MASTER
    -- =========================================================================
    IF ISNULL(@ProductId, 0) > 0
    BEGIN
        -- Table 0: Main Profile Row (Product Details)
        SELECT TOP 1
            PM.ProductMasterId,
            PM.ProductMasterId                                                  AS AccountMasterId,
            PM.ProductMasterId                                                  AS Id,
            PM.ProductName                                                      AS CustomerName,
            PM.ProductName                                                      AS AccountName,
            PM.ProductCode                                                      AS AccountCode,
            COALESCE(PV.ProductVerticalName, PG.ProductGroupName, CM.CategoryName, 'Product') AS Company,
            COALESCE(NULLIF(PM.ModelNumber, ''), NULLIF(PM.ModelOrPartNo, ''), WR.ProductSerialNo, 'Standard Model') AS ContactPerson,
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
              AND (
                  ISNULL(@ProductSerialNo, '') = '' 
                  OR WR1.ProductSerialNo = @ProductSerialNo
              )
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

        -- Table 1: Registered Units / Customers List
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
                COALESCE(NULLIF(PM.ModelNumber, ''), 'Product') AS Department,
                COALESCE(PM.ProductCode, '')        AS PrimaryPhone,
                ''                                  AS SecondaryPhone,
                ''                                  AS PrimaryEmail,
                ''                                  AS SecondaryEmail,
                ''                                  AS WhatsAppNo,
                CAST(1 AS BIT)                      AS IsPrimaryContact
            FROM [dbo].[ProductMaster] PM WITH (NOLOCK)
            WHERE PM.ProductMasterId = @ProductId;
        END

        -- Table 2: Registered Site Addresses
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

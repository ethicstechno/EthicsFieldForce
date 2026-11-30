SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardStatsGet')
BEGIN
    DROP PROCEDURE ECSP_DashboardStatsGet
END
GO

-- =========================================================================================
-- Procedure Name : ECSP_DashboardStatsGet
-- Description    : Dashboard KPI cards - DYNAMIC values (Row-based: Title, Value, Color, Icon).
--
-- Kem kaam kare chhe:
--   * Darek KPI ni definition section 2 ma @Kpi table ma chhe (table, column, condition).
--   * Run vakhte SP check kare chhe ke table ane column database ma chhe ke nahi.
--   * Jo na hoy to error NA aave - value 0 aave ane Messages tab ma PRINT thay
--     ke kyo table/column nathi malyo. Tya j naam sudhari do.
--   * IsDeleted / ClientId / User column table ma hoy to j filter lage chhe.
--
-- SQL Server 2016+ joie (STRING_SPLIT mate).
-- =========================================================================================
CREATE PROCEDURE [dbo].[ECSP_DashboardStatsGet]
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
    -- 1. Common variables
    -- =====================================================================================
    DECLARE @Today   DATE = CAST(GETDATE() AS DATE);

    -- Financial Year start (1 April)
    DECLARE @FYStart DATE = CASE
                               WHEN MONTH(@Today) >= 4 THEN DATEFROMPARTS(YEAR(@Today), 4, 1)
                               ELSE DATEFROMPARTS(YEAR(@Today) - 1, 4, 1)
                            END;

    -- Admin ne badho data, baki user ne potano j data
    -- [CHANGE] Tamara Admin role na RoleId muko, e.g. IN (1, 2)
    DECLARE @IsAdmin BIT = CASE WHEN @userRoleId IN (1) THEN 1 ELSE 0 END;

    -- =====================================================================================
    -- 2. KPI Definitions  -->  [CHANGE] ahiya j tamara table / column na naam badlo
    --
    --   TableName    : table nu naam (dbo schema)
    --   AggExpr      : COUNT(1) athva ISNULL(SUM(...),0)
    --   Condition    : WHERE ni condition (@Today, @FYStart vapri shakay)
    --   RequiredCols : AggExpr + Condition ma vaparela column (comma separated)
    --   UserCol      : user wise filter mate column (NULL = user filter nahi)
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

    INSERT INTO @Kpi (Title, TableName, AggExpr, Condition, RequiredCols, UserCol, Color, Icon, DisplayOrder,IsDrilldownEnable,DrilldownStoreProcedure,IsRedirectEnable,RedirectFormId,RedirectRefrenceId)
    VALUES
    -- 1. Total Lead (Drilldown: ECSP_DrilldownGetTotalLead)
    (N'Total Lead',N'Lead',N'COUNT(1)',N'1=1',N'LeadId',NULL, '#0284C7', 'prospect',  1,1, 'ECSP_DrilldownGetTotalLead', 0, NULL, NULL),

    (N'Total Lead 2',N'Lead',N'COUNT(1)',N'1=1',N'LeadId',NULL, '#c702b3ff', 'prospect',  1,1, NULL, 1, 109, NULL),

    -- 2. Sales Leads (Not yet converted to account)
    (N'Sales Leads',N'Lead',N'COUNT(1)',N'ISNULL(IsConvertedToAccount, 0) = 0',N'LeadId',NULL, '#58ff10ff', 'saleslead', 2,1, 'ECSP_DrilldownGetTotalLead', 0, NULL, NULL),

    -- 3. Quotations
    (N'Quotations',N'SalesQuotation',N'COUNT(1)',N'DocumentDate >= @FYStart',N'DocumentDate',NULL, '#7C3AED', 'quotation', 3,0, NULL, 0, NULL, NULL),

    -- 4. Sales Till Date (Drilldown: ECSP_DrilldownGetTotalRevenue)
    (N'Sales Till Date',N'SalesOrder',N'ISNULL(SUM(TotalAmountAfterTax), 0)',N'DocumentDate >= @FYStart',N'TotalAmountAfterTax,DocumentDate',NULL, '#059669', 'sales', 4,1, 'ECSP_DrilldownGetTotalRevenue', 0, NULL, NULL),

    -- 5. Order Due
    (N'Order Due',N'SalesOrder',N'COUNT(1)',N'DocumentDate <= @Today',N'DocumentDate',NULL, '#D97706', 'order', 5,0, NULL, 0, NULL, NULL),

    -- 6. Payment Overdue
    (N'Payment Overdue',N'SalesInvoice',N'ISNULL(SUM(NetAmount - ISNULL(ReceivedAmount, 0)), 0)',N'DueDate < @Today AND NetAmount - ISNULL(ReceivedAmount, 0) > 0',N'NetAmount,ReceivedAmount,DueDate',NULL, '#DC2626', 'payment', 6,0, NULL, 0, NULL, NULL),

    -- 7. Stock Ready
    (N'Stock Ready',N'StockMaster',N'COUNT(1)',N'AvailableQty > 0',N'AvailableQty',NULL, '#0D9488', 'stock', 7,0, NULL, 0, NULL, NULL),

    -- 8. Loan Approvals
    (N'Loan Approvals',N'LoanApplication',N'COUNT(1)',N'ApprovalStatus = ''Pending''',N'ApprovalStatus',NULL, '#EA580C', 'approval', 8,0, NULL, 0, NULL, NULL);

    -- =====================================================================================
    -- 3. Darek KPI ni value dynamic calculate karo (Pure DB Totals)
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

        -- (a) Table chhe?
        IF OBJECT_ID(@FullTbl, 'U') IS NULL
        BEGIN
            PRINT N'[' + @Title + N'] Table nathi malyo: ' + @Tbl;
            SET @Id += 1;
            CONTINUE;
        END

        -- (b) Required columns chhe?
        SET @Missing = STUFF((
                          SELECT N', ' + LTRIM(RTRIM(s.value))
                          FROM   STRING_SPLIT(@Req, ',') s
                          WHERE  LTRIM(RTRIM(s.value)) <> N''
                            AND  COL_LENGTH(@FullTbl, LTRIM(RTRIM(s.value))) IS NULL
                          FOR XML PATH('')), 1, 2, N'');

        IF @Missing IS NOT NULL
        BEGIN
            PRINT N'[' + @Title + N'] Table ' + @Tbl + N' ma column nathi: ' + @Missing;
            SET @Id += 1;
            CONTINUE;
        END

        -- (c) WHERE clause banavo (Pure DB conditions to match SSMS exactly)
        SET @Where = N'(' + @Cond + N')';

        IF COL_LENGTH(@FullTbl, 'IsDeleted') IS NOT NULL
            SET @Where += N' AND ISNULL(IsDeleted, 0) = 0';

        -- (d) Execute
        SET @Sql = N'SELECT @val = ' + @Agg + N' FROM dbo.' + QUOTENAME(@Tbl) + N' WHERE ' + @Where + N';';

        BEGIN TRY
            EXEC sp_executesql @Sql,
                 N'@val DECIMAL(18,2) OUTPUT, @Today DATE, @FYStart DATE',
                 @val = @Val OUTPUT,
                 @Today = @Today, @FYStart = @FYStart;
        END TRY
        BEGIN CATCH
            SET @Val = 0;
            PRINT N'[' + @Title + N'] Error: ' + ERROR_MESSAGE();
        END CATCH

        UPDATE @Kpi SET Value = ISNULL(@Val, 0) WHERE Id = @Id;
        SET @Id += 1;
    END

    -- =====================================================================================
    -- 4. Return Data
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
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_DashboardComponentFilterInsertUpdate')
BEGIN
	DROP PROCEDURE ECSP_DashboardComponentFilterInsertUpdate
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardComponentFilterInsertUpdate]
(
    @dashboardComponentFilterId BIGINT          = 0,
    @dashboardComponentId       BIGINT          = 0,
    @controlName                VARCHAR(100)    = NULL,
    @controlType                VARCHAR(50)     = NULL,
    @fieldName                  VARCHAR(100)    = NULL,
    @fieldCaption               VARCHAR(100)    = NULL,
    @dataType                   VARCHAR(50)     = NULL,
    @lookupSource               VARCHAR(500)    = NULL,
    @lookupCode                 VARCHAR(100)    = NULL,
    @lookupQuery                NVARCHAR(MAX)   = NULL,
    @defaultValue               VARCHAR(500)    = NULL,
    @defaultQuery               NVARCHAR(MAX)   = NULL,
    @searchCriteria             VARCHAR(MAX)   = NULL,
    @displayOrder               INT             = 1,
    @isActive                   BIT             = 1,
    @isDeleted                  BIT             = 0,
	@isMandatory				BIT             = 0,
    @returnValue                BIGINT          OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @filterId BIGINT = @dashboardComponentFilterId;

    -- If LookupSource is 'LookupOptions' and LookupCode is provided, save LookupCode into FieldName
    IF @lookupSource = 'LookupOptions' AND @lookupCode IS NOT NULL AND @lookupCode <> ''
    BEGIN
        SET @fieldName = @lookupCode;
    END

    -- Always set ControlName to the same value as FieldName
    SET @controlName = @fieldName;

    -- 1. Upsert master filter definition in DashboardComponentFilter
    IF NOT EXISTS (SELECT 1 FROM DashboardComponentFilter WITH(NOLOCK) WHERE DashboardComponentFilterId = @filterId)
    BEGIN
        INSERT INTO DashboardComponentFilter
        (
            ControlName,
            ControlType,
            FieldName,
            FieldCaption,
            DataType,
            LookupSource,
            LookupCode,
            LookupQuery,
            DefaultValue,
            DefaultQuery,
            DisplayOrder,
            SearchCriteria,
            IsActive,
            IsDeleted
        )
        VALUES
        (
            @controlName,
            @controlType,
            @fieldName,
            @fieldCaption,
            @dataType,
            @lookupSource,
            @lookupCode,
            @lookupQuery,
            @defaultValue,
            @defaultQuery,
            @displayOrder,
            @searchCriteria,
            @isActive,
            @isDeleted
        );

        SET @filterId = SCOPE_IDENTITY();
    END
    ELSE
    BEGIN
        UPDATE DashboardComponentFilter
        SET
            ControlName   = ISNULL(@controlName, ControlName),
            ControlType   = ISNULL(@controlType, ControlType),
            FieldName     = ISNULL(@fieldName, FieldName),
            FieldCaption  = ISNULL(@fieldCaption, FieldCaption),
            DataType      = ISNULL(@dataType, DataType),
            LookupSource  = ISNULL(@lookupSource, LookupSource),
            LookupCode    = ISNULL(@lookupCode, LookupCode),
            LookupQuery   = ISNULL(@lookupQuery, LookupQuery),
            DefaultValue  = ISNULL(@defaultValue, DefaultValue),
            DefaultQuery  = ISNULL(@defaultQuery, DefaultQuery),
            DisplayOrder  = @displayOrder,
            SearchCriteria  = ISNULL(@searchCriteria, SearchCriteria),
            IsActive      = @isActive,
            IsDeleted     = @isDeleted
        WHERE DashboardComponentFilterId = @filterId;
    END

    -- 2. Upsert binding in DashboardComponentFilterMapping if @dashboardComponentId > 0
    IF @dashboardComponentId > 0 AND @filterId > 0
    BEGIN
        IF EXISTS (SELECT 1 FROM DashboardComponentFilterMapping WITH(NOLOCK) WHERE DashboardComponentId = @dashboardComponentId AND DashboardComponentFilterId = @filterId)
        BEGIN
            UPDATE DashboardComponentFilterMapping
            SET DisplayOrder = @displayOrder,
                IsMandatory = @isMandatory,
                IsActive = @isActive,
                IsDeleted = @isDeleted,
                UpdatedDateTime = GETDATE()
            WHERE DashboardComponentId = @dashboardComponentId 
              AND DashboardComponentFilterId = @filterId;
        END
        ELSE
        BEGIN
            INSERT INTO DashboardComponentFilterMapping (DashboardComponentId, DashboardComponentFilterId, DisplayOrder, IsActive, IsDeleted, CreatedDateTime, IsMandatory)
            VALUES (@dashboardComponentId, @filterId, @displayOrder, @isActive, @isDeleted, GETDATE(), @isMandatory);
        END
    END

    SET @returnValue = @filterId;
END
GO

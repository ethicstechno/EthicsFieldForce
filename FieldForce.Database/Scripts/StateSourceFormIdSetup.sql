-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for State
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblStateMaster if missing
IF COL_LENGTH('dbo.tblStateMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblStateMaster]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblStateMaster_SourceFormId] DEFAULT ((14));
END
GO

-- 2. Update spStateMaster_ListAll
IF OBJECT_ID('dbo.spStateMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spStateMaster_ListAll];
GO

CREATE PROCEDURE [dbo].[spStateMaster_ListAll]
    @pStateID INT,
    @pCountryId INT = 0,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        SM.StateID,
        SM.StateCode,
        SM.StateName,
        SM.IsActive,
        CM.CountryName,
        CM.CountryID,
        ISNULL(SM.SourceFormId, 14) AS SourceFormId,
        CASE WHEN SM.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
    FROM dbo.tblStateMaster SM WITH (NOLOCK)
    INNER JOIN dbo.tblCountryMaster CM ON CM.CountryID = SM.CountryID
    WHERE (@pStateID = 0 OR SM.StateID = @pStateID)
      AND (@pCountryId = 0 OR SM.CountryID = @pCountryId)
      AND (@pIsActive = -1 OR SM.IsActive = @pIsActive)
      AND (@pSourceFormId = 0 OR ISNULL(SM.SourceFormId, 14) = @pSourceFormId)
      AND SM.IsDeleted = 0
    ORDER BY SM.StateName ASC;
END
GO

-- 3. Update spStateMaster_Add
IF OBJECT_ID('dbo.spStateMaster_Add', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spStateMaster_Add];
GO

CREATE PROCEDURE [dbo].[spStateMaster_Add]
    @pStateID INT OUTPUT,
    @pCountryID INT,
    @pStateCode VARCHAR(2),
    @pStateName VARCHAR(50),
    @pIsActive BIT,
    @pCreateBy INT = NULL,
    @pSourceFormId BIGINT = 14
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = DATEADD(mi, 26, (DATEADD(HH, 5, GETUTCDATE())));
        DECLARE @iCommandID TINYINT = 1;

        SELECT @pStateID = ISNULL(MAX(StateID), 0) + 1
        FROM dbo.tblStateMaster WITH (NOLOCK);

        IF (RTRIM(LTRIM(@pStateCode)) = '' OR @pStateCode IS NULL)
        BEGIN
            RAISERROR('State code should not be blank', 16, 1);
        END

        IF (RTRIM(LTRIM(@pStateName)) = '' OR @pStateName IS NULL)
        BEGIN
            RAISERROR('State name should not be blank', 16, 1);
        END

        IF EXISTS (
            SELECT 1
            FROM dbo.tblStateMaster WITH (NOLOCK)
            WHERE StateName = @pStateName
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 14) = ISNULL(NULLIF(@pSourceFormId, 0), 14)
        )
        BEGIN
            RAISERROR('State Name already exists', 16, 2);
        END

        IF COLUMNPROPERTY(OBJECT_ID('dbo.tblStateMaster'), 'StateID', 'IsIdentity') = 1
        BEGIN
            INSERT INTO dbo.tblStateMaster
                (CountryId, StateCode, StateName, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, SourceFormId)
            VALUES
                (@pCountryID, @pStateCode, @pStateName, @pIsActive, 0, @iCommandID, @pCreateBy, @dCurrDateTime, ISNULL(NULLIF(@pSourceFormId, 0), 14));
            SET @pStateID = SCOPE_IDENTITY();
        END
        ELSE
        BEGIN
            INSERT INTO dbo.tblStateMaster
                (StateID, CountryId, StateCode, StateName, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, SourceFormId)
            VALUES
                (@pStateID, @pCountryID, @pStateCode, @pStateName, @pIsActive, 0, @iCommandID, @pCreateBy, @dCurrDateTime, ISNULL(NULLIF(@pSourceFormId, 0), 14));
        END

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO

-- 4. Update spStateMaster_Update
IF OBJECT_ID('dbo.spStateMaster_Update', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spStateMaster_Update];
GO

CREATE PROCEDURE [dbo].[spStateMaster_Update]
    @pStateID INT,
    @pCountryID INT,
    @pStateCode VARCHAR(2),
    @pStateName VARCHAR(50),
    @pIsActive BIT,
    @pUpdateBy INT = NULL,
    @pSourceFormId BIGINT = 14
AS
BEGIN
    BEGIN TRY
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = DATEADD(mi, 26, (DATEADD(HH, 5, GETUTCDATE())));
        DECLARE @iCommandID TINYINT = 2;

        IF EXISTS (
            SELECT 1
            FROM dbo.tblStateMaster WITH (NOLOCK)
            WHERE StateName = @pStateName
              AND StateID <> @pStateID
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 14) = ISNULL(NULLIF(@pSourceFormId, 0), 14)
        )
        BEGIN
            RAISERROR('State Name already exists', 16, 2);
        END

        UPDATE dbo.tblStateMaster WITH (ROWLOCK)
        SET CountryID = @pCountryID,
            StateCode = @pStateCode,
            StateName = @pStateName,
            IsActive = @pIsActive,
            CommandID = @iCommandID,
            UpdateBy = @pUpdateBy,
            UpdateDateTime = @dCurrDateTime
        WHERE StateID = @pStateID;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO

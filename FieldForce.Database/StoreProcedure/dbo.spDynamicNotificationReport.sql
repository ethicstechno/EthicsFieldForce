IF OBJECT_ID('dbo.spDynamicNotificationReport', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDynamicNotificationReport];
GO

CREATE PROCEDURE spDynamicNotificationReport
(
    @pParameterString VARCHAR(MAX) = '',
    @pUserId DECIMAL = 0
)
AS
BEGIN
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
    SET NOCOUNT ON;

    DECLARE @SQLQuery VARCHAR(MAX);

    CREATE TABLE #CriteriaDetails
    (
        AutoId INT IDENTITY(1, 1),
        Value NVARCHAR(MAX)
    );

    -- Split incoming filter string
    INSERT INTO #CriteriaDetails
    EXEC SplitStringByDelimiter @pParameterString, 'AND';

    DECLARE @Position INT, @Piece NVARCHAR(MAX), @StartIndex INT, @NEWcriteria VARCHAR(MAX) = '', @TYPE VARCHAR(50);

    SET @StartIndex = 1;
    SELECT @Position = COUNT(1) FROM #CriteriaDetails;

    WHILE @Position >= @StartIndex
    BEGIN
        SELECT @Piece = Value FROM #CriteriaDetails WHERE AutoId = @StartIndex;

        -- ReportType for notifications
        IF (RTRIM(LTRIM(@Piece)) IN ('ReportType = 1','ReportType = 2','ReportType = 3'))
        BEGIN
            SET @TYPE = RTRIM(LTRIM(@Piece));
        END
        ELSE IF (RTRIM(LTRIM(@Piece)) != '')
        BEGIN
            SET @NEWcriteria = @NEWcriteria + ' AND ' + RTRIM(LTRIM(@Piece));
        END

        SET @StartIndex = @StartIndex + 1;
    END;

    -- Base Query
    SET @SQLQuery = '
        SELECT DISTINCT
              N.NotificationId
            , N.NotificationTitle
            , N.NotificationMessage
            , N.TableName
            , N.TransactionId
            , N.MessageSentDevice
            , N.NotificationType
            , N.EntryDateTime
            , UFrom.FirstName + '' '' + UFrom.LastName AS FromUser
            , UTo.FirstName + '' '' + UTo.LastName AS ToUser
            , ND.SentDateTime
            , ND.IsRead
            , ND.ReadDatetime
            , ND.FirebaseAPIStatus
        FROM tblNotification N WITH (NOLOCK)
        INNER JOIN tblNotificationDetails ND WITH (NOLOCK) ON N.NotificationId = ND.NotificationId
        INNER JOIN tblUsers UFrom WITH (NOLOCK) ON UFrom.UserId = N.FromUserMasterId
        INNER JOIN tblUsers UTo   WITH (NOLOCK) ON UTo.UserId   = ND.ToUserMasterId
        WHERE 1=1 ' + @NEWcriteria;

    IF(@TYPE = 'ReportType = 2') -- Only Unread
    BEGIN
        SET @SQLQuery = @SQLQuery + ' AND ND.IsRead = 0';
    END

    IF(@TYPE = 'ReportType = 3') -- Only Read
    BEGIN
        SET @SQLQuery = @SQLQuery + ' AND ND.IsRead = 1';
    END

    -- Order by latest first
    SET @SQLQuery = @SQLQuery + ' ORDER BY N.NotificationId DESC';

    --PRINT(@SQLQuery);
    EXEC (@SQLQuery);

    -- Cleanup
    IF OBJECT_ID('tempdb.dbo.#CriteriaDetails','U') IS NOT NULL
    BEGIN
        DROP TABLE #CriteriaDetails;
    END

END
GO

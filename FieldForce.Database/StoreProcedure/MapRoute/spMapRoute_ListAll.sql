SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spMapRoute_ListAll')
    DROP PROCEDURE dbo.spMapRoute_ListAll;
GO

CREATE PROCEDURE [dbo].[spMapRoute_ListAll]
    @pUserId INT = 0,
    @pStartDate DATE = NULL,
    @pEndDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SET @pStartDate = ISNULL(@pStartDate, CAST(GETDATE() AS DATE));
    SET @pEndDate = ISNULL(@pEndDate, @pStartDate);

    ;WITH RoutePoints AS (
        -- 1. PunchIn
        SELECT
            ISNULL(A.UserId, A.CreateBy) AS UserId,
            LTRIM(RTRIM(CONCAT(ISNULL(U.FirstName, ''), ' ', ISNULL(U.LastName, '')))) AS UserName,
            'PunchIn' AS Locationtype,
            CAST(A.PunchInLatitude AS FLOAT) AS Latitude,
            CAST(A.PunchInLongitude AS FLOAT) AS Longitude,
            ISNULL(A.PunchInLocation, '') AS [Location],
            CONVERT(VARCHAR(15), A.PunchInDateTime, 100) AS LocationTime,
            CONVERT(VARCHAR(20), A.PunchInDateTime, 106) AS TripDate,
            A.PunchInDateTime AS EventDateTime,
            'Punch In' AS Title,
            CAST(0 AS FLOAT) AS MapKM,
            CAST(0 AS FLOAT) AS ReadingKM
        FROM dbo.tblUserAttendance A WITH (NOLOCK)
        INNER JOIN dbo.tblUsers U WITH (NOLOCK) ON U.UserId = ISNULL(A.UserId, A.CreateBy)
        WHERE ISNULL(A.IsActive, 1) = 1
          AND (@pUserId = 0 OR ISNULL(A.UserId, A.CreateBy) = @pUserId)
          AND CAST(A.PunchInDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate
          AND A.PunchInLatitude IS NOT NULL AND A.PunchInLongitude IS NOT NULL
          AND A.PunchInLatitude <> 0 AND A.PunchInLongitude <> 0

        UNION ALL

        -- 2. Trip Start
        SELECT
            ISNULL(T.UserId, T.CreateBy) AS UserId,
            LTRIM(RTRIM(CONCAT(ISNULL(U.FirstName, ''), ' ', ISNULL(U.LastName, '')))) AS UserName,
            'TripStart' AS Locationtype,
            CAST(T.FromPlaceLatitude AS FLOAT) AS Latitude,
            CAST(T.FromPlaceLongitude AS FLOAT) AS Longitude,
            ISNULL(T.FromPlace, '') AS [Location],
            CONVERT(VARCHAR(15), T.CreateDateTime, 100) AS LocationTime,
            CONVERT(VARCHAR(20), T.CreateDateTime, 106) AS TripDate,
            T.CreateDateTime AS EventDateTime,
            'Trip Start' AS Title,
            CAST(0 AS FLOAT) AS MapKM,
            CAST(ISNULL(T.StartMeterReading, 0) AS FLOAT) AS ReadingKM
        FROM dbo.tblTripMaster T WITH (NOLOCK)
        INNER JOIN dbo.tblUsers U WITH (NOLOCK) ON U.UserId = ISNULL(T.UserId, T.CreateBy)
        WHERE ISNULL(T.IsActive, 1) = 1
          AND ISNULL(T.IsDeleted, 0) = 0
          AND (@pUserId = 0 OR ISNULL(T.UserId, T.CreateBy) = @pUserId)
          AND CAST(T.CreateDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate
          AND T.FromPlaceLatitude IS NOT NULL AND T.FromPlaceLongitude IS NOT NULL
          AND T.FromPlaceLatitude <> 0 AND T.FromPlaceLongitude <> 0

        UNION ALL

        -- 3. Visits
        SELECT
            V.CreateBy AS UserId,
            LTRIM(RTRIM(CONCAT(ISNULL(U.FirstName, ''), ' ', ISNULL(U.LastName, '')))) AS UserName,
            'Visit' AS Locationtype,
            CAST(V.Latitude AS FLOAT) AS Latitude,
            CAST(V.Longitude AS FLOAT) AS Longitude,
            ISNULL(V.[Location], '') AS [Location],
            CONVERT(VARCHAR(15), V.CreateDateTime, 100) AS LocationTime,
            CONVERT(VARCHAR(20), V.CreateDateTime, 106) AS TripDate,
            V.CreateDateTime AS EventDateTime,
            ISNULL(AM.AccountName, ISNULL(V.ContactPersonName, 'Customer Visit')) AS Title,
            CAST(ISNULL(V.MapKM, 0) AS FLOAT) AS MapKM,
            CAST(0 AS FLOAT) AS ReadingKM
        FROM dbo.tblVisit V WITH (NOLOCK)
        INNER JOIN dbo.tblUsers U WITH (NOLOCK) ON U.UserId = V.CreateBy
        LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = V.AccountMasterId
        WHERE ISNULL(V.IsActive, 1) = 1
          AND (@pUserId = 0 OR V.CreateBy = @pUserId)
          AND CAST(V.CreateDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate
          AND V.Latitude IS NOT NULL AND V.Longitude IS NOT NULL
          AND V.Latitude <> 0 AND V.Longitude <> 0

        UNION ALL

        -- 4. Intermediate GPS pings
        SELECT
            L.CreateBy AS UserId,
            LTRIM(RTRIM(CONCAT(ISNULL(U.FirstName, ''), ' ', ISNULL(U.LastName, '')))) AS UserName,
            'Intermediate' AS Locationtype,
            CAST(L.Latitude AS FLOAT) AS Latitude,
            CAST(L.Longitude AS FLOAT) AS Longitude,
            ISNULL(L.[Location], '') AS [Location],
            CONVERT(VARCHAR(15), L.CreateDateTime, 100) AS LocationTime,
            CONVERT(VARCHAR(20), L.CreateDateTime, 106) AS TripDate,
            L.CreateDateTime AS EventDateTime,
            'GPS Ping' AS Title,
            CAST(0 AS FLOAT) AS MapKM,
            CAST(0 AS FLOAT) AS ReadingKM
        FROM dbo.tblUserTripLocation L WITH (NOLOCK)
        INNER JOIN dbo.tblUsers U WITH (NOLOCK) ON U.UserId = L.CreateBy
        WHERE (@pUserId = 0 OR L.CreateBy = @pUserId)
          AND CAST(L.CreateDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate
          AND L.Latitude <> 0 AND L.Longitude <> 0

        UNION ALL

        -- 5. Trip End
        SELECT
            ISNULL(T.UserId, T.CreateBy) AS UserId,
            LTRIM(RTRIM(CONCAT(ISNULL(U.FirstName, ''), ' ', ISNULL(U.LastName, '')))) AS UserName,
            'TripEnd' AS Locationtype,
            CAST(ISNULL(T.EndTripLatitude, T.ToPlaceLatitude) AS FLOAT) AS Latitude,
            CAST(ISNULL(T.EndTripLongitude, T.ToPlaceLongitude) AS FLOAT) AS Longitude,
            ISNULL(T.EndTripLocation, ISNULL(T.ToPlace, '')) AS [Location],
            CONVERT(VARCHAR(15), T.TripCompletionDateTime, 100) AS LocationTime,
            CONVERT(VARCHAR(20), T.TripCompletionDateTime, 106) AS TripDate,
            T.TripCompletionDateTime AS EventDateTime,
            'Trip End' AS Title,
            CAST(ISNULL(T.TotalTripKm, ISNULL(T.TotalKM, 0)) AS FLOAT) AS MapKM,
            CAST(ISNULL(T.EndMeterReading, 0) AS FLOAT) AS ReadingKM
        FROM dbo.tblTripMaster T WITH (NOLOCK)
        INNER JOIN dbo.tblUsers U WITH (NOLOCK) ON U.UserId = ISNULL(T.UserId, T.CreateBy)
        WHERE ISNULL(T.IsActive, 1) = 1
          AND ISNULL(T.IsDeleted, 0) = 0
          AND T.TripCompletionDateTime IS NOT NULL
          AND (@pUserId = 0 OR ISNULL(T.UserId, T.CreateBy) = @pUserId)
          AND CAST(T.TripCompletionDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate
          AND ISNULL(T.EndTripLatitude, T.ToPlaceLatitude) IS NOT NULL
          AND ISNULL(T.EndTripLongitude, T.ToPlaceLongitude) IS NOT NULL
          AND ISNULL(T.EndTripLatitude, T.ToPlaceLatitude) <> 0
          AND ISNULL(T.EndTripLongitude, T.ToPlaceLongitude) <> 0

        UNION ALL

        -- 6. PunchOut
        SELECT
            ISNULL(A.UserId, A.CreateBy) AS UserId,
            LTRIM(RTRIM(CONCAT(ISNULL(U.FirstName, ''), ' ', ISNULL(U.LastName, '')))) AS UserName,
            'PunchOut' AS Locationtype,
            CAST(A.PunchOutLatitude AS FLOAT) AS Latitude,
            CAST(A.PunchOutLongitude AS FLOAT) AS Longitude,
            ISNULL(A.PunchOutLocation, '') AS [Location],
            CONVERT(VARCHAR(15), A.PunchOutDateTime, 100) AS LocationTime,
            CONVERT(VARCHAR(20), A.PunchOutDateTime, 106) AS TripDate,
            A.PunchOutDateTime AS EventDateTime,
            'Punch Out' AS Title,
            CAST(0 AS FLOAT) AS MapKM,
            CAST(0 AS FLOAT) AS ReadingKM
        FROM dbo.tblUserAttendance A WITH (NOLOCK)
        INNER JOIN dbo.tblUsers U WITH (NOLOCK) ON U.UserId = ISNULL(A.UserId, A.CreateBy)
        WHERE ISNULL(A.IsActive, 1) = 1
          AND A.PunchOutDateTime IS NOT NULL
          AND (@pUserId = 0 OR ISNULL(A.UserId, A.CreateBy) = @pUserId)
          AND CAST(A.PunchOutDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate
          AND A.PunchOutLatitude IS NOT NULL AND A.PunchOutLongitude IS NOT NULL
          AND A.PunchOutLatitude <> 0 AND A.PunchOutLongitude <> 0
    )
    SELECT
        UserId,
        UserName,
        Locationtype,
        Latitude,
        Longitude,
        [Location],
        LocationTime,
        TripDate,
        EventDateTime,
        Title,
        MapKM,
        ReadingKM
    FROM RoutePoints
    ORDER BY EventDateTime ASC;
END
GO

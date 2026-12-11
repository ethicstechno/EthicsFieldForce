SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spLiveLocationMap_ListAll')
    DROP PROCEDURE dbo.spLiveLocationMap_ListAll;
GO

CREATE PROCEDURE [dbo].[spLiveLocationMap_ListAll]
    @pUserId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    WITH CombinedLocations AS (
        -- PunchIn records
        SELECT
            ISNULL(A.UserId, A.CreateBy) AS UserId,
            LTRIM(RTRIM(
                CONCAT(
                    ISNULL(U.FirstName, ''),
                    CASE WHEN ISNULL(U.MiddleName, '') <> '' THEN ' ' + U.MiddleName ELSE '' END,
                    CASE WHEN ISNULL(U.LastName, '') <> '' THEN ' ' + U.LastName ELSE '' END
                )
            )) AS UserName,
            ISNULL(U.PersonalMobileNo, '') AS PersonalMobileNo,
            CAST(A.PunchInLatitude AS FLOAT) AS Latitude,
            CAST(A.PunchInLongitude AS FLOAT) AS Longitude,
            ISNULL(A.PunchInLocation, '') AS [Location],
            'PunchIn' AS Locationtype,
            CONVERT(VARCHAR(15), A.PunchInDateTime, 100) AS LocationTime,
            CONVERT(VARCHAR(20), A.PunchInDateTime, 106) AS TripDate,
            A.PunchInDateTime AS EventDateTime
        FROM dbo.tblUserAttendance A WITH (NOLOCK)
        INNER JOIN dbo.tblUsers U WITH (NOLOCK)
            ON U.UserId = ISNULL(A.UserId, A.CreateBy)
        WHERE ISNULL(A.IsActive, 1) = 1
          AND ISNULL(U.IsActive, 1) = 1
          AND ISNULL(U.IsDeleted, 0) = 0
          AND A.PunchInLatitude IS NOT NULL
          AND A.PunchInLongitude IS NOT NULL
          AND A.PunchInLatitude <> 0
          AND A.PunchInLongitude <> 0
          AND (@pUserId = 0 OR ISNULL(A.UserId, A.CreateBy) = @pUserId)

        UNION ALL

        -- PunchOut records
        SELECT
            ISNULL(A.UserId, A.CreateBy) AS UserId,
            LTRIM(RTRIM(
                CONCAT(
                    ISNULL(U.FirstName, ''),
                    CASE WHEN ISNULL(U.MiddleName, '') <> '' THEN ' ' + U.MiddleName ELSE '' END,
                    CASE WHEN ISNULL(U.LastName, '') <> '' THEN ' ' + U.LastName ELSE '' END
                )
            )) AS UserName,
            ISNULL(U.PersonalMobileNo, '') AS PersonalMobileNo,
            CAST(A.PunchOutLatitude AS FLOAT) AS Latitude,
            CAST(A.PunchOutLongitude AS FLOAT) AS Longitude,
            ISNULL(A.PunchOutLocation, '') AS [Location],
            'PunchOut' AS Locationtype,
            CONVERT(VARCHAR(15), A.PunchOutDateTime, 100) AS LocationTime,
            CONVERT(VARCHAR(20), A.PunchOutDateTime, 106) AS TripDate,
            A.PunchOutDateTime AS EventDateTime
        FROM dbo.tblUserAttendance A WITH (NOLOCK)
        INNER JOIN dbo.tblUsers U WITH (NOLOCK)
            ON U.UserId = ISNULL(A.UserId, A.CreateBy)
        WHERE ISNULL(A.IsActive, 1) = 1
          AND ISNULL(U.IsActive, 1) = 1
          AND ISNULL(U.IsDeleted, 0) = 0
          AND A.PunchOutDateTime IS NOT NULL
          AND A.PunchOutLatitude IS NOT NULL
          AND A.PunchOutLongitude IS NOT NULL
          AND A.PunchOutLatitude <> 0
          AND A.PunchOutLongitude <> 0
          AND (@pUserId = 0 OR ISNULL(A.UserId, A.CreateBy) = @pUserId)
    ),
    LatestPerUser AS (
        SELECT
            UserId,
            UserName,
            PersonalMobileNo,
            Latitude,
            Longitude,
            [Location],
            Locationtype,
            LocationTime,
            TripDate,
            EventDateTime,
            ROW_NUMBER() OVER (PARTITION BY UserId ORDER BY EventDateTime DESC) AS RowNum
        FROM CombinedLocations
    )
    SELECT
        UserId,
        UserName,
        PersonalMobileNo,
        Latitude,
        Longitude,
        [Location],
        Locationtype,
        LocationTime,
        TripDate,
        EventDateTime
    FROM LatestPerUser
    WHERE RowNum = 1
    ORDER BY EventDateTime DESC, UserName ASC;
END
GO

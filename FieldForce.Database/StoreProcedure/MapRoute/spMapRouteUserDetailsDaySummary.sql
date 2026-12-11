SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spMapRouteUserDetailsDaySummary')
    DROP PROCEDURE dbo.spMapRouteUserDetailsDaySummary;
GO

CREATE PROCEDURE [dbo].[spMapRouteUserDetailsDaySummary]
    @pUserId INT = 0,
    @pStartDate DATE = NULL,
    @pEndDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SET @pStartDate = ISNULL(@pStartDate, CAST(GETDATE() AS DATE));
    SET @pEndDate = ISNULL(@pEndDate, @pStartDate);

    DECLARE @UserName VARCHAR(150) = '';
    DECLARE @PersonalMobileNo VARCHAR(20) = '';
    DECLARE @IMEINumber VARCHAR(50) = '';

    SELECT TOP 1
        @UserName = LTRIM(RTRIM(CONCAT(ISNULL(FirstName, ''), ' ', ISNULL(LastName, '')))),
        @PersonalMobileNo = ISNULL(PersonalMobileNo, ''),
        @IMEINumber = ISNULL(IMEINumber, '')
    FROM dbo.tblUsers WITH (NOLOCK)
    WHERE UserId = @pUserId;

    DECLARE @FirstPunchIn DATETIME = NULL;
    DECLARE @LastPunchOut DATETIME = NULL;
    DECLARE @AttendanceStatus VARCHAR(50) = 'Absent';

    SELECT
        @FirstPunchIn = MIN(PunchInDateTime),
        @LastPunchOut = MAX(PunchOutDateTime)
    FROM dbo.tblUserAttendance WITH (NOLOCK)
    WHERE ISNULL(IsActive, 1) = 1
      AND ISNULL(UserId, CreateBy) = @pUserId
      AND CAST(PunchInDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate;

    IF @FirstPunchIn IS NOT NULL
        SET @AttendanceStatus = CASE WHEN @LastPunchOut IS NOT NULL THEN 'Present (Completed)' ELSE 'Punched In' END;

    DECLARE @WorkingMinutes INT = CASE
        WHEN @FirstPunchIn IS NOT NULL AND @LastPunchOut IS NOT NULL THEN DATEDIFF(MINUTE, @FirstPunchIn, @LastPunchOut)
        WHEN @FirstPunchIn IS NOT NULL THEN DATEDIFF(MINUTE, @FirstPunchIn, GETDATE())
        ELSE 0
    END;

    DECLARE @FirstTripStart DATETIME = NULL;
    DECLARE @LastTripEnd DATETIME = NULL;
    DECLARE @StartMeterReading INT = 0;
    DECLARE @EndMeterReading INT = 0;
    DECLARE @StartMeterReadingPhoto VARCHAR(300) = '';
    DECLARE @EndMeterReadingPhoto VARCHAR(300) = '';
    DECLARE @MapKM FLOAT = 0;

    SELECT TOP 1
        @StartMeterReading = ISNULL(StartMeterReading, 0),
        @StartMeterReadingPhoto = ISNULL(StartMeterReadingPhoto, ''),
        @FirstTripStart = CreateDateTime
    FROM dbo.tblTripMaster WITH (NOLOCK)
    WHERE ISNULL(IsActive, 1) = 1 AND ISNULL(IsDeleted, 0) = 0
      AND ISNULL(UserId, CreateBy) = @pUserId
      AND CAST(CreateDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate
    ORDER BY CreateDateTime ASC;

    SELECT TOP 1
        @EndMeterReading = ISNULL(EndMeterReading, 0),
        @EndMeterReadingPhoto = ISNULL(EndMeterReadingPhoto, ''),
        @LastTripEnd = TripCompletionDateTime
    FROM dbo.tblTripMaster WITH (NOLOCK)
    WHERE ISNULL(IsActive, 1) = 1 AND ISNULL(IsDeleted, 0) = 0
      AND ISNULL(UserId, CreateBy) = @pUserId
      AND CAST(CreateDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate
    ORDER BY CreateDateTime DESC;

    SELECT
        @MapKM = ISNULL(SUM(ISNULL(TotalTripKm, ISNULL(TotalKM, 0))), 0)
    FROM dbo.tblTripMaster WITH (NOLOCK)
    WHERE ISNULL(IsActive, 1) = 1 AND ISNULL(IsDeleted, 0) = 0
      AND ISNULL(UserId, CreateBy) = @pUserId
      AND CAST(CreateDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate;

    DECLARE @ReadingKM FLOAT = CASE
        WHEN @EndMeterReading > @StartMeterReading AND @StartMeterReading > 0
            THEN CAST(@EndMeterReading - @StartMeterReading AS FLOAT)
        ELSE 0
    END;

    DECLARE @TravelMinutes INT = CASE
        WHEN @FirstTripStart IS NOT NULL AND @LastTripEnd IS NOT NULL THEN DATEDIFF(MINUTE, @FirstTripStart, @LastTripEnd)
        ELSE 0
    END;

    DECLARE @VisitCount INT = (
        SELECT COUNT(1) FROM dbo.tblVisit WITH (NOLOCK)
        WHERE ISNULL(IsActive, 1) = 1 AND CreateBy = @pUserId
          AND CAST(CreateDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate
    );

    DECLARE @InquiryCount INT = (
        SELECT COUNT(1) FROM dbo.tblInquiry WITH (NOLOCK)
        WHERE ISNULL(IsActive, 1) = 1 AND CreateBy = @pUserId
          AND CAST(CreateDateTime AS DATE) BETWEEN @pStartDate AND @pEndDate
    );

    DECLARE @OrderCount INT = (
        SELECT COUNT(1) FROM dbo.tblOrder WITH (NOLOCK)
        WHERE ISNULL(IsActive, 1) = 1 AND CreateBy = @pUserId
          AND CAST(OrderDate AS DATE) BETWEEN @pStartDate AND @pEndDate
    );

    DECLARE @PhoneModelNo VARCHAR(100) = '';
    DECLARE @LastBatteryPercentage VARCHAR(50) = '';
    DECLARE @PhoneBrandName VARCHAR(100) = '';
    DECLARE @PhoneOSVersion VARCHAR(100) = '';

    SELECT TOP 1
        @PhoneModelNo = ISNULL(PhoneModelNo, ''),
        @LastBatteryPercentage = ISNULL(BatteryPercentage, ''),
        @PhoneBrandName = ISNULL(PhoneBrandName, ''),
        @PhoneOSVersion = ISNULL(PhoneOSVersion, ''),
        @IMEINumber = CASE WHEN ISNULL(IMEINumber, '') <> '' THEN IMEINumber ELSE @IMEINumber END
    FROM dbo.tblUserLoginHistory WITH (NOLOCK)
    WHERE UserId = @pUserId
    ORDER BY LoginDateTime DESC;

    SELECT
        @pUserId AS UserId,
        @UserName AS UserName,
        @PersonalMobileNo AS PersonalMobileNo,
        @AttendanceStatus AS AttendanceStatus,
        CONCAT(@WorkingMinutes / 60, 'h ', @WorkingMinutes % 60, 'm') AS WorkingHours,
        CONCAT(@TravelMinutes / 60, 'h ', @TravelMinutes % 60, 'm') AS TravelTime,
        ROUND(@MapKM, 2) AS MapKM,
        ROUND(@ReadingKM, 2) AS ReadingKM,
        @VisitCount AS VisitCount,
        @InquiryCount AS InquiryCount,
        @OrderCount AS OrderCount,
        @StartMeterReading AS StartMeterReading,
        @EndMeterReading AS EndMeterReading,
        @StartMeterReadingPhoto AS StartMeterReadingPhoto,
        @EndMeterReadingPhoto AS EndMeterReadingPhoto,
        @PhoneModelNo AS PhoneModelNo,
        @LastBatteryPercentage AS LastBatteryPercentage,
        @IMEINumber AS IMEINumber,
        @PhoneBrandName AS PhoneBrandName,
        @PhoneOSVersion AS PhoneOSVersion;
END
GO

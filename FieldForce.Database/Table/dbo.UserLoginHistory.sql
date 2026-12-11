IF OBJECT_ID('dbo.UserLoginHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserLoginHistory]
    (
        [UserLoginHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [UserMasterId] numeric(18,0) NULL,
        [UserLoginSessionId] numeric(18,0) NULL,
        [LoginMethod] varchar(20) NOT NULL,
        [LoginIdentifier] varchar(150) NULL,
        [LoginStatus] varchar(20) NOT NULL,
        [FailureReason] varchar(250) NULL,
        [DeviceId] varchar(50) NULL,
        [DeviceType] varchar(50) NULL,
        [DeviceName] varchar(200) NULL,
        [BrowserName] varchar(100) NULL,
        [BrowserVersion] varchar(50) NULL,
        [OperatingSystem] varchar(100) NULL,
        [IPAddress] varchar(50) NULL,
        [GeoLocation] varchar(250) NULL,
        [Latitude] decimal(9,6) NULL,
        [Longitude] decimal(9,6) NULL,
        [LoginDateTime] datetime NOT NULL DEFAULT (getdate()),
        [LogoutDateTime] datetime NULL,
        [AppVersion] varchar(20) NULL DEFAULT ('0.3'),
        [PushNotificationToken] nvarchar(1000) NULL,
        [CreatedDateTime] datetime NOT NULL DEFAULT (getdate()),
        PRIMARY KEY ([UserLoginHistoryId])
    );
END
GO

IF OBJECT_ID('dbo.UserLoginSession', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserLoginSession]
    (
        [UserLoginSessionId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [UserMasterId] numeric(18,0) NULL,
        [LoginMethod] varchar(20) NOT NULL,
        [LoginIdentifier] varchar(150) NULL,
        [RefreshTokenHash] varchar(500) NOT NULL,
        [AccessTokenJTI] varchar(100) NULL,
        [DeviceId] varchar(50) NULL,
        [DeviceType] varchar(50) NULL,
        [DeviceName] varchar(200) NULL,
        [BrowserName] varchar(100) NULL,
        [BrowserVersion] varchar(50) NULL,
        [OperatingSystem] varchar(100) NULL,
        [IPAddress] varchar(50) NULL,
        [CreatedDateTime] datetime NOT NULL DEFAULT (getdate()),
        [ExpireDateTime] datetime NOT NULL,
        [IsRevoked] bit NOT NULL DEFAULT ((0)),
        [RevokedDateTime] datetime NULL,
        [LastAccessDateTime] datetime NULL,
        [RevokedReason] varchar(100) NULL,
        PRIMARY KEY ([UserLoginSessionId])
    );
END
GO

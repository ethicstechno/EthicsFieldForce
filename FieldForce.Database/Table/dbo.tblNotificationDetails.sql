IF OBJECT_ID('dbo.tblNotificationDetails', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblNotificationDetails]
    (
        [NotificationDetailsId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [NotificationId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [ToUserMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [SentDateTime] datetime NULL DEFAULT (''),
        [IsRead] bit NOT NULL,
        [ReadDatetime] datetime NULL DEFAULT (''),
        [EntryUserMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [EntryDateTime] datetime NULL,
        [EntryVersion] varchar(12) NULL,
        [EditUserMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [EditDateTime] datetime NULL,
        [EditVersion] varchar(12) NULL,
        [FirebaseAPIStatus] bit NOT NULL DEFAULT ((0)),
        PRIMARY KEY ([NotificationDetailsId])
    );
END
GO

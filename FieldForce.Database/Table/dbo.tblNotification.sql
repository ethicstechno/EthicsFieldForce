IF OBJECT_ID('dbo.tblNotification', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblNotification]
    (
        [NotificationId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [FromUserMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [NotificationTitle] varchar(250) NULL DEFAULT (''),
        [NotificationMessage] nvarchar(4000) NULL DEFAULT (''),
        [FormId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [TableName] varchar(100) NULL DEFAULT (''),
        [TransactionId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [MessageSentDevice] varchar(250) NULL DEFAULT (''),
        [NotificationType] tinyint NOT NULL DEFAULT ((0)),
        [EntryUserMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [EntryDateTime] datetime NULL,
        [EntryVersion] varchar(12) NULL,
        [EditUserMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [EditDateTime] datetime NULL,
        [EditVersion] varchar(12) NULL,
        PRIMARY KEY ([NotificationId])
    );
END
GO

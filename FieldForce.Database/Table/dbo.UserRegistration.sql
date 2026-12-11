IF OBJECT_ID('dbo.UserRegistration', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserRegistration]
    (
        [UserRegistrationId] decimal(18,0) IDENTITY(1,1) NOT NULL,
        [FirstName] varchar(25) NOT NULL,
        [LastName] varchar(25) NOT NULL,
        [Password] nvarchar(50) NOT NULL,
        [MobileNo] varchar(25) NOT NULL,
        [EmailId] varchar(50) NOT NULL,
        [Type] tinyint NOT NULL,
        [Status] tinyint NOT NULL,
        [EntryDatetime] datetime NULL,
        [EditDateTime] datetime NULL,
        [EntryUserMasterId] decimal(18,0) NULL,
        [EditUserMasterId] decimal(18,0) NULL,
        PRIMARY KEY ([UserRegistrationId])
    );
END
GO

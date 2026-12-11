IF OBJECT_ID('dbo.XXAccountMaster2', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[XXAccountMaster2]
    (
        [Category] nvarchar(255) NULL,
        [AccountName] nvarchar(255) NULL,
        [Address] nvarchar(255) NULL,
        [Area] nvarchar(255) NULL,
        [City] nvarchar(255) NULL,
        [CityId] float NULL,
        [PinCode] nvarchar(255) NULL,
        [PhoneNo] nvarchar(255) NULL,
        [Email] nvarchar(255) NULL,
        [ContactPersonName] nvarchar(255) NULL,
        [ContactPersonPhoneNo] nvarchar(255) NULL,
        [UserName] nvarchar(255) NULL,
        [UserId] float NULL
    );
END
GO

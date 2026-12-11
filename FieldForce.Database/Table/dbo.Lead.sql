IF OBJECT_ID('dbo.Lead', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Lead]
    (
        [LeadId] decimal(18,0) IDENTITY(1,1) NOT NULL,
        [Name] varchar(50) NOT NULL,
        [MobileNo] decimal(18,0) NOT NULL,
        [EmailId] varchar(50) NOT NULL,
        [Type] tinyint NOT NULL,
        [FilePath] varchar(500) NOT NULL,
        [Notes] text NOT NULL,
        [EntryDatetime] datetime NULL,
        [EditDateTime] datetime NULL,
        [EntryUserMasterId] decimal(18,0) NULL,
        [EditUserMasterId] decimal(18,0) NULL,
        PRIMARY KEY ([LeadId])
    );
END
GO

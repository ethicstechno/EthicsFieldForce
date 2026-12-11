IF OBJECT_ID('dbo.tblVersionMaster', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblVersionMaster]
    (
        [VersionMasterId] int IDENTITY(1,1) NOT NULL,
        [CurrentVerison] varchar(15) NULL,
        [URLName] nvarchar(1000) NULL,
        [ApplicationType] bit NULL,
        [ForceUpdate] bit NULL,
        PRIMARY KEY ([VersionMasterId])
    );
END
GO

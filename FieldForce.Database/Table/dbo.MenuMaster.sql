IF OBJECT_ID('dbo.MenuMaster', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[MenuMaster]
    (
        [MenuHierarchy] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [MenuLevel] smallint NULL DEFAULT ((0)),
        [FormId] numeric(18,0) NULL DEFAULT ((0)),
        [MenuText] nvarchar(50) NULL,
        [MenuDescription] nvarchar(255) NULL,
        [NavigationUrl] nvarchar(255) NULL,
        [ParentId] int NULL DEFAULT ((0)),
        [Controller] nvarchar(255) NULL,
        [Action] nvarchar(255) NULL,
        [Class] nvarchar(50) NULL,
        [ImageSrc] nvarchar(100) NULL,
        [DisplayRank] int NULL DEFAULT ((0)),
        [DeActivated] bit NULL DEFAULT ((0)),
        [IsApplyFormId] bit NULL DEFAULT ((0)),
        [IsAppMenu] bit NOT NULL DEFAULT ((0)),
        PRIMARY KEY ([MenuHierarchy])
    );
END
GO

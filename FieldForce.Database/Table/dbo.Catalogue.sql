IF OBJECT_ID('dbo.Catalogue', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Catalogue]
    (
        [CatalogueId] decimal(18,0) IDENTITY(1,1) NOT NULL,
        [CatalogueName] varchar(100) NOT NULL,
        [CatalogueFileName] varchar(100) NOT NULL,
        [CatelogueType] tinyint NOT NULL,
        [Description] varchar(1000) NOT NULL,
        [Status] tinyint NOT NULL,
        [EntryDatetime] datetime NOT NULL,
        [EditDateTime] datetime NULL,
        [EntryUserMasterId] decimal(18,0) NOT NULL,
        [EditUserMasterId] int NULL,
        PRIMARY KEY ([CatalogueId])
    );
END
GO

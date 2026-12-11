IF OBJECT_ID('dbo.MenuLayout', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[MenuLayout]
    (
        [MenuLayoutId]     BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [ClientId]         INT NOT NULL DEFAULT 1,
        [FormId]           NUMERIC(18,0) NOT NULL,
        [MenuText]         VARCHAR(150) NOT NULL,
        [ParentId]         NUMERIC(18,0) NOT NULL DEFAULT 0,
        [DisplayRank]      INT NOT NULL DEFAULT 1,
        [IsVisible]        BIT NOT NULL DEFAULT 1,
        [IsFolder]         BIT NOT NULL DEFAULT 0,
        [MenuType]         CHAR(1) NOT NULL DEFAULT 'M',
        [CreatedDateTime]  DATETIME NOT NULL DEFAULT GETDATE()
    );
END
GO

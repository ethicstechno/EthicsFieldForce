IF OBJECT_ID('dbo.TemplateMaster', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[TemplateMaster]
    (
        [TemplateMasterId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [Type] varchar(20) NULL,
        [TemplateKey] varchar(100) NOT NULL,
        [Description] varchar(100) NULL,
        [TemplateBody] nvarchar(MAX) NOT NULL,
        [Mailsubject] varchar(255) NULL,
        [EntryUserMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [EntryDateTime] datetime NOT NULL,
        [EntryVersion] varchar(12) NOT NULL DEFAULT (space((0))),
        [EditUserMasterId] numeric(18,0) NULL DEFAULT ((0)),
        [EditDateTime] datetime NULL,
        [EditVersion] varchar(12) NOT NULL DEFAULT (space((0))),
        [DeActivated] bit NULL,
        PRIMARY KEY ([TemplateMasterId])
    );
END
GO

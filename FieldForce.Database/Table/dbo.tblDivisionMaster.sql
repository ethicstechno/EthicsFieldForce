IF OBJECT_ID('dbo.tblDivisionMaster', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblDivisionMaster]
    (
        [DivisionMasterId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [DivisionName] varchar(100) NOT NULL DEFAULT (space((0))),
        [IsActive] bit NULL DEFAULT ((0)),
        [CommandId] tinyint NULL DEFAULT ((0)),
        [CreateBy] numeric(18,0) NULL DEFAULT ((0)),
        [CreateDateTime] datetime NULL,
        [UpdateBy] numeric(18,0) NULL DEFAULT ((0)),
        [UpdateDateTime] datetime NULL,
        [Deleteby] numeric(18,0) NULL DEFAULT ((0)),
        [DeleteDateTime] datetime NULL,
        PRIMARY KEY ([DivisionMasterId])
    );
END
GO

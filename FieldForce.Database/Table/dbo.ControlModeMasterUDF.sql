IF OBJECT_ID('dbo.ControlModeMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ControlModeMasterUDF]
    (
        [ControlModeMasterUDFId] bigint IDENTITY(1,1) NOT NULL,
        [ControlModeMasterId] bigint NOT NULL,
        PRIMARY KEY ([ControlModeMasterUDFId])
    );
END
GO

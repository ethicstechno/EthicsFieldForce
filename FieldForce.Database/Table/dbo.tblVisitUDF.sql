IF OBJECT_ID('dbo.tblVisitUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblVisitUDF]
    (
        [tblVisitUDFId] bigint IDENTITY(1,1) NOT NULL,
        [VisitId] int NOT NULL,
        PRIMARY KEY ([tblVisitUDFId])
    );
END
GO

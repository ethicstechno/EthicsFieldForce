IF OBJECT_ID('dbo.tblExpenseTypeMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblExpenseTypeMasterUDF]
    (
        [tblExpenseTypeMasterUDFId] bigint IDENTITY(1,1) NOT NULL,
        [ExpenseTypeId] bigint NOT NULL,
        PRIMARY KEY ([tblExpenseTypeMasterUDFId])
    );
END
GO

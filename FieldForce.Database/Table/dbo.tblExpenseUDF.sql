IF OBJECT_ID('dbo.tblExpenseUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblExpenseUDF]
    (
        [tblExpenseUDFId] bigint IDENTITY(1,1) NOT NULL,
        [ExpenseId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([tblExpenseUDFId])
    );
END
GO

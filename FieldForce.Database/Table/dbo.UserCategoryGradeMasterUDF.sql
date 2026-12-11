IF OBJECT_ID('dbo.UserCategoryGradeMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserCategoryGradeMasterUDF]
    (
        [UserCategoryGradeMasterUDFId] bigint IDENTITY(1,1) NOT NULL,
        [UserCategoryGradeMasterId] bigint NOT NULL,
        PRIMARY KEY ([UserCategoryGradeMasterUDFId])
    );
END
GO

IF OBJECT_ID('dbo.UserRoleUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserRoleUDF]
    (
        [UserRoleUDFId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [UserRoleId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([UserRoleUDFId])
    );
END
GO

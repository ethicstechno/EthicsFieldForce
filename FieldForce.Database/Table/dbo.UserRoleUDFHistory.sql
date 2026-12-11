IF OBJECT_ID('dbo.UserRoleUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserRoleUDFHistory]
    (
        [UserRoleUDFHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [UserRoleHistoryId] numeric(18,0) NOT NULL,
        [UserRoleUDFId] numeric(18,0) NOT NULL,
        [UserRoleId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([UserRoleUDFHistoryId])
    );
END
GO

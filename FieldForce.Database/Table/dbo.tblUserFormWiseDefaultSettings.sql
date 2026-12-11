IF OBJECT_ID('dbo.tblUserFormWiseDefaultSettings', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblUserFormWiseDefaultSettings]
    (
        [UserFormWiseDefaultSettingsId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [UserId] numeric(18,0) NULL DEFAULT ((0)),
        [FormId] numeric(18,0) NULL DEFAULT ((0)),
        [CompanyMasterId] numeric(18,0) NULL DEFAULT ((0)),
        [BranchMasterId] numeric(18,0) NULL DEFAULT ((0)),
        [DivisionMasterId] numeric(18,0) NULL DEFAULT ((0)),
        [CategoryMasterId] numeric(18,0) NULL DEFAULT ((0)),
        [AccountMasterId] numeric(18,0) NULL DEFAULT ((0)),
        PRIMARY KEY ([UserFormWiseDefaultSettingsId])
    );
END
GO

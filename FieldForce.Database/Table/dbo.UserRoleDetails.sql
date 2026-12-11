IF OBJECT_ID('dbo.UserRoleDetails', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserRoleDetails]
    (
        [UserRoleDetailsId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [UserRoleId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [FormId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [AllowRights] bit NULL DEFAULT ((0)),
        [AllowAdd] bit NULL DEFAULT ((0)),
        [AllowView] bit NULL DEFAULT ((0)),
        [AllowEdit] bit NULL DEFAULT ((0)),
        [AllowDelete] bit NULL DEFAULT ((0)),
        [MenuType] char(1) NOT NULL DEFAULT (''),
        [AllowPrint] bit NOT NULL DEFAULT ((0)),
        [CanAmend] bit NOT NULL DEFAULT ((0)),
        [CanViewAllData] bit NOT NULL DEFAULT ((0)),
        [CanViewOwnData] bit NOT NULL DEFAULT ((0)),
        [CanViewTeamData] bit NOT NULL DEFAULT ((0)),
        [CanClone] bit NOT NULL DEFAULT ((0)),
        [CanShare] bit NOT NULL DEFAULT ((0)),
        [CanImport] bit NOT NULL DEFAULT ((0)),
        [CanExport] bit NOT NULL DEFAULT ((0)),
        [CanCustomizeColumns] bit NOT NULL DEFAULT ((0)),
        [CanCustomizeLayout] bit NOT NULL DEFAULT ((0)),
        [CanUploadAttachment] bit NOT NULL DEFAULT ((0)),
        [CanDeleteAttachment] bit NOT NULL DEFAULT ((0)),
        [CanCreateActivity] bit NOT NULL DEFAULT ((0)),
        [CanCreateTask] bit NOT NULL DEFAULT ((0)),
        PRIMARY KEY ([UserRoleDetailsId])
    );
END
GO

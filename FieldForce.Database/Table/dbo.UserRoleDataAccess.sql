IF OBJECT_ID('dbo.UserRoleDataAccess', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserRoleDataAccess]
    (
        [UserRoleDataAccessId] [bigint] IDENTITY(1,1) NOT NULL,
        [UserRoleId] [numeric](18,0) NOT NULL,
        [ReferenceTableId] [int] NOT NULL,
        [ReferenceRecordId] [bigint] NOT NULL,
        [IsActive] [bit] NOT NULL DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL DEFAULT ((0)),
        [CreatedByUserMasterId] [bigint] NOT NULL DEFAULT ((0)),
        [CreatedDateTime] [datetime] NOT NULL DEFAULT (GETDATE()),
        [UpdatedByUserMasterId] [bigint] NULL,
        [UpdatedDateTime] [datetime] NULL,
        CONSTRAINT [PK_UserRoleDataAccess] PRIMARY KEY CLUSTERED ([UserRoleDataAccessId] ASC)
    );
END
GO

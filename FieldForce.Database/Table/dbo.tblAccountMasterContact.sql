IF OBJECT_ID('dbo.tblAccountMasterContact', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblAccountMasterContact] (
        [AccountMasterContactId] BIGINT IDENTITY(1,1) NOT NULL,
        [AccountMasterId] NUMERIC(18,0) NOT NULL,
        [IsPrimary] BIT NOT NULL CONSTRAINT [DF_tblAccountMasterContact_IsPrimary] DEFAULT ((0)),
        [ContactName] NVARCHAR(150) NOT NULL,
        [RoleDesignation] NVARCHAR(100) NULL,
        [Department] NVARCHAR(100) NULL,
        [Phone] VARCHAR(30) NULL,
        [Phone2] VARCHAR(30) NULL,
        [Email] VARCHAR(150) NULL,
        [Email2] VARCHAR(150) NULL,
        [ContactDate] DATE NULL,
        [IsActive] BIT NOT NULL CONSTRAINT [DF_tblAccountMasterContact_IsActive] DEFAULT ((1)),
        [IsDeleted] BIT NOT NULL CONSTRAINT [DF_tblAccountMasterContact_IsDeleted] DEFAULT ((0)),
        [CreateBy] BIGINT NULL,
        [CreateDateTime] DATETIME NOT NULL CONSTRAINT [DF_tblAccountMasterContact_CreateDateTime] DEFAULT (GETDATE()),
        [UpdateBy] BIGINT NULL,
        [UpdateDateTime] DATETIME NULL,
        CONSTRAINT [PK_tblAccountMasterContact] PRIMARY KEY CLUSTERED ([AccountMasterContactId] ASC)
    );

    CREATE INDEX [IX_tblAccountMasterContact_AccountMasterId]
        ON [dbo].[tblAccountMasterContact] ([AccountMasterId], [IsDeleted], [IsPrimary]);
END
GO

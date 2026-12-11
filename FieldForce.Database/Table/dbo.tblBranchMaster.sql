IF OBJECT_ID('dbo.tblBranchMaster', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblBranchMaster]
    (
        [BranchMasterId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [BranchCode] varchar(10) NOT NULL DEFAULT (space((0))),
        [BranchName] varchar(100) NOT NULL DEFAULT (space((0))),
        [BranchShortName] varchar(10) NOT NULL DEFAULT (space((0))),
        [CompanyMasterid] numeric(18,0) NOT NULL DEFAULT ((0)),
        [Address] varchar(250) NOT NULL DEFAULT (space((0))),
        [CityMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [PinCode] varchar(10) NOT NULL DEFAULT (space((0))),
        [PhoneNo1] varchar(13) NOT NULL DEFAULT (space((0))),
        [PhoneNo2] varchar(13) NOT NULL DEFAULT (space((0))),
        [Email] varchar(100) NOT NULL DEFAULT (space((0))),
        [GSTNo] varchar(15) NOT NULL DEFAULT (space((0))),
        [IsActive] bit NULL DEFAULT ((0)),
        [CommandId] tinyint NULL DEFAULT ((0)),
        [CreateBy] numeric(18,0) NULL DEFAULT ((0)),
        [CreateDateTime] datetime NULL,
        [UpdateBy] numeric(18,0) NULL DEFAULT ((0)),
        [UpdateDateTime] datetime NULL,
        [Deleteby] numeric(18,0) NULL DEFAULT ((0)),
        [DeleteDateTime] datetime NULL,
        PRIMARY KEY ([BranchMasterId])
    );
END
GO

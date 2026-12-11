IF OBJECT_ID('dbo.tblCompanyMaster', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblCompanyMaster]
    (
        [CompanyMasterId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [CompanyCode] varchar(10) NOT NULL DEFAULT (space((0))),
        [CompanyName] varchar(100) NOT NULL DEFAULT (space((0))),
        [CompanyShortName] varchar(10) NOT NULL DEFAULT (space((0))),
        [Address] varchar(250) NOT NULL DEFAULT (space((0))),
        [CityMasterId] numeric(18,0) NULL DEFAULT ((0)),
        [PinCode] varchar(10) NOT NULL DEFAULT (space((0))),
        [PhoneNo1] varchar(13) NOT NULL DEFAULT (space((0))),
        [PhoneNo2] varchar(13) NOT NULL DEFAULT (space((0))),
        [Email] varchar(100) NOT NULL DEFAULT (space((0))),
        [PANNo] varchar(10) NOT NULL DEFAULT (space((0))),
        [GSTNo] varchar(15) NOT NULL DEFAULT (space((0))),
        [BankName] varchar(100) NOT NULL DEFAULT (space((0))),
        [BankAccountNo] varchar(50) NOT NULL,
        [BankIFSCCode] varchar(25) NOT NULL DEFAULT (space((0))),
        [BankBranchName] varchar(50) NOT NULL DEFAULT (space((0))),
        [LogoPath] varchar(250) NOT NULL DEFAULT (space((0))),
        [CINNo] varchar(25) NOT NULL DEFAULT (space((0))),
        [IECNo] varchar(25) NOT NULL DEFAULT (space((0))),
        [IsActive] bit NULL DEFAULT ((0)),
        [CommandId] tinyint NULL DEFAULT ((0)),
        [CreateBy] numeric(18,0) NULL DEFAULT ((0)),
        [CreateDateTime] datetime NULL,
        [UpdateBy] numeric(18,0) NULL DEFAULT ((0)),
        [UpdateDateTime] datetime NULL,
        [Deleteby] numeric(18,0) NULL DEFAULT ((0)),
        [DeleteDateTime] datetime NULL,
        PRIMARY KEY ([CompanyMasterId])
    );
END
GO

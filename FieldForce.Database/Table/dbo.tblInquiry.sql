IF OBJECT_ID('dbo.tblInquiry', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblInquiry]
    (
        [InquiryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [InquiryDate] date NULL,
        [InquiryMode] tinyint NULL DEFAULT ((0)),
        [CategoryMasterId] int NULL DEFAULT ((0)),
        [AccountMasterId] int NULL DEFAULT ((0)),
        [ContactPersonName] varchar(50) NULL,
        [DistributorAccountMasterId] numeric(18,0) NULL DEFAULT ((0)),
        [Remarks] varchar(500) NULL,
        [FilePath] varchar(500) NULL,
        [StatusId] tinyint NULL DEFAULT ((0)),
        [IsActive] bit NULL DEFAULT ((0)),
        [CommandId] tinyint NULL DEFAULT ((0)),
        [CreateBy] int NULL DEFAULT ((0)),
        [CreateDateTime] datetime NULL,
        [UpdateBy] int NULL DEFAULT ((0)),
        [UpdateDateTime] datetime NULL,
        [Deleteby] int NULL DEFAULT ((0)),
        [DeleteDateTime] datetime NULL,
        [DeleteRemarks] varchar(500) NULL,
        [CompanyMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [BranchMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [DivisionMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [ModeOfCommunication] tinyint NOT NULL DEFAULT ((0)),
        [FilePath2] varchar(500) NULL,
        [FilePath3] varchar(500) NULL,
        [FilePath4] varchar(500) NULL,
        [DocumentNo] numeric(18,0) NULL DEFAULT ((0)),
        [ArchitectName] varchar(100) NOT NULL DEFAULT (''),
        [SourceFormId] bigint NOT NULL CONSTRAINT [DF_tblInquiry_SourceFormId] DEFAULT ((212)),
        PRIMARY KEY ([InquiryId])
    );
END
GO

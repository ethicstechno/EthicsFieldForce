IF OBJECT_ID('dbo.spInquiry_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spInquiry_InsertUpdate];
GO

--exec spInquiryDetails_Get 1
CREATE PROCEDURE [dbo].[spInquiry_InsertUpdate]
(
	 @pInquiryId numeric (18,0)
	,@pInquiryDate Datetime
	,@pInquiryMode tinyint
	,@pCategoryMasterId int
	,@pAccountMasterId numeric (18,0) 
	,@pContactPersonName varchar (50)
	,@pDistributorAccountMasterId numeric (18,0) 
	,@pRemarks varchar (500)
	,@pFilePath varchar (500)
	,@pStatusId tinyint
	,@pUserId  numeric (18,0) 
	,@pCompanyMasterId numeric (18,0) =0
	,@pBranchMasterId numeric (18,0)  =0
	,@pDivisionMasterId numeric (18,0)  =0
	,@pModeOfCommunication int=0
	,@pFilePath2 varchar(500) =null
	,@pFilePath3 varchar(500) =null
	,@pFilePath4 varchar(500) =null	
	,@pParameterString varchar(1000) = ''
	,@pArchitectName varchar (100) -- Add Brijesh Vaddoriya (01/04/2026)
	,@pSourceFormId bigint = 212
	,@pReturnValue numeric (18,0) output
)	

AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pReturnValue = 0
	
	
	IF Isnull(@pCompanyMasterId,0) = 0 
	BEGIN

		RAISERROR('Company is required',16,1);

	END
	IF Isnull(@pBranchMasterId,0) = 0 
	BEGIN

		RAISERROR('Branch is required',16,1);

	END
	IF Isnull(@pDivisionMasterId,0) = 0 
	BEGIN

		RAISERROR('Division is required',16,1);

	END
	IF Isnull(@pCategoryMasterId,0) = 0 
	BEGIN

		RAISERROR('Category is required',16,1);

	END
	IF Isnull(@pAccountMasterId,0) = 0 
	BEGIN

		RAISERROR('Party is required',16,1);

	END

	
	If Isnull(@pInquiryId,0)=0
	Begin

		DECLARE @pDocumentNo numeric(18,0)= 0

		SELECT @pDocumentNo = ISNULL(MAX(DocumentNo),0) + 1
		FROM tblInquiry WITH(NOLOCK)

		INSERT INTO [dbo].[tblInquiry]
		(
			InquiryDate
			,InquiryMode
			,CategoryMasterId
			,AccountMasterId
			,ContactPersonName
			,DistributorAccountMasterId
			,Remarks
			,FilePath
			,StatusId
			,IsActive
			,CommandId
			,CreateBy
			,CreateDateTime
			,CompanyMasterId
			,BranchMasterId
			,DivisionMasterId
			,ModeOfCommunication
			,FilePath2
			,FilePath3
			,FilePath4
			,DocumentNo	
			,ArchitectName -- Add Brijesh Vaddoriya (01/04/2026)
			,SourceFormId
		)
		VALUES
		(
			 @pInquiryDate
			,@pInquiryMode
			,@pCategoryMasterId
			,@pAccountMasterId
			,@pContactPersonName
			,@pDistributorAccountMasterId
			,@pRemarks
			,@pFilePath
			,@pStatusId
			,1
			,1
			,@pUserId
			,Getdate()
			,@pCompanyMasterId
			,@pBranchMasterId 
			,@pDivisionMasterId 
			,@pModeOfCommunication
			,@pFilePath2 
			,@pFilePath3 
			,@pFilePath4 
			,@pDocumentNo
			,@pArchitectName -- Add Brijesh Vaddoriya (01/04/2026)
			,@pSourceFormId
		)

		Set @pInquiryId=SCOPE_IDENTITY()  
		SET @pReturnValue = @pInquiryId

	End
	Else
	Begin

		Update tblInquiry 
		Set 
			CategoryMasterId=@pCategoryMasterId
			,InquiryMode=@pInquiryMode
			,AccountMasterId=@pAccountMasterId
			,ContactPersonName=@pContactPersonName
			,DistributorAccountMasterId=@pDistributorAccountMasterId
			,Remarks=@pRemarks
			,FilePath=@pFilePath
			,StatusId=@pStatusId
			,UpdateBy=@pUserId
			,UpdateDateTime=Getdate()
			,CommandId=2
			,CompanyMasterId =@pCompanyMasterId
			,BranchMasterId=@pBranchMasterId
			,DivisionMasterId=@pDivisionMasterId
			,ModeOfCommunication=@pModeOfCommunication
			,FilePath2=@pFilePath2
			,FilePath3=@pFilePath3
			,FilePath4=@pFilePath4	
			,ArchitectName=@pArchitectName -- Add Brijesh Vaddoriya (01/04/2026)
		Where InquiryId=@pInquiryId

		SET @pReturnValue = @pInquiryId

	End
	
	Return @pReturnValue

END
GO

IF OBJECT_ID('dbo.spCompanyMaster_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCompanyMaster_InsertUpdate];
GO

/*********************************************************************
SP Name		: spCompanyMaster_InsertUpdate
Created By	: Goletar.Nikunj
Create On	: 2024-12-07
Modified By : 
Modified On : 
Description : spCompanyMaster_Delete
**********************************************************************/

CREATE PROCEDURE [dbo].[spCompanyMaster_InsertUpdate] 
(
	-- Add the parameters for the stored procedure here  
	@pCompanyMasterId int output,  
	@pCompanyName varchar(100),
	@pCompanyCode varchar(10),	
	@pCompanyShortName varchar(10),
	@pAddress varchar(250),
	@pCityMasterId numeric(18, 0),
	@pPinCode varchar(10),
	@pPhoneNo1 varchar(13),
	@pPhoneNo2 varchar(13),
	@pEmail varchar(100),
	@pPANNo varchar(10),
	@pGSTNo varchar(15),
	@pBankName varchar(100),
	@pBankAccountNo varchar(50),
	@pBankIFSCCode varchar(25),
	@pBankBranchName varchar(50),
	@pLogoPath varchar(250),
	@pCINNo varchar(25),
	@pIECNo varchar(25),
	@pIsActive bit,
	@pCommandId numeric(18, 0),
	@pCreateBy  numeric(18, 0)
)
AS  
BEGIN 
BEGIN TRY
 
	BEGIN TRANSACTION 
	
		--SET NOCOUNT ON added to prevent extra result sets from  
		--interfering with SELECT Cityments.  
		SET NOCOUNT ON;  
   
		declare @iError int  
		, @dCurrDateTime datetime  
		, @iCommandID tinyint  
    
		select @iError = 0  
		, @dCurrDateTime = DATEADD(mi,26,(DATEADD(HH,5,GETUTCDATE())))  
		, @iCommandID = 1 -- Add City (AD)  
    
		IF EXISTS ( SELECT 1
					FROM tblCompanyMaster WITH (NOLOCK)
					WHERE CompanyName = @pCompanyName 
					AND CompanyMasterId <> @pCompanyMasterId
				   )
		BEGIN

			RAISERROR('Company Name already exists',16,2);

		END						
						
		IF NOT EXISTS ( SELECT 1 FROM tblUsers WITH (NOLOCK)
						WHERE UserID = @pCreateBy
						)		
		BEGIN

			RAISERROR('Invalid/Inactive logged in User',16,3);

		END 

		IF NOT EXISTS ( SELECT 1 FROM tblCompanyMaster WHERE CompanyMasterId = @pCompanyMasterId)
		BEGIN

			-- Insert Cityments for procedure here  
			INSERT INTO tblCompanyMaster  
			(  
				CompanyCode,
				CompanyName,
				CompanyShortName,
				Address,
				CityMasterId,
				PinCode,
				PhoneNo1,
				PhoneNo2,
				Email,
				PANNo,
				GSTNo,
				BankName,
				BankAccountNo,
				BankIFSCCode,
				BankBranchName,
				LogoPath,
				CINNo,
				IECNo,
				IsActive,
				CommandId,
				CreateBy,
				CreateDateTime		
			)  
			VALUES  
			(  
				@pCompanyCode,
				@pCompanyName,
				@pCompanyShortName,
				@pAddress,
				@pCityMasterId,
				@pPinCode,
				@pPhoneNo1,
				@pPhoneNo2,
				@pEmail,
				@pPANNo,
				@pGSTNo,
				@pBankName,
				@pBankAccountNo,
				@pBankIFSCCode,
				@pBankBranchName,
				@pLogoPath,
				@pCINNo,
				@pIECNo,
				@pIsActive,
				@pCommandId,
				@pCreateBy,
				GETDATE()
			)  

			SET @pCompanyMasterId = @@IDENTITY
  
		END
		ELSE
		BEGIN

			UPDATE tblCompanyMaster 
			SET 
			  
				CompanyCode = @pCompanyCode,
				CompanyName = @pCompanyName,
				CompanyShortName = @pCompanyShortName,
				Address = @pAddress ,
				CityMasterId = @pCityMasterId,
				PinCode = @pPinCode,
				PhoneNo1 = @pPhoneNo1,
				PhoneNo2 = @pPhoneNo2,
				Email = @pEmail,
				PANNo = @pPANNo,
				GSTNo = @pGSTNo,
				BankName = @pBankName,
				BankAccountNo = @pBankAccountNo,
				BankIFSCCode = @pBankIFSCCode,
				BankBranchName = @pBankBranchName,
				LogoPath = @pLogoPath,
				CINNo = @pCINNo,
				IECNo = @pIECNo,
				IsActive = @pIsActive,
				CommandId = @pCommandId,
				UpdateBy = @pCreateBy,
				UpdateDateTime = GETDATE()		
			WHERE CompanyMasterId = @pCompanyMasterId

		END

		COMMIT TRANSACTION

	END TRY	
	
	BEGIN CATCH

		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		IF @@TRANCOUNT > 0
		BEGIN			
			ROLLBACK TRANSACTION
		END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;

END
GO

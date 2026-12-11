IF OBJECT_ID('dbo.spCompanyMaster_Delete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCompanyMaster_Delete];
GO

/*********************************************************************
SP Name		: spCompanyMaster_Delete
Created By	: Goletar.Nikunj
Create On	: 2024-12-07
Modified By : 
Modified On : 
Description : spCompanyMaster_Delete
**********************************************************************/

CREATE PROCEDURE [dbo].[spCompanyMaster_Delete]
(
 -- Add the parameters for the stored procedure here  
	@pCompanyMasterId int,
	@pDeleteBy INT  
)   
AS
BEGIN

	BEGIN TRY
	
		BEGIN TRANSACTION	
			--SET NOCOUNT ON added to prevent extra result sets from
			--interfering with SELECT statements.
			SET NOCOUNT ON;
	
			DECLARE @dCurrDateTime DATETIME
				, @iCityCategoryID INT
				, @bIsActive BIT
			
			SELECT @dCurrDateTime = GETDATE()
				, @iCityCategoryID = 0
				, @bIsActive = 0			
		
			--IF NOT EXISTS ( SELECT 1 FROM tblCompanyMaster WITH (NOLOCK)
			--				WHERE CreateBy = @pDeleteBy AND IsActive = 1
			--				)		
			--BEGIN

			--	RAISERROR('Invalid/Inactive logged in User',16,2);

			--END

			--IF EXISTS ( SELECT 1 FROM tblUsers WITH (NOLOCK)
			--			WHERE CompanyMasterId = @@pCompanyMasterId
			--		)		
			--BEGIN

			--	RAISERROR('Company can not be deleted as it referenced in user table',16,2);

			--END 

			DELETE FROM tblCompanyMaster 
			WHERE CompanyMasterId = @pCompanyMasterId
		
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

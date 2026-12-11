SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProductGroup_Delete')
BEGIN
	DROP PROCEDURE [dbo].[spProductGroup_Delete]
END
GO

CREATE PROCEDURE [dbo].[spProductGroup_Delete]  
 -- Add the parameters for the stored procedure here  
	@pProductGroupID int,
	@pDeleteBy INT
	
AS
BEGIN
	BEGIN TRY
	BEGIN TRANSACTION	
		SET NOCOUNT ON;
		--interfering with SELECT statements.
		SET NOCOUNT ON;
	
		DECLARE @dCurrDateTime DATETIME
			, @iPrefixID INT
			, @bIsActive BIT
			
		SELECT @dCurrDateTime = GETDATE()
			, @iPrefixID = 0
			, @bIsActive = 0			
		
		IF NOT EXISTS (SELECT 1 FROM tblUsers WITH (NOLOCK) WHERE 
					   UserID = @pDeleteBy AND IsActive = 1	AND IsDeleted = 0)		
		BEGIN
			RAISERROR('Invalid/Inactive logged in User',16,2);
		END 				

		
		IF EXISTS ( SELECT 1 FROM tblProductGroup WITH (NOLOCK) WHERE ParentProductGroupId = @pProductGroupId)		
		BEGIN
			RAISERROR('This Group cannot be deleted as it has been used in parent group.',16,2);
		END 

		IF EXISTS ( SELECT 1 FROM tblProduct WITH (NOLOCK) WHERE ProductGroupId = @pProductGroupId)		
		BEGIN
			RAISERROR('This Group cannot be deleted as it has been used in product.',16,2);
		END 
		
		Delete from tblProductGroup where ProductGroupId = @pProductGroupId
	-- Update statements for procedure here
		--UPDATE tblProductGroup WITH (ROWLOCK)
		--SET IsDeleted = 1
		--	, IsActive = 0
		--	, CommandID = 3
		--	, DeleteBy = @pDeleteBy
		--	, DeleteDateTime = @dCurrDateTime
		--WHERE StateId = @pStateId
	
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




SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProduct_Delete')
BEGIN
	DROP PROCEDURE [dbo].[spProduct_Delete]
END
GO

CREATE PROCEDURE [dbo].[spProduct_Delete]  
 -- Add the parameters for the stored procedure here  
	@pProductId int,
	@pDeleteBy numeric (18,0)
	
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
		
		IF NOT EXISTS ( SELECT 1
			FROM tblUsers WITH (NOLOCK)
			WHERE UserID = @pDeleteBy
				AND IsActive = 1
				AND IsDeleted = 0)		
		BEGIN
			RAISERROR('Invalid/Inactive logged in User',16,2);
		END 				

		
		IF EXISTS ( SELECT 1
			FROM tblOrderDetails WITH (NOLOCK)
			WHERE ProductId = @pProductId
			)		
		BEGIN
			RAISERROR('This product can not be deleted as it used in order',16,2);
		END 

		Delete From tblProduct WHERE ProductId = @pProductId 
	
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




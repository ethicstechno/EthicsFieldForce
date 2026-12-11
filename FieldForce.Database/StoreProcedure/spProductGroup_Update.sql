SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProductGroup_Update')
BEGIN
	DROP PROCEDURE [dbo].[spProductGroup_Update]
END
GO

CREATE PROCEDURE [dbo].[spProductGroup_Update]  
 -- Add the parameters for the stored procedure here  
 @pProductGroupID int,  
 @pParentProductGroupID int,
 @pProductGroupName varchar(100), 
 @pIsActive bit  
   
AS  
BEGIN  
BEGIN TRY
	SET NOCOUNT ON;  
   
	declare @iError int  
	, @dCurrDateTime datetime  
	, @iCommandID tinyint  
    
	select @iError = 0  
	, @dCurrDateTime = DATEADD(mi,26,(DATEADD(HH,5,GETUTCDATE())))  
	, @iCommandID = 2 -- Update State (UP)   
    
    IF EXISTS ( SELECT 1
		FROM tblProductGroup WITH (NOLOCK)
		WHERE ProductGroupName = @pProductGroupName And ProductGroupId <> @pProductGroupID)
			
	BEGIN
		RAISERROR('ProductGroup Name already exists',16,2);
	END	
  
	-- Insert statements for procedure here  
	Update tblProductGroup with (rowlock)  
	Set ProductGroupName = @pProductGroupName,
	ParentProductGroupId = @pParentProductGroupID
	, IsActive = @pIsActive  
	, CommandID = @iCommandID  
	, UpdateDateTime = @dCurrDateTime  
	Where  ProductGroupId = @pProductGroupID 
   
	END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		--IF @@TRANCOUNT > 1
		--BEGIN			
			--ROLLBACK TRANSACTION
		--END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;
END




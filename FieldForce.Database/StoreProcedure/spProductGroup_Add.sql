SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

  
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProductGroup_Add')
BEGIN
	DROP PROCEDURE [dbo].[spProductGroup_Add]
END
GO

CREATE PROCEDURE [dbo].[spProductGroup_Add]  
 -- Add the parameters for the stored procedure here  
 @pProductGroupID int output,  
 @pParentProductGroupID int,
 @pProductGroupName varchar(100), 
 @pIsActive bit   
   
AS  
BEGIN  

BEGIN TRY
	BEGIN TRANSACTION
	SET NOCOUNT ON;  
   
	declare @iError int  
	, @dCurrDateTime datetime  
	, @iCommandID tinyint  
    
	select @iError = 0  
	, @dCurrDateTime = DATEADD(mi,26,(DATEADD(HH,5,GETUTCDATE())))  
	, @iCommandID = 1 -- Add State (AD)  
    
	select @pProductGroupID = ISNULL(MAX(ProductGroupID),0) + 1  
	from tblProductGroup with (nolock)  

	IF (RTRIM(LTRIM(@pProductGroupName)) = '' OR @pProductGroupName IS NULL) 
	BEGIN
		RAISERROR('ProductGroup name should not be blank',16,1);
	END	

	IF EXISTS ( SELECT 1
		FROM tblProductGroup WITH (NOLOCK)
		WHERE  ProductGroupName = @pProductGroupName)
			
	BEGIN
		RAISERROR('ProductGroup Name already exists',16,2);
	END	

 -- Insert statements for procedure here  
	Insert Into tblProductGroup  
	(  
		 ProductGroupName
		,ParentProductGroupId
		,IsActive
		,CommandID  
		,CreateDateTime
	)  
	Values  
	(  
		 @pProductGroupName
		,@pParentProductGroupID
		,@pIsActive  
		,@iCommandID  
		,@dCurrDateTime
	)  
	
	SET @pProductGroupID=SCOPE_IDENTITY()

	COMMIT TRANSACTION

	RETURN @pProductGroupID;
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



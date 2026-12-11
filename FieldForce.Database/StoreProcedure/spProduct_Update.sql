SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProduct_Update')
BEGIN
	DROP PROCEDURE [dbo].[spProduct_Update]
END
GO

CREATE PROCEDURE [dbo].[spProduct_Update]  
 -- Add the parameters for the stored procedure here  
 @pProductId numeric (18,0),  
 @pProductName varchar (100),
 @pProductGroupId numeric (18,0),
 @pUnit varchar (20),
 @pAltUnit varchar (20),
 @pConversionFactor numeric (28,15),
 @pMRP numeric (18,4),
 @pSalesPrice1 numeric (18,4),
 @pSalesPrice2 numeric (18,4),
 @pImgFile varchar (500),
 @pIsActive bit,
 @pUserId numeric (18,0)
   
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
		FROM tblProduct WITH (NOLOCK)
		WHERE ProductName = @pProductName And ProductId <> @pProductId)
			
	BEGIN
		RAISERROR('Product Name already exists',16,2);
	END	
  
	-- Insert statements for procedure here  
	Update tblProduct with (rowlock) Set 
		 ProductName=@pProductName
		,ProductGroupId=@pProductGroupId
		,Unit=@pUnit
		,AltUnit=@pAltUnit
		,ConversionFactor=@pConversionFactor
		,MRP=@pMRP
		,SalesPrice1=@pSalesPrice1
		,SalesPrice2=@pSalesPrice2
		,ImgFilePath=@pImgFile
		,IsActive=@pIsActive
		,CommandId=2
		,UpdateBy=@pUserId
		,UpdateDateTime=Getdate()

	Where  ProductId = @pProductId
   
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
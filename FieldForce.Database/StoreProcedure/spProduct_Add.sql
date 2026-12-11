SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

 
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProduct_Add')
BEGIN
	DROP PROCEDURE [dbo].[spProduct_Add]
END
GO

CREATE PROCEDURE [dbo].[spProduct_Add]  
 -- Add the parameters for the stored procedure here  
 @pProductId numeric (18,0) output,  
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
	BEGIN TRANSACTION
	SET NOCOUNT ON;  
   
	declare @iError int  
	, @dCurrDateTime datetime  
	, @iCommandID tinyint  
    
	select @iError = 0  
	, @dCurrDateTime = DATEADD(mi,26,(DATEADD(HH,5,GETUTCDATE())))  
	, @iCommandID = 1 -- Add State (AD)  
    


	IF Isnull(@pProductGroupId,0)=0
	BEGIN
		RAISERROR('ProductGroup name should not be blank',16,1);
	END	

	IF EXISTS ( SELECT 1
		FROM tblProduct WITH (NOLOCK)
		WHERE  ProductName = @pProductName)
			
	BEGIN
		RAISERROR('Product Name already exists',16,2);
	END	

 -- Insert statements for procedure here  
	Insert Into tblProduct 
	(  
	 ProductName
	,ProductGroupId
	,Unit
	,AltUnit
	,ConversionFactor
	,MRP
	,SalesPrice1
	,SalesPrice2
	,ImgFilePath
	,IsActive
	,CommandId
	,CreateBy
	,CreateDateTime
	)  
	Values  
	(  
	 @pProductName
	,@pProductGroupId
	,@pUnit
	,@pAltUnit
	,@pConversionFactor
	,@pMRP
	,@pSalesPrice1
	,@pSalesPrice2
	,@pImgFile
	,@pIsActive
	,1
	,@pUserId
	,Getdate()
	)  
   
	
	Set @pProductId=SCOPE_IDENTITY()
	
	COMMIT TRANSACTION

	RETURN @pProductId;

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



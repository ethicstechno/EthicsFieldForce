IF OBJECT_ID('dbo.spProduct_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spProduct_InsertUpdate];
GO

CREATE PROCEDURE spProduct_InsertUpdate
(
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
	 @pCreateBy numeric (18,0),
	 @pCatalogueFilePath varchar (500),
	 @pSourceFormId BIGINT = 233,
     @pReturnValue BIGINT OUTPUT
)
AS
BEGIN

    SET NOCOUNT ON;
	SET XACT_ABORT ON;
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

    IF NOT EXISTS ( SELECT 1 from tblProduct WITH (NOLOCK) WHERE ProductId = @pProductId)  
    BEGIN

        INSERT INTO tblProduct 
		(
			ProductName, 
			ProductGroupId, 
			Unit,
			AltUnit, 
			ConversionFactor, 
			MRP,
			SalesPrice1,
			SalesPrice2,
			ImgFilePath,
			IsActive,
			CreateBy,
			CreateDateTime,
			CatalogueFilePath,
			SourceFormId
		)
        VALUES 
		(
			@pProductName, 
			@pProductGroupId, 
			@pUnit,
			@pAltUnit, 
			@pConversionFactor, 
			@pMRP,
			@pSalesPrice1,
			@pSalesPrice2,
			@pImgFile,
			@pIsActive,
			@pCreateBy,
			GETDATE(),
			@pCatalogueFilePath,
			ISNULL(NULLIF(@pSourceFormId, 0), 233)
		)

        SET @pProductId = SCOPE_IDENTITY();

        SET @pReturnValue = @pProductId;

    END
    ELSE
    BEGIN

        UPDATE tblProduct SET
            ProductName = @pProductName, 
			ProductGroupId = @pProductGroupId, 
			Unit = @pUnit,
			AltUnit = @pAltUnit, 
			ConversionFactor = @pConversionFactor, 
			MRP = @pMRP,
			SalesPrice1 = @pSalesPrice1,
			SalesPrice2 = @pSalesPrice2,
			ImgFilePath = @pImgFile,
			IsActive = @pIsActive,
			UpdateBy = @pCreateBy,
			UpdateDateTime = GETDATE(),
			CatalogueFilePath = @pCatalogueFilePath
        WHERE ProductId = @pProductId;

        SET @pReturnValue = @pProductId;

    END

    Return @pReturnValue

	SET NOCOUNT OFF;
	SET XACT_ABORT OFF;

END
GO

/****** Object:  StoredProcedure [dbo].[spOrder_ListAll]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProductList_Get')
BEGIN
	DROP PROCEDURE [dbo].[spProductList_Get]
END
GO

CREATE PROCEDURE [dbo].[spProductList_Get]  
	-- Add the parameters for the stored procedure here  
	 @pProductId numeric (18,0) = 0  
	,@pParameterString varchar (1000) = ''

AS  
BEGIN  
	SET NOCOUNT ON;  
	DECLARE @iError INT
	SELECT @iError = 0
	
	SELECT 
		  ProductId
		, ProductName
		, Unit
		, AltUnit
		, ConversionFactor
		, MRP
		, 0 as SalesPrice
		, SalesPrice1
		, SalesPrice2
	FROM tblProduct 
	WHERE 
		(@pProductId=0 or ProductId=@pProductId)

	ORDER BY ProductName

		--Print ('---2---')
	
END
	

GO

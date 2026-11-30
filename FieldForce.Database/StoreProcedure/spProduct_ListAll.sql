   
CREATE PROCEDURE [dbo].[spProduct_ListAll]    
	@pProductId numeric (18,0),
	@pIsActive  SMALLINT = 1   
AS    
BEGIN    
 -- SET NOCOUNT ON added to prevent extra result sets from    
 -- interfering with SELECT statements.    
	SET NOCOUNT ON;    
	SELECT 
		 P.ProductId
		,P.ProductName
		,P.ProductGroupId
		,PG.ProductGroupName as ProductGroup
		,P.Unit
		,P.AltUnit
		,P.ConversionFactor
		,P.MRP
		,P.SalesPrice1
		,P.SalesPrice2
		,P.ImgFilePath
		,P.IsActive
		,CASE WHEN P.IsActive = 1 THEN 'Active' Else 'In Active' END DataStatus
	FROM tblProduct P with (nolock)    
	LEFT JOIN tblProductGroup PG ON P.ProductGroupId = PG.ProductGroupId
	where (@pProductId = 0 OR P.ProductId = @pProductId) 
		AND (@pIsActive = -1 OR P.IsActive = @pIsActive)
		
	Order By ProductID    
END






/****** Object:  StoredProcedure [dbo].[spOrder_ListAll]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spOrderDetails_Get')
BEGIN
	DROP PROCEDURE [dbo].[spOrderDetails_Get]
END
GO

CREATE PROCEDURE [dbo].[spOrderDetails_Get]  
	-- Add the parameters for the stored procedure here  
	@pOrderId numeric (18,0) = 0  

AS  
BEGIN  
	SET NOCOUNT ON;  
	DECLARE @iError INT
	SELECT @iError = 0
	
	SELECT 
		  O.OrderId
		, OD.OrderDetailsId
		, OD.ProductId
		, P.ProductName
		, OD.Unit
		, OD.Quantity
		, Convert(numeric(18,2),OD.Rate) as Rate
		, OD.Amount
	FROM tblOrder O WITH (NOLOCK)
		INNER JOIN tblOrderDetails OD With (nolock) on O.OrderId=OD.OrderId
		INNER JOIN tblProduct P on OD.ProductId=P.ProductId
	WHERE 
		O.OrderId=@pOrderId and OD.IsActive=1

		ORDER BY O.OrderId,OD.OrderDetailsId 

		--Print ('---2---')
	
END
	

GO

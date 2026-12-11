SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProduct_ListAll')
BEGIN
	DROP PROCEDURE [dbo].[spProduct_ListAll]
END
GO

CREATE PROCEDURE [dbo].[spProduct_ListAll]
	@pProductId numeric (18,0),
	@pIsActive  SMALLINT = 1,
	@pSourceFormId BIGINT = 0
AS
BEGIN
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
		,ISNULL(P.SourceFormId, 233) AS SourceFormId
		,CASE WHEN P.IsActive = 1 THEN 'Active' Else 'In Active' END DataStatus
	FROM tblProduct P with (nolock)
	LEFT JOIN tblProductGroup PG ON P.ProductGroupId = PG.ProductGroupId
	where (@pProductId = 0 OR P.ProductId = @pProductId)
		AND (@pIsActive = -1 OR P.IsActive = @pIsActive)
		AND (@pSourceFormId = 0 OR ISNULL(P.SourceFormId, 233) = @pSourceFormId)
	Order By ProductID
END
GO

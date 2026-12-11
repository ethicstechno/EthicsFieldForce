SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProductGroup_ListAll')
BEGIN
	DROP PROCEDURE [dbo].[spProductGroup_ListAll]
END
GO

CREATE PROCEDURE [dbo].[spProductGroup_ListAll]
	@pProductGroupID int,
	@pIsActive  SMALLINT = 1,
	@pSourceFormId BIGINT = 0
AS
BEGIN
	SET NOCOUNT ON;
	SELECT
		 P.ProductGroupID
		,P.ParentProductGroupId
		,Isnull(P1.ProductGroupName,'') as ParentProductGroupName
		,P.ProductGroupName
		,P.IsActive
		,ISNULL(P.SourceFormId, 234) AS SourceFormId
		,CASE WHEN P.IsActive = 1 THEN 'Active' Else 'In Active' END DataStatus
	FROM tblProductGroup P with (nolock)
	LEFT JOIN tblProductGroup p1 ON P.ParentProductGroupId = P1.ProductGroupID
	where (@pProductGroupID = 0 OR P.ProductGroupID = @pProductGroupID)
		AND (@pIsActive = -1 OR P.IsActive = @pIsActive)
		AND (@pSourceFormId = 0 OR ISNULL(P.SourceFormId, 234) = @pSourceFormId)
	Order By ProductGroupID
END
GO

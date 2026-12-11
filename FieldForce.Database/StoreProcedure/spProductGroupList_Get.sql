/****** Object:  StoredProcedure [dbo].[spOrder_ListAll]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProductGroupList_Get')
BEGIN
	DROP PROCEDURE [dbo].[spProductGroupList_Get]
END
GO

CREATE PROCEDURE [dbo].[spProductGroupList_Get]  
	-- Add the parameters for the stored procedure here  
	 @pProductGroupId numeric (18,0) = 0  


AS  
BEGIN  
	SET NOCOUNT ON;  
	DECLARE @iError INT
	SELECT @iError = 0
	
	SELECT 
		  ProductGroupId
		, ProductGroupName
	
	FROM tblProductGroup 
	WHERE 
		(@pProductGroupId=0 or ProductGroupId=@pProductGroupId)

	ORDER BY ProductGroupName

		--Print ('---2---')
	
END
	

GO

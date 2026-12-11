/****** Object:  StoredProcedure [dbo].[spOrder_ListAll]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spDropDownValueList_Get')
BEGIN
	DROP PROCEDURE [dbo].[spDropDownValueList_Get]
END
GO

CREATE PROCEDURE [dbo].[spDropDownValueList_Get]  
	-- Add the parameters for the stored procedure here  
	 @pDropDownValueId numeric (18,0) = 0  
	,@pDropDownFieldName varchar (100)=''
AS  
BEGIN  
	SET NOCOUNT ON;  
	DECLARE @iError INT
	SELECT @iError = 0
	
	SELECT 
		  CategoryMasterId as DropDownValueId
		, CategoryName as DropDownValueName
		, ApplicableFormName as DropDownFieldName
	FROM tblCategoryMaster 
	WHERE 
		(@pDropDownValueId=0 or CategoryMasterId=@pDropDownValueId) and
		(ApplicableFormName=@pDropDownFieldName)

	ORDER BY CategoryName

		--Print ('---2---')
	
END
	

GO

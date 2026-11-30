CREATE PROCEDURE [dbo].[spProductGroup_ListAll]    
	@pProductGroupID int,
	@pIsActive  SMALLINT = 1   
AS    
BEGIN    
 -- SET NOCOUNT ON added to prevent extra result sets from    
 -- interfering with SELECT statements.    
	SET NOCOUNT ON;    
	SELECT 
		 P.ProductGroupID
		,P.ParentProductGroupId
		,Isnull(P1.ProductGroupName,'') as ParentProductGroupName
		,P.ProductGroupName
		,P.IsActive    
		,CASE WHEN P.IsActive = 1 THEN 'Active' Else 'In Active' END DataStatus
	FROM tblProductGroup P with (nolock)    
	LEFT JOIN tblProductGroup p1 ON P.ParentProductGroupId = P1.ProductGroupID
	where (@pProductGroupID = 0 OR P.ProductGroupID = @pProductGroupID) 
		AND (@pIsActive = -1 OR P.IsActive = @pIsActive)
		
	Order By ProductGroupID    
END






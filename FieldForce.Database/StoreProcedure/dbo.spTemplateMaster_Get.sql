IF OBJECT_ID('dbo.spTemplateMaster_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spTemplateMaster_Get];
GO

/*********************************************************************
SP Name		: EXEC spTemplateMaster_Get 1, 0
Created By	: Aryan Joshi
Create On	: 2025-01-04
Modified By : 
Modified On : 
Description : Get TemplateMaster template key wise Record
**********************************************************************/

CREATE PROCEDURE spTemplateMaster_Get
(
	@templateKey varchar(100),
	@type varchar(20)
)
AS
BEGIN
	
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SELECT 
		TemplateMasterId,
		Type,
		TemplateKey,
		Description,
		TemplateBody,
		Mailsubject,	
		DeActivated
	FROM TemplateMaster
	WHERE ISNULL(DeActivated, 1) = 0	
	AND TemplateKey = @templateKey
	AND Type =@type
	
END
GO

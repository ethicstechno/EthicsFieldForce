IF OBJECT_ID('dbo.spUsersList', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUsersList];
GO

CREATE PROCEDURE [dbo].[spUsersList]
(
	@pCriteria varchar(max)='',
	@pUserId decimal = 0
)

AS 
BEGIN
       
	    Declare @query nvarchar(max)
		SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
		if(LEN(@pCriteria)>0)

		BEGIN
			SET @pCriteria = ' AND ' + @pCriteria 
		END
		
		set @query = 'Select UserId as [Value] ,UPPER(FirstName + '' '' + LastName) as DisplayName 
		from tblUsers  Where 1=1 ' --+ @criteria
		exec sp_executesql @query

END
GO

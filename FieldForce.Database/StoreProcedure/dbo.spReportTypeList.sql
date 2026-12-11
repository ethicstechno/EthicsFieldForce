IF OBJECT_ID('dbo.spReportTypeList', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReportTypeList];
GO

CREATE PROCEDURE [dbo].[spReportTypeList]
(
	@pParameterString varchar(4000)='',
	@pUserId decimal = 0
)

AS 
BEGIN
       
	DECLARE @query NVARCHAR(4000) = ''

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
				
	SET @query = ' SELECT * FROM
					(
						SELECT  1 [Value], ''ALL'' DisplayName
						UNION
						SELECT 2 [Value], ''Pending'' DisplayName
						UNION
						SELECT 3 [Value], ''Approved'' DisplayName
						UNION
						SELECT 4 [Value], ''Rejected'' DisplayName 
					) AS RPT
					Where 1=1 '

	IF( LEN(@pParameterString) > 0 )
	BEGIN

		SET @query = @query + ' AND ' + @pParameterString 

	END

	EXEC (@query)

END
GO

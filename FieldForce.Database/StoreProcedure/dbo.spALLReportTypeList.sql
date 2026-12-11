IF OBJECT_ID('dbo.spALLReportTypeList', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spALLReportTypeList];
GO

/*********************************************************************
SP Name		: spALLReportTypeList
Created By	: Goletar.Nikunj
Create On	: 2025-01-03
Modified By : 
Modified On : 
Description : spALLReportTypeList
**********************************************************************/

CREATE PROCEDURE [dbo].[spALLReportTypeList]
(
	@pCriteria varchar(4000)='',
	@pUserId decimal = 0
)

AS 
BEGIN
       
	DECLARE @query NVARCHAR(4000) = ''
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @query = ' SELECT * FROM
					( SELECT  1 [Value], ''ALL'' DisplayName						
					) AS RPT WHERE 1 = 1 '

	IF( LEN(@pCriteria) > 0 )
	BEGIN

		SET @query = @query + ' AND ' + @pCriteria 

	END

	EXEC (@query)

END
GO

IF OBJECT_ID('dbo.spTripReportTypeList', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spTripReportTypeList];
GO

/*********************************************************************
SP Name		: spTripReportTypeList
Created By	: Goletar.Nikunj
Create On	: 2025-01-03
Modified By : 
Modified On : 
Description : spTripReportTypeList
**********************************************************************/

CREATE PROCEDURE spTripReportTypeList
(
	@pParameterString varchar(4000)='',
	@pUserId decimal = 0
)

AS 
BEGIN
       
	DECLARE @query NVARCHAR(4000) = ''

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
				
	SET @query = ' SELECT * FROM
					( SELECT  1 [Value], ''ALL'' DisplayName
					UNION
					SELECT 2 [Value], ''Completed'' DisplayName
					UNION
					SELECT 3 [Value], ''In-Progress'' DisplayName
					) AS RPT WHERE 1 = 1 '

	IF( LEN(@pParameterString) > 0 )
	BEGIN

		SET @query = @query + ' AND ' + @pParameterString 

	END

	EXEC (@query)

END
GO

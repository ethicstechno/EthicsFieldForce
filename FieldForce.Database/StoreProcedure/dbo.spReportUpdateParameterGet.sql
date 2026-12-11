IF OBJECT_ID('dbo.spReportUpdateParameterGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReportUpdateParameterGet];
GO

CREATE PROCEDURE spReportUpdateParameterGet
(
	@type varchar(50)
)

--WITH ENCRYPTION
AS 
BEGIN

		SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
		SELECT * FROM ReportUpdateparameter RP
		INNER JOIN ReportUpdate R On R.ReportUpdateId = RP.ReportUpdateId
		where DeActivated=0 and ReportName like @type
		ORDER BY RP.ParameterOrder

END
GO

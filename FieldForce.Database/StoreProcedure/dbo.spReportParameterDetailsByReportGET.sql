IF OBJECT_ID('dbo.spReportParameterDetailsByReportGET', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReportParameterDetailsByReportGET];
GO

CREATE PROCEDURE spReportParameterDetailsByReportGET
(
	@type varchar(50)
)

--WITH ENCRYPTION
AS 
BEGIN

		SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
		--SELECT * FROM Reportparameterdetails RP
		--INNER JOIN Report R On R.ReportId = RP.ReportId
		--where DeActivated=0 and ReportName like @type
		--ORDER BY RP.ParameterOrder
		SELECT * FROM Reportparameterdetails RP
		INNER JOIN tblReportSetup R On R.ReportSetupId = RP.ReportId
		AND IsActive=1 and ReportName like @type
		AND R.FormView IN (1, 2)
		AND IsAppReport = 0
		ORDER BY RP.ParameterOrder

END
GO

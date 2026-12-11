IF OBJECT_ID('dbo.spReportSetupWiseNameGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReportSetupWiseNameGet];
GO

/*******************************************************************
* PROCEDURE	: spReportSetupWiseNameGet
* PURPOSE	: ReportName Get
* REMARKS	: 
* CREATED ON: 29.01.2025
* AUTHOR	: Chauhan.Pavan
********************************************************************/

CREATE PROCEDURE spReportSetupWiseNameGet
(
	@pReportSetupId NUMERIC(18,0)
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SELECT
		ReportSetupId,
		ISNULL(CrystalReportPath,'') AS CrystralReportName,
		IsAppReport
	FROM tblReportSetup
	WHERE ReportSetupId = @pReportSetupId
	AND IsActive = 1
	AND IsAppReport = 1

END
GO

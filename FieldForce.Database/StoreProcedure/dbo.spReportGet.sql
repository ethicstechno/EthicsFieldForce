IF OBJECT_ID('dbo.spReportGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReportGet];
GO

/*******************************************************************
* PROCEDURE	: spReportGet
* PURPOSE	: USER ROLE Detail Delete
* REMARKS	: 
* CREATED ON: 02.12.2024
* AUTHOR	: Goletar.Nikunj
********************************************************************/
CREATE PROCEDURE spReportGet
(
	@type varchar(50)
)

--WITH ENCRYPTION
AS 
BEGIN

		SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
		--SELECT * FROM Report where DeActivated=0 and ReportName like @type Order by SerialNo
		SELECT 
			ReportSetupId AS ReportId,
			StoreProcedureName AS ReportSPName,
			ReportName AS ReportName,
			(CASE WHEN ISNULL(IsActive, 0) = 0 THEN 1 ELSE 0 END) AS DeActivated,
			SerialNo AS SerialNo,
			0 AS FormId,
			IsAppReport,
			DrillDownSPName,
			CrystalReportPath
		FROM tblReportSetup 
		WHERE IsActive=1 
		AND ReportName LIKE @type 
		AND FormView IN (1, 2)
		AND IsAppReport = 0
		ORDER BY SerialNo			

END
GO

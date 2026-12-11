IF OBJECT_ID('dbo.spReportUpdateGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReportUpdateGet];
GO

CREATE PROCEDURE spReportUpdateGet
(
	@type varchar(50)
)

--WITH ENCRYPTION
AS 
BEGIN

		SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
		SELECT * FROM ReportUpdate where DeActivated=0 and ReportName like @type

END
GO

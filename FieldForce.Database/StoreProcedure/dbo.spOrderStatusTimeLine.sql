IF OBJECT_ID('dbo.spOrderStatusTimeLine', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spOrderStatusTimeLine];
GO

CREATE PROCEDURE [dbo].[spOrderStatusTimeLine]
(
	@pOrderId NUMERIC (18,0)
)

AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	SELECT
		0 AS SrNo,
		'' AS StageName,
		FORMAT(CAST(O.OrderDate AS DATE), 'dd/MM/yyyy') AS StageDateTime,
		'' AS StageDetails,
		ISNULL(FORMAT(CAST(O.ExpectedDispatchDate AS DATE), 'dd/MM/yyyy'), '') AS StageExpectedDateTime,
		(CASE WHEN O.StatusId=0 THEN 'Raised' WHEN  O.StatusId=1 THEN 'Pending' WHEN  O.StatusId=2 THEN 'Completed' ELSE 'Other' END) AS StageStatus
	FROM tblorder O
	WHERE OrderId = @pOrderId
	AND O.IsActive = 1	

END
GO

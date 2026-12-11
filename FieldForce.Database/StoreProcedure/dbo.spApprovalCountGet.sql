IF OBJECT_ID('dbo.spApprovalCountGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spApprovalCountGet];
GO

CREATE PROCEDURE [dbo].[spApprovalCountGet]
(
	@pUserId NUMERIC(18,0),
	@pParameterString varchar(4000) = ''
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	Create Table #TempResult
	(
		DocumentCount int,
		DocumentName varchar (100),
		formId int
	)

	Insert Into #TempResult
	SELECT
		COUNT(1) AS DocumentCount,
		'Expense' AS DocumentName,
		207 AS formId
	FROM tblExpense O		
	WHERE ((O.ExpenseApprovedByFirst = @pUserId AND Isnull(O.ExpenseApprovedByFirstStatusId,0) = 0 )
		OR (O.ExpenseApprovedBySecond = @pUserId AND Isnull(O.ExpenseApprovedBySecondStatusId,0) = 0 AND Isnull(O.ExpenseApprovedByFirstStatusId,0) = 1 ))
	
	UNION ALL

	SELECT
		COUNT(1) AS DocumentCount,
		'Leave Application' AS DocumentName,
		210 AS formId
	FROM tblLeaveApplication O		
	WHERE ((O.ReportingToUserId = @pUserId AND Isnull(O.LeaveApprovalStatus,0) in (0,1) ))

	UNION ALL

	SELECT
		COUNT(1) AS DocumentCount,
		'Quotation' AS DocumentName,
		213 AS formId
	FROM tblQuotation O
	WHERE ((O.AuthorisedBy1UserId = @pUserId AND Isnull(O.AuthorisedBy1Status,0) = 0 )
		OR (O.AuthorisedBy2UserId = @pUserId AND Isnull(O.AuthorisedBy2Status,0) = 0 AND Isnull(O.AuthorisedBy1Status,0) = 1 ))
	
	UNION ALL
	
	SELECT
		COUNT(1) AS DocumentCount,
		'Order' AS DocumentName,
		214 AS formId
	FROM tblOrder O
	WHERE ((O.AuthorisedBy1UserId = @pUserId AND Isnull(O.AuthorisedBy1Status,0) = 0 )
		OR (O.AuthorisedBy2UserId = @pUserId AND Isnull(O.AuthorisedBy2Status,0) = 0 AND Isnull(O.AuthorisedBy1Status,0) = 1 ))
	

	Select * From #TempResult Where DocumentCount>0


	Drop Table #TempResult

END
GO

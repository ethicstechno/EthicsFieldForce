IF OBJECT_ID('dbo.spAuthorizationApprovalReject', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAuthorizationApprovalReject];
GO

/*******************************************************************
* PROCEDURE	: spAuthorizationApprovalReject
* PURPOSE	:
* REMARKS	:
* CREATED ON: 03.02.2025
* AUTHOR	: Chauhan.Pavan
********************************************************************/

CREATE PROCEDURE spAuthorizationApprovalReject
(
	@pDocumentId DECIMAL(18,0),
	@pDocumentName VARCHAR(10),
	@pUserId INT,
	@pApprovalReject TINYINT,
	@pRemarks VARCHAR(500),
	@pReturnValues INT = 0 OUT
)

AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	IF ISNULL(@pDocumentId,0) = 0
	BEGIN

		RAISERROR('Document Id can not be null or 0',16,2);

	END

	DECLARE @pReportingToId NUMERIC(18,0) = 0;

	SET @pReportingToId = ISNULL((SELECT TOP 1 ReportingToId FROM tblusers WHERE UserId = @pUserId), 0)

	IF (@pDocumentName = 'Order')
	BEGIN

		IF EXISTS ( SELECT 1 FROM tblOrder WHERE OrderId = @pDocumentId AND AuthorisedBy1UserId = @pUserId AND AuthorisedBy1Status = 0 )
		BEGIN

			UPDATE tblOrder
				SET AuthorisedBy2UserId = (CASE WHEN ISNULL(@pApprovalReject, 0) = 2 THEN 0 ELSE ISNULL(@pReportingToId, 0) END),
					AuthorisedBy1DateTime = GETDATE(),
					AuthorisedBy1Status = ISNULL(@pApprovalReject, 0),
					AuthorisedBy1Remarks = @pRemarks
			WHERE OrderId = @pDocumentId
			AND AuthorisedBy1UserId = @pUserId
			AND AuthorisedBy1Status = 0

		END

		IF EXISTS ( SELECT 1 FROM tblOrder WHERE OrderId = @pDocumentId  AND AuthorisedBy2UserId = @pUserId AND AuthorisedBy2Status = 0 AND AuthorisedBy1Status = 1 )
		BEGIN

			UPDATE tblOrder
				SET AuthorisedBy2DateTime = GETDATE(),
					AuthorisedBy2Status = ISNULL(@pApprovalReject, 0),
					AuthorisedBy2Remarks = @pRemarks
			WHERE OrderId = @pDocumentId
			AND AuthorisedBy2UserId = @pUserId 
			AND AuthorisedBy2Status = 0 
			AND AuthorisedBy1Status = 1 

		END

	END

	ELSE IF (@pDocumentName = 'Quotation')
	BEGIN

		IF EXISTS ( SELECT 1 FROM tblQuotation WHERE QuotationId = @pDocumentId AND AuthorisedBy1UserId = @pUserId AND AuthorisedBy1Status = 0 )
		BEGIN

			UPDATE tblQuotation
				SET AuthorisedBy2UserId = (CASE WHEN ISNULL(@pApprovalReject, 0) = 2 THEN 0 ELSE ISNULL(@pReportingToId, 0) END),
					AuthorisedBy1DateTime = GETDATE(),
					AuthorisedBy1Status = @pApprovalReject,
					AuthorisedBy1Remarks = @pRemarks
			WHERE QuotationId = @pDocumentId
			AND AuthorisedBy1UserId = @pUserId
			AND AuthorisedBy1Status = 0

		END

		IF EXISTS ( SELECT 1 FROM tblQuotation WHERE QuotationId = @pDocumentId AND AuthorisedBy2UserId = @pUserId AND AuthorisedBy2Status = 0 AND AuthorisedBy1Status = 1 )
		BEGIN

			UPDATE tblQuotation
				SET AuthorisedBy2DateTime = GETDATE(),
					AuthorisedBy2Status = ISNULL(@pApprovalReject, 0),
					AuthorisedBy2Remarks = @pRemarks
			WHERE QuotationId = @pDocumentId
			AND AuthorisedBy2UserId = @pUserId
			AND AuthorisedBy2Status = 0
			AND AuthorisedBy1Status = 1

		END

	END

	SET @pReturnValues = @pDocumentId

	SELECT @pReturnValues

END
GO

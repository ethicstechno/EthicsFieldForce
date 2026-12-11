IF OBJECT_ID('dbo.spQuotationDetails_Delete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spQuotationDetails_Delete];
GO

CREATE PROCEDURE spQuotationDetails_Delete
(
	 @pQuotationDetailsId numeric (18,0)
	,@pUserId numeric (18,0)
	,@pParameterString varchar(1000) = ''
	,@pReturnValue numeric (18,0) output
)
AS
BEGIN

	SET @pReturnValue = 0

	EXEC @pReturnValue = spRestrictForwardTransaction @documentType = 'tblQuotationDetails',  @documentId = @pQuotationDetailsId, @returnvalue = @pReturnValue

	IF ( @pReturnValue < 0 )
	BEGIN

		RAISERROR('This record is used, You can not delete it.',16,1);

	END
		
	UPDATE tblInquiryDetails 
	  SET PendingQuantity = (POD.PendingQuantity + PID.Quantity)
	FROM tblInquiryDetails POD
	INNER JOIN tblQuotationDetails PID
	ON PID.ReferenceDetailsId = POD.InquiryDetailsId	
	AND PID.ReferenceTableName = 'Inquiry'
    AND PID.QuotationDetailsId = @pQuotationDetailsId
	
	SET @pReturnValue = @pQuotationDetailsId

	Update tblQuotationDetails 
	Set 
		IsActive=0
		,CommandId=3
		,Deleteby=@pUserId
		,DeleteDateTime=Getdate()
	Where QuotationDetailsId=@pQuotationDetailsId
					
	RETURN @pReturnValue

END
GO

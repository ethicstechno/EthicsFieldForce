IF OBJECT_ID('dbo.spInquiryDetails_Delete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spInquiryDetails_Delete];
GO

CREATE PROCEDURE spInquiryDetails_Delete
(
	@pInquiryDetailsId numeric (18,0),
	@pUserId numeric (18,0) = 0,
	@pParameterString varchar(1000) = '',
	@pReturnValue numeric (18,0) = 0 output
)	
AS
BEGIN
			
	SET @pReturnValue = 0

	EXEC @pReturnValue = spRestrictForwardTransaction @documentType = 'tblInquiryDetails',  @documentId = @pInquiryDetailsId, @returnvalue = @pReturnValue

	IF ( @pReturnValue < 0 )
	BEGIN
		
		RAISERROR('Forward Transaction Done ',16,1);
		
	END

	UPDATE tblInquiryDetails 
	SET IsActive=0
		,CommandId=3
		,Deleteby=@pUserId
		,DeleteDateTime=GETDATE()
	WHERE InquiryDetailsId = @pInquiryDetailsId
	
	SET @pReturnValue = @pInquiryDetailsId

	RETURN @pReturnValue
		
END
GO

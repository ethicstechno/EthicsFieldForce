IF OBJECT_ID('dbo.spInquiry_Delete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spInquiry_Delete];
GO

CREATE PROCEDURE [dbo].[spInquiry_Delete]
(
	 @pInquiryId numeric (18,0)
	,@pUserId numeric (18,0)
	,@pRemarks varchar (500)
	,@pParameterString varchar(1000) = ''
	,@pReturnValue numeric (18,0) output
)
AS
BEGIN
	
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pReturnValue = @pInquiryId
	
	IF EXISTS (SELECT TOP 1 1 FROM tblInquiryDetails WHERE InquiryId=@pInquiryId)
	BEGIN

		IF OBJECT_ID('tempdb.dbo.#EFFHT_OrderDetails','U' ) IS NOT NULL
		BEGIN

			DROP TABLE #EFFHT_OrderDetails

		END
		
		CREATE TABLE #EFFHT_InquiryDetails
		(
			AutoId int identity(1,1),
			InquiryDetailsId numeric(18, 0)
		)

		INSERT INTO #EFFHT_InquiryDetails
		SELECT InquiryDetailsId FROM tblInquiryDetails WHERE InquiryId=@pInquiryId

		DECLARE @l_InquiryDetailsId NUMERIC(18, 0) = 0,
		@s_index INT = 1,
		@e_index INT = 0

		SET @e_index = ( SELECT COUNT(1) FROM #EFFHT_InquiryDetails )

		WHILE (@s_index <= @e_index)
		BEGIN

			SET @l_InquiryDetailsId = ( SELECT InquiryDetailsId FROM #EFFHT_InquiryDetails WHERE AutoId = @s_index)

			EXEC @pReturnValue = spRestrictForwardTransaction @documentType = 'tblInquiryDetails',  @documentId = @l_InquiryDetailsId, @returnvalue = @pReturnValue

			IF ( @pReturnValue < 0 )
			BEGIN
		
				RAISERROR('Forward Transaction Done ',16,1);
		
			END

			SET @s_index = @s_index + 1

		END

	END

	Update tblInquiry Set 
			IsActive=0
		,CommandId=3
		,Deleteby=@pUserId
		,DeleteDateTime=Getdate()
		,DeleteRemarks=@pRemarks
	Where InquiryId=@pInquiryId

	Update tblInquiryDetails Set 
			IsActive=0
		,CommandId=3
		,Deleteby=@pUserId
		,DeleteDateTime=Getdate()
	Where InquiryId=@pInquiryId

	RETURN @pReturnValue
		
END
GO

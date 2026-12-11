IF OBJECT_ID('dbo.spQuotation_Delete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spQuotation_Delete];
GO

CREATE PROCEDURE spQuotation_Delete
(
	 @pQuotationId numeric (18,0)
	,@pUserId numeric (18,0)
	,@pRemarks varchar (500)
	,@pParameterString varchar(1000) = ''
	,@pReturnValue numeric (18,0) output
)	
AS
BEGIN

	SET TRANSACTION ISOLATION  LEVEL READ UNCOMMITTED

	SET @pReturnValue = 0

	IF EXISTS (SELECT TOP 1 1 FROM tblQuotationDetails WHERE QuotationId = @pQuotationId)
	BEGIN

		IF OBJECT_ID('tempdb.dbo.#EFFHT_QuotationDetails','U' ) IS NOT NULL
		BEGIN

			DROP TABLE #EFFHT_QuotationDetails

		END
		
		CREATE TABLE #EFFHT_QuotationDetails
		(
			AutoId int identity(1,1),
			QuotationDetailsId numeric(18, 0)
		)

		INSERT INTO #EFFHT_QuotationDetails
		SELECT QuotationDetailsId FROM tblQuotationDetails WHERE QuotationId = @pQuotationId

		DECLARE @l_QuotationDetailsId NUMERIC(18, 0) = 0,
		@s_index INT = 1,
		@e_index INT = 0

		SET @e_index = ( SELECT COUNT(1) FROM #EFFHT_QuotationDetails )

		WHILE (@s_index <= @e_index)
		BEGIN

			SET @l_QuotationDetailsId = ( SELECT QuotationDetailsId FROM #EFFHT_QuotationDetails WHERE AutoId = @s_index)

			EXEC @pReturnValue = spRestrictForwardTransaction @documentType = 'tblQuotationDetails',  @documentId = @l_QuotationDetailsId, @returnvalue = @pReturnValue

			IF ( @pReturnValue < 0 )
			BEGIN
								
				RAISERROR('Forward Transaction Done ',16,1);
		
			END

			SET @s_index = @s_index + 1

		END

	END

	SET @pReturnValue = @pQuotationId
	
	UPDATE tblInquiryDetails
		SET PendingQuantity = GRD.PendingQuantity + GID.Quantity
	FROM tblInquiryDetails GRD
	INNER JOIN tblQuotationDetails GID
	ON GID.ReferenceDetailsId = GRD.InquiryDetailsId
	AND GID.ReferenceTableName = 'Inquiry'
	AND GID.QuotationId = @pQuotationId

	Update tblQuotation 
	Set  IsActive=0
		,CommandId=3
		,Deleteby=@pUserId
		,DeleteDateTime=Getdate()
		,DeleteRemarks=@pRemarks
	Where QuotationId=@pQuotationId

	Update tblQuotationDetails 
	Set IsActive=0
		,CommandId=3
		,Deleteby=@pUserId
		,DeleteDateTime=Getdate()
	Where QuotationId=@pQuotationId
		
	RETURN @pReturnValue

END
GO

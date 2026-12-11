IF OBJECT_ID('dbo.spQuotationDetails_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spQuotationDetails_InsertUpdate];
GO

CREATE PROCEDURE spQuotationDetails_InsertUpdate
(
	 @pQuotationDetailsId NUMERIC(18,0) 
	,@pQuotationId NUMERIC(18,0)
	,@pProductId NUMERIC(18,0)
	,@pQuantity NUMERIC(18,3)
	,@pPendingQuantity NUMERIC(18,3)
	,@pRate NUMERIC(18,4)
	,@pAmount NUMERIC(18,2)
	,@pUserId NUMERIC(18,0)
	,@pVisitStatus INT = 0
	,@pMRP NUMERIC(18,4)
	,@pDiscount NUMERIC(18,4)
	,@pAdditionalDiscount NUMERIC(18,4)
	,@pPriceListDetailsId NUMERIC(18,0)
	,@pSchemeDetailsId NUMERIC(18,0)
	,@pRemarks VARCHAR(250)
	,@pDiscountAmount NUMERIC(18,2)
	,@pUnit VARCHAR (20)
	,@pAltUnit VARCHAR(20) = NULL
	,@pConversionFactor NUMERIC(28,15) = 0
	,@pAltUnitQuantity NUMERIC(18,3) = 0
	,@pQuantityRoundOffType TINYINT = 0
	,@pPerUnitWeight NUMERIC(18, 3) = 0
	,@pParameterString VARCHAR(1000) = ''
	,@pReferenceTableName varchar(250)
	,@pReferenceDetailsId NUMERIC (18,2)
	,@pReturnValue NUMERIC(18,0) OUTPUT
)

AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pReturnValue = 0

	SELECT @pUnit=Unit FROM Munim001..ItemMaster WHERE ItemMasterId = @pProductId

	DECLARE @previousQuantity NUMERIC(18, 2) = 0

	IF ISNULL(@pQuotationDetailsId, 0) = 0
	BEGIN

		INSERT INTO [dbo].[tblQuotationDetails]
		(
			QuotationId
			,ProductId
			,Unit
			,Quantity
			,PendingQuantity
			,Rate
			,Amount
			,IsActive
			,CommandId
			,VisitStatus
			,MRP
			,Discount
			,AdditionalDiscount
			,PriceListDetailsId
			,SchemeDetailsId
			,Remarks
			,DiscountAmount
			,AltUnit
			,ConversionFactor
			,AltUnitQuantity
			,QuantityRoundOffType
			,PerUnitWeight
			,ReferenceTableName
			,ReferenceDetailsId
		)
		VALUES
		(
			@pQuotationId
			,@pProductId
			,@pUnit
			,@pQuantity
			,@pQuantity
			,@pRate
			,@pAmount
			,1
			,1
			,@pVisitStatus
			,@pMRP
			,@pDiscount 
			,@pAdditionalDiscount
			,@pPriceListDetailsId
			,@pSchemeDetailsId 
			,@pRemarks
			,@pDiscountAmount
			,@pAltUnit
			,@pConversionFactor
			,@pAltUnitQuantity
			,@pQuantityRoundOffType
			,@pPerUnitWeight
			,@pReferenceTableName
			,@pReferenceDetailsId
		)

		SET @pReturnValue = @@IDENTITY

	END
	ELSE
	BEGIN

	    SET @previousQuantity = (SELECT Quantity 
								 FROM tblQuotationDetails WITH(NOLOCK)
								 WHERE QuotationDetailsId = @pQuotationDetailsId)

		UPDATE tblQuotationDetails
		SET
			Quantity = @pQuantity
			,PendingQuantity = (PendingQuantity + (@pQuantity - @previousQuantity)) 
			,Rate = @pRate
			,Amount = @pAmount
			,CommandId = 2
			,UpdateBy = @pUserId
			,UpdateDateTime = GETDATE()
			,VisitStatus = @pVisitStatus
			,Unit = @pUnit
			,MRP = @pMRP
			,Discount = @pDiscount
			,AdditionalDiscount = @pAdditionalDiscount
			,PriceListDetailsId = @pPriceListDetailsId
			,SchemeDetailsId = @pSchemeDetailsId
			,Remarks = @pRemarks
			,DiscountAmount = @pDiscountAmount
			,AltUnit = @pAltUnit
			,ConversionFactor = @pConversionFactor
			,AltUnitQuantity = @pAltUnitQuantity
			,QuantityRoundOffType = @pQuantityRoundOffType
			,PerUnitWeight = @pPerUnitWeight
			,ReferenceTableName = @pReferenceTableName
			,ReferenceDetailsId = @pReferenceDetailsId
		WHERE QuotationDetailsId = @pQuotationDetailsId

		SET @pReturnValue = @pQuotationDetailsId

	End

	IF( @pReferenceTableName = 'Inquiry' )
	BEGIN
	  
		UPDATE tblInquiryDetails 
		SET PendingQuantity = (PendingQuantity + (@previousQuantity - @pQuantity)) 
		WHERE InquiryDetailsId = @pReferenceDetailsId

		IF ((SELECT PendingQuantity 
			FROM tblInquiryDetails WITH(NOLOCK)
			WHERE InquiryDetailsId = @pReferenceDetailsId) < 0)
		BEGIN

			SET @pReturnValue = -1

		END	

	END

	RETURN @pReturnValue

END
GO

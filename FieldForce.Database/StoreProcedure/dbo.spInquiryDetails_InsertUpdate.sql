IF OBJECT_ID('dbo.spInquiryDetails_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spInquiryDetails_InsertUpdate];
GO

CREATE   PROCEDURE [dbo].[spInquiryDetails_InsertUpdate]
(
     @pInquiryDetailsId     NUMERIC(18,0)
    ,@pInquiryId            NUMERIC(18,0)
    ,@pProductId            NUMERIC(18,0)
    ,@pQuantity             NUMERIC(18,3)
    ,@pRate                 NUMERIC(18,4)
    ,@pAmount               NUMERIC(18,2)
    ,@pUserId               NUMERIC(18,0) = 0
    ,@pVisitStatus          INT = 0
    ,@pAltUnit              VARCHAR(20) = NULL
    ,@pConversionFactor     NUMERIC(28,15) = 0
    ,@pAltUnitQuantity      NUMERIC(18,3) = 0
    ,@pQuantityRoundOffType TINYINT = 0
    ,@pPerUnitWeight        NUMERIC(18, 3) = 0
    ,@pParameterString      VARCHAR(1000) = ''
    ,@pVisitId              NUMERIC(18, 0) = 0
    ,@pReturnValue          NUMERIC(18,0) OUTPUT
)
AS
BEGIN
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
    SET @pReturnValue = 0

    DECLARE @pUnit VARCHAR(20) = ''
    DECLARE @previousQuantity NUMERIC(18, 2) = 0

    -- Fetch Unit from tblProduct (fallback to Munim001..ItemMaster if needed)
    SELECT @pUnit = ISNULL(Unit, '') FROM dbo.tblProduct WHERE ProductId = @pProductId
    IF ISNULL(@pUnit, '') = ''
    BEGIN
        SELECT @pUnit = ISNULL(Unit, '') FROM Munim001..ItemMaster WHERE ItemMasterId = @pProductId
    END
    SET @pUnit = ISNULL(@pUnit, '')

    IF ISNULL(@pInquiryDetailsId, 0) = 0
    BEGIN
        INSERT INTO [dbo].[tblInquiryDetails]
        (
             InquiryId
            ,ProductId
            ,Unit
            ,Quantity
            ,PendingQuantity
            ,Rate
            ,Amount
            ,IsActive
            ,CommandId
            ,VisitStatus
            ,AltUnit
            ,ConversionFactor
            ,AltUnitQuantity
            ,QuantityRoundOffType
            ,PerUnitWeight
        )
        VALUES
        (
             @pInquiryId
            ,@pProductId
            ,@pUnit
            ,@pQuantity
            ,@pQuantity
            ,@pRate
            ,@pAmount
            ,1
            ,1
            ,@pVisitStatus
            ,@pAltUnit
            ,@pConversionFactor
            ,@pAltUnitQuantity
            ,@pQuantityRoundOffType
            ,@pPerUnitWeight
        )

        SET @pReturnValue = @@IDENTITY
    END
    ELSE
    BEGIN
        SET @previousQuantity = ISNULL((
            SELECT Quantity
            FROM tblInquiryDetails WITH(NOLOCK)
            WHERE InquiryDetailsId = @pInquiryDetailsId
        ), 0)

        UPDATE tblInquiryDetails
        SET  ProductId            = @pProductId
            ,Unit                 = @pUnit
            ,Quantity             = @pQuantity
            ,PendingQuantity      = (PendingQuantity + (@pQuantity - @previousQuantity))
            ,Rate                 = @pRate
            ,Amount               = @pAmount
            ,CommandId            = 2
            ,UpdateBy             = @pUserId
            ,UpdateDateTime       = GETDATE()
            ,VisitStatus          = @pVisitStatus
            ,AltUnit              = @pAltUnit
            ,ConversionFactor     = @pConversionFactor
            ,AltUnitQuantity      = @pAltUnitQuantity
            ,QuantityRoundOffType = @pQuantityRoundOffType
            ,PerUnitWeight        = @pPerUnitWeight
        WHERE InquiryDetailsId = @pInquiryDetailsId

        SET @pReturnValue = @pInquiryDetailsId
    END

    IF @pVisitId > 0 AND NOT EXISTS (SELECT 1 FROM tblVisitDetails WHERE VisitId = @pVisitId AND TableName = 'InquiryDetails')
    BEGIN
        INSERT INTO tblVisitDetails (VisitId, TableName, EntryUserMasterId, EntryDateTime, EntryVersion)
        VALUES (@pVisitId, 'InquiryDetails', @pUserId, GETDATE(), '1.0.7')
    END

    IF EXISTS (SELECT 1 FROM tblInquiryDetails WHERE InquiryId = @pInquiryId AND PendingQuantity < 0)
    BEGIN
        RAISERROR('Pending Quantity goes negative', 16, 1);
    END

    RETURN @pReturnValue
END
GO

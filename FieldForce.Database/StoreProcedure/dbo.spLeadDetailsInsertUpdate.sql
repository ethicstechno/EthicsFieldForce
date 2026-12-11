IF OBJECT_ID('dbo.spLeadDetailsInsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spLeadDetailsInsertUpdate];
GO

-- NEW SP : Mohit 20250823
/*********************************************************************
SP Name		:  spLeadDetailsInsertUpdate
Created By	: Aryan Joshi
Create On	: 22/07/2025
Modified By : 
Modified On : 
Description : Insert update Record in Lead Details
**********************************************************************/

CREATE PROCEDURE spLeadDetailsInsertUpdate
(
	@pLeadDetailsId NUMERIC(18,0),
    @pLeadId NUMERIC(18,0),
    @pProductId VARCHAR(500),
    @pQuantity NUMERIC(18,0),
	@pUnit VARCHAR(500),
	@pRate NUMERIC(18,0),
	@pNotes VARCHAR(500),
    @pEntryUserMasterId NUMERIC(18,0),
    @pReturnValue NUMERIC(18,0) OUT
)
AS
BEGIN

    SET NOCOUNT ON
	SET XACT_ABORT ON
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

    IF NOT EXISTS (SELECT 1 FROM LeadDetails WITH(NOLOCK) WHERE LeadDetailsId = @pLeadDetailsId)
    BEGIN

        INSERT INTO LeadDetails
        (
            LeadId,
            ProductId,
			Quantity,
			Unit,
			Rate,
			Notes,
            EntryUserMasterId,
            EntryDatetime
        )
        VALUES
        (
            @pLeadId,
            @pProductId,
			@pQuantity,
			@pUnit,
			@pRate,
			@pNotes,
            @pEntryUserMasterId,
            GETDATE()
        )

        SET @pReturnValue = SCOPE_IDENTITY()

    END
    ELSE
    BEGIN

        UPDATE LeadDetails
        SET 
			LeadId = @pLeadId,
            ProductId = @pProductId,
			Quantity = @pQuantity,
			Unit = @pUnit,
			Rate = @pRate,
			Notes =@pNotes,
            EditUserMasterId = @pEntryUserMasterId,
            EditDatetime = GETDATE()
        WHERE LeadDetailsId = @pLeadDetailsId

        SET @pReturnValue = @pLeadDetailsId

    END

    RETURN @pReturnValue

    SET NOCOUNT OFF
	SET XACT_ABORT OFF

END
GO

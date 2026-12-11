IF OBJECT_ID('dbo.spLeadInsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spLeadInsertUpdate];
GO

-- NEW SP : Mohit 20250823
/*********************************************************************
SP Name		:  spLeadInsertUpdate
Created By	: Aryan Joshi
Create On	: 22/07/2025
Modified By : 
Modified On : 
Description : Insert update Record in Lead
**********************************************************************/

CREATE PROCEDURE spLeadInsertUpdate
(
    @pLeadId NUMERIC(18,0),
    @pName VARCHAR(500),
    @pMobileNo NUMERIC(18,0),
	@pEmailId VARCHAR(500),
	@pType TINYINT,
    @pFilePath VARCHAR(500),
	@pNotes VARCHAR(500),	
    @pEntryUserMasterId NUMERIC(18,0),
    @pReturnValue NUMERIC(18,0) OUT
)
AS
BEGIN

    SET NOCOUNT ON
	SET XACT_ABORT ON
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

    IF NOT EXISTS (SELECT 1 FROM Lead WITH(NOLOCK) WHERE LeadId = @pLeadId)
    BEGIN

        INSERT INTO Lead
        (
            Name,
            MobileNo,
			EmailId,
			Type,
            FilePath,
			Notes,			
            EntryUserMasterId,
            EntryDatetime
        )
        VALUES
        (
            @pName,
            @pMobileNo,
			@pEmailId,
			@pType,
            @pFilePath,
			@pNotes,			
            @pEntryUserMasterId,
            GETDATE()
        )

        SET @pReturnValue = SCOPE_IDENTITY()

    END
    ELSE
    BEGIN

        UPDATE Lead
        SET 
			Name = @pName,
            MobileNo = @pMobileNo,
			EmailId = @pEmailId,
			Type = @pType,
            FilePath = @pFilePath,
			Notes =@pNotes,			
            EditUserMasterId = @pEntryUserMasterId,
            EditDatetime = GETDATE()
        WHERE LeadId = @pLeadId

        SET @pReturnValue = @pLeadId

    END

    RETURN @pReturnValue

    SET NOCOUNT OFF
	SET XACT_ABORT OFF

END
GO

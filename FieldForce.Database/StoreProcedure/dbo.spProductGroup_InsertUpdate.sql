IF OBJECT_ID('dbo.spProductGroup_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spProductGroup_InsertUpdate];
GO

CREATE PROCEDURE spProductGroup_InsertUpdate
(
	 @pProductGroupID int ,  
	 @pParentProductGroupID int,
	 @pProductGroupName varchar(100), 
	 @pIsActive bit,
	 @pCreateBy numeric (18,0),
	 @pSourceFormId BIGINT = 234,
     @pReturnValue BIGINT OUTPUT
)
AS
BEGIN

    SET NOCOUNT ON;
	SET XACT_ABORT ON;
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

    IF NOT EXISTS ( SELECT 1 from tblProductGroup WITH (NOLOCK) WHERE ProductGroupID = @pProductGroupID)  
    BEGIN

        INSERT INTO tblProductGroup 
		(
			ParentProductGroupID, 
			ProductGroupName, 
			IsActive,
			CreateBy,
			CreateDateTime,
			SourceFormId
		)
        VALUES 
		(
			@pParentProductGroupID, 
			@pProductGroupName, 
			@pIsActive,
			@pCreateBy,
			GETDATE(),
			ISNULL(NULLIF(@pSourceFormId, 0), 234)
		);

        SET @pProductGroupID = SCOPE_IDENTITY();
        SET @pReturnValue = @pProductGroupID;

    END
    ELSE
    BEGIN

        UPDATE tblProductGroup 
		SET
            ParentProductGroupID = @pParentProductGroupID, 
			ProductGroupName = @pProductGroupName, 
			IsActive = @pIsActive,
			UpdateBy = @pCreateBy,
			UpdateDateTime = GETDATE()
        WHERE ProductGroupID = @pProductGroupID;

        SET @pReturnValue = @pProductGroupID;

    END

    Return @pReturnValue

	SET NOCOUNT OFF;
	SET XACT_ABORT OFF;

END
GO

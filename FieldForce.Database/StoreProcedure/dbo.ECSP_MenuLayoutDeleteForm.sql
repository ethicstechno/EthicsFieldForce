IF OBJECT_ID('dbo.ECSP_MenuLayoutDeleteForm', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_MenuLayoutDeleteForm;
GO

CREATE PROCEDURE [dbo].[ECSP_MenuLayoutDeleteForm]
(
    @formId NUMERIC(18,0)
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRAN;
    DELETE FROM dbo.MenuLayout WHERE FormId = @formId;
    DELETE FROM dbo.UserRoleDetails WHERE FormId = @formId AND MenuType = 'M';
    UPDATE dbo.MenuMaster SET DeActivated = 1 WHERE FormId = @formId;
    COMMIT TRAN;

    SELECT 1 AS Success, 'Form removed successfully.' AS Message;
END
GO

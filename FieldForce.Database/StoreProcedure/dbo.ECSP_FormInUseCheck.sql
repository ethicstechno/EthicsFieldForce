IF OBJECT_ID('dbo.ECSP_FormInUseCheck', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_FormInUseCheck;
GO

CREATE PROCEDURE [dbo].[ECSP_FormInUseCheck]
(
    @formId NUMERIC(18,0)
)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @InUse BIT = 0;
    DECLARE @Reason VARCHAR(250) = '';

    IF EXISTS (SELECT 1 FROM dbo.MenuMaster WHERE ParentId = @formId AND DeActivated = 0)
    BEGIN
        SET @InUse = 1;
        SET @Reason = 'This menu has child items.';
    END
    ELSE IF EXISTS (SELECT 1 FROM dbo.DashboardConfiguration WHERE FormId = @formId AND IsDeleted = 0)
    BEGIN
        SET @InUse = 1;
        SET @Reason = 'This form is mapped in Dashboard Configuration.';
    END

    SELECT @InUse AS IsInUse, @Reason AS Reason;
END
GO

IF OBJECT_ID('dbo.spNotificationResetFirebaseAPIStatusUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spNotificationResetFirebaseAPIStatusUpdate];
GO

CREATE PROCEDURE spNotificationResetFirebaseAPIStatusUpdate
(
    @pNotificationDetailsId numeric(18,0)=0,	
	@pReturnValue  NUMERIC(18,0) output
)
--WITH ENCRYPTION
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pReturnValue = 0

	UPDATE tblNotificationDetails
	SET FirebaseAPIStatus = 0
	WHERE NotificationDetailsId = @pNotificationDetailsId

	SET @pReturnValue = @pNotificationDetailsId

	RETURN @pReturnValue
	
END
GO

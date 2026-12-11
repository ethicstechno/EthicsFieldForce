IF OBJECT_ID('dbo.spNotificationReadUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spNotificationReadUpdate];
GO

CREATE PROCEDURE spNotificationReadUpdate
(
    @pNotificationDetailsId numeric(18,0)=0,
	@pUserId NUMERIC(18,0)=0,	
	@pIsReadAll int = 0,
	@pReturnValue  NUMERIC(18,0) output
)
--WITH ENCRYPTION
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pReturnValue = 0

	IF (@pIsReadAll = 1)
	BEGIN

		UPDATE tblNotificationDetails
		SET IsRead = 1,
			ReadDatetime = GETDATE()
		WHERE ToUserMasterId = @pUserId

	END
	ELSE
	BEGIN

		UPDATE tblNotificationDetails
		SET IsRead = 1,
			ReadDatetime = GETDATE()
		WHERE NotificationId = @pNotificationDetailsId 
		AND ToUserMasterId = @pUserId

	END

	SET @pReturnValue = @pNotificationDetailsId

	RETURN @pReturnValue
	
END
GO

IF OBJECT_ID('dbo.spUserNotification_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUserNotification_Get];
GO

CREATE PROCEDURE spUserNotification_Get
(
	@pUserId NUMERIC(18,0) = 0,
    @pIsFirebaseAPIStatus BIT = 0
)
--WITH ENCRYPTION
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

    IF ( @pIsFirebaseAPIStatus = 0 )
    BEGIN

	     SELECT 
            N.NotificationId,
		    N.FromUserMasterId,
		    (UM.FirstName + ' ' + UM.LastName) AS FromUserName,
            N.NotificationTitle,
            N.NotificationMessage,
            N.FormId,
            N.TableName,
            N.TransactionId,
            N.MessageSentDevice,
            N.NotificationType,       
            ND.NotificationDetailsId,
            ND.ToUserMasterId,
		    (UM1.FirstName + ' ' + UM1.LastName) AS ToUserName,
            ND.SentDateTime,
            ND.IsRead,
            ND.ReadDatetime ,
	        UM1.DeviceToken
        FROM tblNotification N
        INNER JOIN tblNotificationDetails ND 
	    ON N.NotificationId = ND.NotificationId
		AND IsRead = 0
	    INNER JOIN tblUsers UM
	    ON N.FromUserMasterId = UM.UserId
	    INNER JOIN tblUsers UM1
	    ON ND.ToUserMasterId = UM1.UserId
        AND ND.ToUserMasterId = @pUserId
        ORDER BY ND.SentDateTime DESC;  

    END
    ELSE
    BEGIN

        
        SELECT 
            N.NotificationId,
	        N.FromUserMasterId,
	        (UM.FirstName + ' ' + UM.LastName) AS FromUserName,
            N.NotificationTitle,
            N.NotificationMessage,
            N.FormId,
            N.TableName,
            N.TransactionId,
            N.MessageSentDevice,
            N.NotificationType,       
            ND.NotificationDetailsId,
            ND.ToUserMasterId,
	        (UM1.FirstName + ' ' + UM1.LastName) AS ToUserName,
            ND.SentDateTime,
            ND.IsRead,
            ND.ReadDatetime,
	        UM1.DeviceToken
        INTO #EFHT_NOTIFICATION
        FROM tblNotification N
        INNER JOIN tblNotificationDetails ND 
        ON N.NotificationId = ND.NotificationId
        AND ND.FirebaseAPIStatus = 0
        INNER JOIN tblUsers UM
        ON N.FromUserMasterId = UM.UserId
        INNER JOIN tblUsers UM1
        ON ND.ToUserMasterId = UM1.UserId   
        AND UM1.DeviceToken <> ''
        ORDER BY ND.SentDateTime DESC;

        IF EXISTS ( SELECT TOP 1 1 FROM #EFHT_NOTIFICATION  )
        BEGIN

            UPDATE tblNotificationDetails
            SET FirebaseAPIStatus = 1
            WHERE NotificationDetailsId IN (SELECT NotificationDetailsId FROM #EFHT_NOTIFICATION  )
            
        END

        SELECT * FROM #EFHT_NOTIFICATION

    END

    IF OBJECT_ID('tempdb.dbo.#EFHT_NOTIFICATION','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #EFHT_NOTIFICATION

	END

END
GO

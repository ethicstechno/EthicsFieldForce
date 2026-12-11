IF OBJECT_ID('dbo.spNotificationCount_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spNotificationCount_Get];
GO

CREATE PROCEDURE spNotificationCount_Get
(
	@pUserId NUMERIC(18,0)=0
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	 SELECT
        SUM(CASE WHEN ND.IsRead = 0 THEN 1 END) AS UnreadCount, 
        COUNT(1) AS TotalCount
    FROM tblNotification N
    INNER JOIN tblNotificationDetails ND 
	ON N.NotificationId = ND.NotificationId
    AND ND.ToUserMasterId = @pUserId
    INNER JOIN tblUsers UM 
	ON UM.UserId = ND.ToUserMasterId
    GROUP BY ND.ToUserMasterId, UM.FirstName;
	
END
GO

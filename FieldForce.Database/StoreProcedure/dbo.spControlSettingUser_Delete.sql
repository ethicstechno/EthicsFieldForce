SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE OR ALTER PROCEDURE [dbo].[spControlSettingUser_Delete]
    @ControlSettingUserId NUMERIC(18, 0),
    @UserId NUMERIC(18, 0) = 1
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.ControlSettingUser
    SET IsActive = 0, IsDeleted = 1, UpdatedByUserMasterId = @UserId, UpdatedDateTime = GETDATE()
    WHERE ControlSettingUserId = @ControlSettingUserId;
END
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spControlSettingUser_Delete')
BEGIN
	DROP PROCEDURE [dbo].[spControlSettingUser_Delete]
END
GO

CREATE PROCEDURE [dbo].[spControlSettingUser_Delete]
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

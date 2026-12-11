IF OBJECT_ID('dbo.spUserRoleDetailsInsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUserRoleDetailsInsertUpdate];
GO

/*******************************************************************
* PROCEDURE	: spUserRoleDetailsInsertUpdate
* PURPOSE	: USER ROLE Detail insert update
* REMARKS	: 
* CREATED ON: 02.12.2024
* AUTHOR	: Goletar.Nikunj
********************************************************************/
CREATE PROCEDURE [dbo].[spUserRoleDetailsInsertUpdate](
	@userRoleDetailsId numeric(18,0),
	@userRoleId numeric(18,0),
	@formId numeric(18,0),
	@allowRights bit,
	@allowAdd bit,
	@allowView bit,
	@allowEdit bit,
	@allowDelete bit,
	@menuType char(1),
	@allowPrint BIT = 0,
	@canAmend BIT = 0,
	@canViewAllData BIT = 0,
	@canViewOwnData BIT = 0,
	@canViewTeamData BIT = 0,
	@canClone BIT = 0,
	@canShare BIT = 0,
	@canImport BIT = 0,
	@canExport BIT = 0,
	@canCustomizeColumns BIT = 0,
	@canCustomizeLayout BIT = 0,
	@canUploadAttachment BIT = 0,
	@canDeleteAttachment BIT = 0,
	@canCreateActivity BIT = 0,
	@canCreateTask BIT = 0,
	@pReturnValue numeric(18,0) out

)

--WITH ENCRYPTION
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
			DECLARE @parentID numeric(18,0) = 0

	IF ( @menuType IN('M'))
		BEGIN

			SELECT @parentID = ParentID FROM MenuMaster WHERE FormId = @formId

		END

	IF ( @menuType IN('R'))
		BEGIN

			SELECT @parentID = 215

		END

	IF NOT EXISTS (SELECT 1 FROM UserRoleDetails WITH(NOLOCK) WHERE FormId = @parentID AND UserRoleId = @userRoleId)
	BEGIN

			INSERT INTO UserRoleDetails (
				UserRoleId,
				FormId,
				AllowRights,
				AllowAdd,
				AllowView,
				AllowEdit,
				AllowDelete,
				MenuType,
				AllowPrint
			)
			SELECT 
				@userRoleId as UserRoleId,
				FormId,
				1 AllowRights,
				1 AllowAdd,
				1 AllowView,
				1 AllowEdit,
				1 AllowDelete,		
				'M' MenuType,
				1 AllowPrint
			FROM MenuMaster WHERE FormId = @parentID
	END
	
	IF NOT EXISTS (SELECT 1 FROM UserRoleDetails WITH(NOLOCK) WHERE UserRoleDetailsId = @userRoleDetailsId)
	BEGIN
	 
		 INSERT INTO UserRoleDetails 
		 (
			 UserRoleId,
			 FormId,
			 AllowRights,
			 AllowAdd,
			 AllowView,
			 AllowEdit,
			 AllowDelete,
			 MenuType,
			 AllowPrint,
			 CanAmend,
			 CanViewAllData,
			 CanViewOwnData,
			 CanViewTeamData,
			 CanClone,
			 CanShare,
			 CanImport,
			 CanExport,
			 CanCustomizeColumns,
			 CanCustomizeLayout,
			 CanUploadAttachment,
			 CanDeleteAttachment,
			 CanCreateActivity,
			 CanCreateTask
		 )
		 VALUES
		 (
			 @userRoleId,
			 @formId,
			 @allowRights,
			 @allowAdd,
			 @allowView,
			 @allowEdit,
			 @allowDelete,
			 @menuType,
			 @allowPrint,
			 @canAmend,
			 @canViewAllData,
			 @canViewOwnData,
			 @canViewTeamData,
			 @canClone,
			 @canShare,
			 @canImport,
			 @canExport,
			 @canCustomizeColumns,
			 @canCustomizeLayout,
			 @canUploadAttachment,
			 @canDeleteAttachment,
			 @canCreateActivity,
			 @canCreateTask
		 )
	
		SET @pReturnValue = @@IDENTITY
	
	END
	ELSE
	BEGIN

		UPDATE UserRoleDetails 
		SET
		UserRoleId=@userRoleId,
		AllowAdd=@allowAdd,
		AllowDelete=@allowDelete,
		AllowEdit=@allowEdit,
		AllowRights=@allowRights,
		AllowView=@allowView,
		MenuType = @menuType,
		AllowPrint = @allowPrint,
		CanAmend = @canAmend,
		CanViewAllData = @canViewAllData,
		CanViewOwnData = @canViewOwnData,
		CanViewTeamData = @canViewTeamData,
		CanClone = @canClone,
		CanShare = @canShare,
		CanImport = @canImport,
		CanExport = @canExport,
		CanCustomizeColumns = @canCustomizeColumns,
		CanCustomizeLayout = @canCustomizeLayout,
		CanUploadAttachment = @canUploadAttachment,
		CanDeleteAttachment = @canDeleteAttachment,
		CanCreateActivity = @canCreateActivity,
		CanCreateTask = @canCreateTask
		WHERE
		UserRoleDetailsId=@userRoleDetailsId

		SET @pReturnValue = @userRoleDetailsId
	END

	RETURN @pReturnValue

END
GO

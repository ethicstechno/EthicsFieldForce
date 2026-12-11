IF OBJECT_ID('dbo.spMenuMasterUserRoleGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spMenuMasterUserRoleGet];
GO

/*******************************************************************
* PROCEDURE	: exec spMenuMasterUserRoleGet 4
* PURPOSE	: For GET Menu UserRole wise.
* REMARKS	: 
* CREATED ON: 30.11.2024
* AUTHOR	: GOLETAR NIKUNJ
********************************************************************/
CREATE PROCEDURE [dbo].[spMenuMasterUserRoleGet]
(
	@userRoleId numeric(18,0)=0,
	@isAppReport int = 0
)
AS
BEGIN
	
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	DECLARE @userrolename VARCHAR(100) = ''
	DECLARE @parentID NUMERIC(18,0) = 0

	SELECT @userrolename = RoleName 
	FROM UserRoles 
	WHERE RoleId = @userRoleId

	DECLARE @reportMenuShow INT = 0
	IF (@isAppReport = 0)
	BEGIN
		
		SET @reportMenuShow = 1
		set @isAppReport = 0

	END
	ELSE IF (@isAppReport = 1)
	BEGIN

		SET @reportMenuShow = 0
		set @isAppReport = 1

	END
	ELSE
	BEGIN

		SET @reportMenuShow = 2

	END
	
	CREATE Table #temp
	(
		MenuLevel SMALLINT,
		FormId NUMERIC(18,0),
		MenuText VARCHAR(100),
		MenuDescription  NVARCHAR(510),
		NavigationUrl NVARCHAR(510),
		ParentId INT ,
		DeActivated BIT,
		Controller NVARCHAR(510),
		Action NVARCHAR(510),
		Class NVARCHAR(100),
		ImageSrc NVARCHAR(200),
		DisplayRank INT,
		HasAccess BIT,
		UserRoleDetailsId numeric(18,0),
		AllowRights BIT,
		AllowAdd BIT,
		AllowDelete BIT,
		AllowEdit BIT,
		AllowView BIT,
		MenuType CHAR(1),
		AllowPrint BIT,
		CanAmend BIT,
		CanViewAllData BIT,
		CanViewOwnData BIT,
		CanViewTeamData BIT,
		CanClone BIT,
		CanShare BIT,
		CanImport BIT,
		CanExport BIT,
		CanCustomizeColumns BIT,
		CanCustomizeLayout BIT,
		CanUploadAttachment BIT,
		CanDeleteAttachment BIT,
		CanCreateActivity BIT,
		CanCreateTask BIT,
		IsAppReport BIT
	)

	INSERT INTO #temp
	SELECT 	
		M.MenuLevel,
		M.FormId,
		M.MenuText,
		M.MenuDescription,
		M.NavigationUrl,
		M.ParentId as ParentId,
		M.DeActivated,
		M.Controller,
		M.Action,
		M.Class,
		M.ImageSrc,
		DisplayRank = ISNULL(M.DisplayRank,9999),
		(CASE WHEN ISNULL(URD.FormId, 0) > 0 THEN 1 ELSE 0 END) AS HasAccess,
		ISNULL(URD.UserRoleDetailsId, 0) AS UserRoleDetailsId,
		ISNULL(URD.AllowRights, 0) AS AllowRights,
		ISNULL(URD.AllowAdd, 0) AS AllowAdd,
		ISNULL(URD.AllowDelete, 0) AS AllowDelete,
		ISNULL(URD.AllowEdit, 0) AS AllowEdit,
		ISNULL(URD.AllowView, 0) AS AllowView,
		'M' AS MenuType,
		ISNULL(URD.AllowPrint, 0) AS AllowPrint,
		ISNULL(URD.CanAmend, 0) AS CanAmend,
		ISNULL(URD.CanViewAllData, 0) AS CanViewAllData,
		ISNULL(URD.CanViewOwnData, 0) AS CanViewOwnData,
		ISNULL(URD.CanViewTeamData, 0) AS CanViewTeamData,
		ISNULL(URD.CanClone, 0) AS CanClone,
		ISNULL(URD.CanShare, 0) AS CanShare,
		ISNULL(URD.CanImport, 0) AS CanImport,
		ISNULL(URD.CanExport, 0) AS CanExport,
		ISNULL(URD.CanCustomizeColumns, 0) AS CanCustomizeColumns,
		ISNULL(URD.CanCustomizeLayout, 0) AS CanCustomizeLayout,
		ISNULL(URD.CanUploadAttachment, 0) AS CanUploadAttachment,
		ISNULL(URD.CanDeleteAttachment, 0) AS CanDeleteAttachment,
		ISNULL(URD.CanCreateActivity, 0) AS CanCreateActivity,
		ISNULL(URD.CanCreateTask, 0) AS CanCreateTask,
		M.IsAppMenu AS IsAppReport		
	FROM MenuMaster M  
	LEFT JOIN UserRoleDetails URD 
	ON URD.FormId = M.FormId 
	AND URD.UserRoleId = @userRoleId
	AND URD.MenuType = 'M'
	LEFT JOIN UserRoles UR 
	ON UR.RoleId = URD.UserRoleId
	AND UR.RoleId = @userRoleId
	WHERE M.DeActivated = 0 
	--AND M.ParentId <> 215

	UNION 

	SELECT 
		 2 AS MenuLevel ,
		 RPT.ReportSetupId AS FormId,
		 ReportName AS MenuText,
		 ReportName AS MenuDescription,
		 '' AS NavigationUrl,
		 0 AS ParentId,
		 0 AS DeActivated,
		 'Report' AS Controller,
		 ReportName AS Action,
		 '' AS Class,
		 '' AS ImageSrc,
		 1 AS DisplayRank,
		 ISNULL(URD.FormId, 0) AS HasAccess,
		ISNULL(URD.UserRoleDetailsId,0) AS UserRoleDetailsId,		
		ISNULL(URD.AllowRights,0) AS AllowRights,
		ISNULL(URD.AllowAdd,0) AS AllowAdd,
		ISNULL(URD.AllowDelete,0) AS AllowDelete,
		ISNULL(URD.AllowEdit,0) AS AllowEdit,
		ISNULL(URD.AllowView,0) AS AllowView,
		'R' AS MenuType,
		ISNULL(URD.AllowPrint,0) AS AllowPrint,
		ISNULL(URD.CanAmend, 0) AS CanAmend,
		ISNULL(URD.CanViewAllData, 0) AS CanViewAllData,
		ISNULL(URD.CanViewOwnData, 0) AS CanViewOwnData,
		ISNULL(URD.CanViewTeamData, 0) AS CanViewTeamData,
		ISNULL(URD.CanClone, 0) AS CanClone,
		ISNULL(URD.CanShare, 0) AS CanShare,
		ISNULL(URD.CanImport, 0) AS CanImport,
		ISNULL(URD.CanExport, 0) AS CanExport,
		ISNULL(URD.CanCustomizeColumns, 0) AS CanCustomizeColumns,
		ISNULL(URD.CanCustomizeLayout, 0) AS CanCustomizeLayout,
		ISNULL(URD.CanUploadAttachment, 0) AS CanUploadAttachment,
		ISNULL(URD.CanDeleteAttachment, 0) AS CanDeleteAttachment,
		ISNULL(URD.CanCreateActivity, 0) AS CanCreateActivity,
		ISNULL(URD.CanCreateTask, 0) AS CanCreateTask,
		IsAppReport
	FROM tblReportSetup RPT
	LEFT JOIN UserRoleDetails URD 
	ON URD.FormId= RPT.ReportSetupId 	
	AND URD.MenuType ='R'	
	AND URD.UserRoleId = @userRoleId
	LEFT JOIN UserRoles UR 
	ON UR.RoleId=URD.UserRoleId	
	AND UR.RoleId = @userRoleId
	WHERE RPT.IsActive = 1
	  AND (@isAppReport = 2 OR RPT.IsAppReport = CAST(@isAppReport AS BIT))
	
	SELECT 
		@parentID = FormId  
	FROM MenuMaster 
	WHERE MenuText = 'Reports'

	UPDATE #temp  
	SET ParentId=@parentID 
	WHERE ParentId = 0  AND MenuType ='R'

	SELECT 
		*,ROW_NUMBER() OVER (ORDER BY (SELECT 100)) row_num
	FROM #temp 
	ORDER BY MenuType,FormId

	IF OBJECT_ID('tempdb.dbo.#temp','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #temp

	END

END
GO

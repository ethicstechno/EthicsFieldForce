-- ============================================================================
-- Migration Script: Switch from dbo.UserRoles to dbo.UserRole
-- 1. Copies missing rows from dbo.UserRoles -> dbo.UserRole (preserving IDs)
-- 2. Updates all 27 affected Stored Procedures to use dbo.UserRole
-- ============================================================================

IF OBJECT_ID('dbo.UserRoles', 'U') IS NOT NULL AND OBJECT_ID('dbo.UserRole', 'U') IS NOT NULL
BEGIN
    SET IDENTITY_INSERT dbo.UserRole ON;

    INSERT INTO dbo.UserRole (
        UserRoleId,
        UserTypeId,
        UserRoleName,
        IsActive,
        IsDeleted,
        CreatedByUserMasterId,
        CreatedDateTime,
        UpdatedByUserMasterId,
        UpdatedDateTime,
        DeletedByUserMasterId,
        DeletedDateTime
    )
    SELECT
        S.RoleId,
        1 AS UserTypeId,
        LEFT(ISNULL(S.RoleName, ''), 50),
        ISNULL(S.IsActive, 1),
        ISNULL(S.IsDeleted, 0),
        ISNULL(NULLIF(S.CreateBy, 0), 1),
        ISNULL(S.CreateDateTime, GETDATE()),
        NULLIF(S.UpdateBy, 0),
        CASE WHEN S.UpdateDateTime > '1900-01-01' THEN S.UpdateDateTime ELSE NULL END,
        NULLIF(S.DeleteBy, 0),
        CASE WHEN S.DeleteDateTime > '1900-01-01' THEN S.DeleteDateTime ELSE NULL END
    FROM dbo.UserRoles S
    WHERE NOT EXISTS (
        SELECT 1 FROM dbo.UserRole T WHERE T.UserRoleId = S.RoleId
    );

    SET IDENTITY_INSERT dbo.UserRole OFF;

    IF COL_LENGTH('dbo.UserRoles', 'DefaultDashboardFormId') IS NOT NULL
    BEGIN
        EXEC('UPDATE T SET T.DefaultDashboardFormId = S.DefaultDashboardFormId FROM dbo.UserRole T INNER JOIN dbo.UserRoles S ON S.RoleId = T.UserRoleId WHERE T.DefaultDashboardFormId IS NULL;');
    END
END
GO

-- --- dbo.spRoleMaster_ListAll.sql ---
/****** Object:  StoredProcedure [dbo].[spRoleMaster_ListAll]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO





-- Created By : Satish Siddhantar (01/Sep/2016)
-- Modified by : Satish Siddhantar(01/Sep/2016)
-- Drop procedure spTableMaster_ListAll

/*
DECLARE @iErr int
EXEC @iErr = spRoleMaster_ListAll 0
select @iErr

Select * From UserRoles
Select * from tblOrganizationmaster
*/

CREATE OR ALTER PROCEDURE [dbo].[spRoleMaster_ListAll]
	@pRoleID int,
	@pIsActive  SMALLINT = 1 
	
-- with encryption    
AS  
BEGIN  

	BEGIN TRY
	
		SET NOCOUNT ON

		DECLARE @iError INT
		SET @iError = 0		
		
		IF @pRoleID <> 0
		BEGIN
			IF NOT EXISTS ( SELECT 1 
					FROM dbo.UserRole with (Nolock)
					WHERE UserRoleId = @pRoleID
						AND IsDeleted = 0
						)	
			BEGIN
				RAISERROR('Invalid Role',16,1);
			END		
		END
		
		SELECT TM.UserRoleId AS RoleId
			, TM.UserRoleName AS RoleName
			, TM.*
			, CASE WHEN TM.IsActive = 1 THEN 'Active' Else 'In Active' END DataStatus
		FROM dbo.UserRole TM WITH (NOLOCK)
		WHERE (@pRoleID = 0 OR TM.UserRoleId = @pRoleID)    
			AND (@pIsActive = -1 OR TM.IsActive = @pIsActive)
			AND TM.IsDeleted = 0
		ORDER BY TM.UserRoleId DESC
	
	END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		--IF @@TRANCOUNT > 1
		--BEGIN			
			--ROLLBACK TRANSACTION
		--END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;	
	
END






GO

-- --- dbo.spRoleMaster_Add.sql ---
/****** Object:  StoredProcedure [dbo].[spRoleMaster_Add]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


-- Created By : Satish Siddhantar (01/Sep/2016)
-- Modified by : Satish Siddhantr(01/Sep/2016) one more condition added to Role Master already exist of restaurant chain det id
--Drop procedure spRoleMaster_Add

/*
Declare @iError int, @pRoleID int
SET @pRoleID = 0
EXEC @iError = spRoleMaster_Add @pRoleID OUTPUT,'1',2,1,1
Select @iError AS Error, @pRoleID AS RoleID

Select * from UserRoles
Select * from UserRolesHistory
*/

CREATE OR ALTER PROCEDURE [dbo].[spRoleMaster_Add]
	-- Add the parameters for the stored procedure here
	@pRoleID int output,
	@pRoleName varchar(50),
	
	@pIsActive bit,
	@pCreateBy int
	
AS
BEGIN
	BEGIN TRY
	
		BEGIN TRANSACTION	
		--SET NOCOUNT ON added to prevent extra result sets from
		--interfering with SELECT statements.
		SET NOCOUNT ON;
	
		DECLARE @dCurrDateTime DATETIME
			
		SELECT @dCurrDateTime = GETDATE()
		
		IF EXISTS ( SELECT 1
					FROM dbo.UserRole WITH (NOLOCK)
					WHERE UserRoleName = @pRoleName
						AND IsDeleted = 0
						)
		BEGIN
			RAISERROR('Role already exists',16,2);
		END						
						
		IF NOT EXISTS ( SELECT 1
			FROM tblUsers WITH (NOLOCK)
			WHERE UserID = @pCreateBy
				)		
		BEGIN
			RAISERROR('Invalid/Inactive logged in User',16,3);
		END 		
	
	-- Insert statements for procedure here
		INSERT INTO dbo.UserRole
			(UserTypeId, UserRoleName
			, IsActive, IsDeleted
			, CreatedByUserMasterId, CreatedDateTime)
		VALUES (1, @pRoleName
			, @pIsActive, 0
			, @pCreateBy, @dCurrDateTime)

		SET @pRoleID = SCOPE_IDENTITY();
			
		COMMIT TRANSACTION
		
	END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		IF @@TRANCOUNT > 0
		BEGIN			
			ROLLBACK TRANSACTION
		END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;	
END



GO

-- --- dbo.spRoleMaster_Update.sql ---
/****** Object:  StoredProcedure [dbo].[spRoleMaster_Update]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



-- Created By : Satish Siddhantar (01/Sep/2016)
-- Modified by : Satish Siddhantr(01/Sep/2016) one more condition added to Role Master already exist of restaurant chain det id
--Drop procedure spRoleMaster_Update

/*
Declare @iError int, @pRoleID int
SET @pRoleID = 1
EXEC @iError = spRoleMaster_Update @pRoleID,'1',2,1,1
Select @iError AS Error, @pRoleID AS RoleID

Select * from UserRoles
Select * from UserRolesHistory
*/

CREATE OR ALTER PROCEDURE [dbo].[spRoleMaster_Update]
	-- Add the parameters for the stored procedure here
	@pRoleID int,
	@pRoleName varchar(50),
	
	@pIsActive bit,
	@pUpdateBy int
	
AS
BEGIN
	BEGIN TRY
	
		--BEGIN TRANSACTION	
		--SET NOCOUNT ON added to prevent extra result sets from
		--interfering with SELECT statements.
		SET NOCOUNT ON;
	
		DECLARE @dCurrDateTime DATETIME
			
		SELECT @dCurrDateTime = GETDATE()
		
		IF EXISTS ( SELECT 1
					FROM dbo.UserRole WITH (NOLOCK)
					WHERE UserRoleName = @pRoleName 
						AND UserRoleId <> @pRoleID
						AND IsActive = 1
						AND IsDeleted = 0 )
		BEGIN
			RAISERROR('Role already exists',16,3);
		END						
						
		--IF NOT EXISTS ( SELECT 1
		--	FROM tblUsers WITH (NOLOCK)
		--	WHERE UserID = @pUpdateBy
		--		AND IsActive = 1
		--		AND IsDeleted = 0)		
		--BEGIN
		--	RAISERROR('Invalid/Inactive logged in User',16,4);
		--END 		
		
	
	-- Update statements for procedure here
		UPDATE dbo.UserRole WITH (ROWLOCK)
		SET UserRoleName = @pRoleName
			, IsActive = @pIsActive
			, UpdatedByUserMasterId = @pUpdateBy
			, UpdatedDateTime = @dCurrDateTime
		WHERE UserRoleId = @pRoleID
			
		--COMMIT TRANSACTION
		
	END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		--IF @@TRANCOUNT > 1
		--BEGIN			
			--ROLLBACK TRANSACTION
		--END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;	
END




GO

-- --- dbo.spRoleMaster_Delete.sql ---
/****** Object:  StoredProcedure [dbo].[spRoleMaster_Delete]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


-- Created By : Satish Siddhantar (01/Sep/2016)
-- Modified by : Satish Siddhantar(01/Sep/2016) RestaurantID parameter Added
--Drop procedure spTableMaster_Delete

/*
Declare @iError int, @pRoleID int
SET @pRoleID = 1
EXEC @iError = spRoleMaster_Delete @pRoleID,1
Select @iError AS Error, @pRoleID AS RoleID

Select * from UserRoles
Select * from UserRolesHistory
*/

CREATE OR ALTER PROCEDURE [dbo].[spRoleMaster_Delete]
	-- Add the parameters for the stored procedure here
	@pRoleID INT,
	@pDeleteBy INT
	
AS
BEGIN
	BEGIN TRY
	
		--BEGIN TRANSACTION	
		--SET NOCOUNT ON added to prevent extra result sets from
		--interfering with SELECT statements.
		SET NOCOUNT ON;
	
		DECLARE @dCurrDateTime DATETIME
			, @iRoleID INT
			, @bIsActive BIT
			
		SELECT @dCurrDateTime = GETDATE()
			, @iRoleID = 0
			, @bIsActive = 0			
		
		IF NOT EXISTS ( SELECT 1
			FROM dbo.UserRole WITH (NOLOCK)
			WHERE UserRoleId = @pRoleID 
				AND IsDeleted = 0 )
		BEGIN
			RAISERROR('Invalid Table',16,1);
		END	
		
		IF NOT EXISTS ( SELECT 1
			FROM tblUsers WITH (NOLOCK)
			WHERE UserID = @pDeleteBy
				AND IsActive = 1
				AND IsDeleted = 0)		
		BEGIN
			RAISERROR('Invalid/Inactive logged in User',16,2);
		END 				

	-- Update statements for procedure here
		UPDATE dbo.UserRole WITH (ROWLOCK)
		SET IsDeleted = 1
			, DeletedByUserMasterId = @pDeleteBy
			, DeletedDateTime = @dCurrDateTime
		WHERE UserRoleId = @pRoleID 
	
		--COMMIT TRANSACTION
		
	END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		--IF @@TRANCOUNT > 1
		--BEGIN			
			--ROLLBACK TRANSACTION
		--END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;	
END




GO

-- --- dbo.spMenuMasterUserRoleGet.sql ---
/*******************************************************************
* PROCEDURE	: exec spMenuMasterUserRoleGet 4
* PURPOSE	: For GET Menu UserRole wise.
* REMARKS	: 
* CREATED ON: 30.11.2024
* AUTHOR	: GOLETAR NIKUNJ
********************************************************************/
CREATE OR ALTER PROCEDURE [dbo].[spMenuMasterUserRoleGet]
(
	@userRoleId numeric(18,0)=0,
	@isAppReport int = 0
)
AS
BEGIN
	
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	DECLARE @userrolename VARCHAR(100) = ''
	DECLARE @parentID NUMERIC(18,0) = 0

	SELECT @userrolename = UserRoleName 
	FROM dbo.UserRole 
	WHERE UserRoleId = @userRoleId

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
		M.IsAppMenu AS IsAppReport		
	FROM MenuMaster M  
	LEFT JOIN UserRoleDetails URD 
	ON URD.FormId = M.FormId 
	AND URD.UserRoleId = @userRoleId
	AND URD.MenuType = 'M'
	LEFT JOIN dbo.UserRole UR 
	ON UR.UserRoleId = URD.UserRoleId
	AND UR.UserRoleId = @userRoleId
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
		IsAppReport
	FROM tblReportSetup RPT
	LEFT JOIN UserRoleDetails URD 
	ON URD.FormId= RPT.ReportSetupId 	
	AND URD.MenuType ='R'	
	AND URD.UserRoleId = @userRoleId
	LEFT JOIN dbo.UserRole UR 
	ON UR.UserRoleId=URD.UserRoleId	
	AND UR.UserRoleId = @userRoleId
	WHERE RPT.IsActive=1	
	AND (@reportMenuShow = ( case when @reportMenuShow = 2 then @reportMenuShow else @isAppReport end)) OR RPT.IsAppReport = CAST(@reportMenuShow AS BIT)
	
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

-- --- dbo.spMenuMasterGet.sql ---
CREATE OR ALTER PROCEDURE [dbo].[spMenuMasterGet]
(
    @userRoleId NUMERIC(18,0) = 1,
    @isAppReport INT = 0
)
AS
BEGIN
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    DECLARE @parentID NUMERIC(18,0) = 0;
    DECLARE @hasLayout BIT = CASE WHEN EXISTS (SELECT 1 FROM dbo.MenuLayout WHERE ClientId = 1) THEN 1 ELSE 0 END;

    CREATE TABLE #temp
    (
        MenuLevel SMALLINT,
        FormId NUMERIC(18,0),
        MenuText VARCHAR(100) COLLATE DATABASE_DEFAULT,
        MenuDescription NVARCHAR(510) COLLATE DATABASE_DEFAULT,
        NavigationUrl NVARCHAR(510) COLLATE DATABASE_DEFAULT,
        ParentId INT,
        DeActivated BIT,
        Controller NVARCHAR(510) COLLATE DATABASE_DEFAULT,
        Action NVARCHAR(510) COLLATE DATABASE_DEFAULT,
        Class NVARCHAR(100) COLLATE DATABASE_DEFAULT,
        ImageSrc NVARCHAR(200) COLLATE DATABASE_DEFAULT,
        DisplayRank INT,
        HasAccess BIT,
        UserRoleDetailsId NUMERIC(18,0),
        AllowRights BIT,
        AllowAdd BIT,
        AllowDelete BIT,
        AllowEdit BIT,
        AllowView BIT,
        MenuType CHAR(1) COLLATE DATABASE_DEFAULT,
        AllowPrint BIT,
        IsAppReport BIT
    );

    INSERT INTO #temp
    SELECT
        CASE WHEN ML.ParentId = 1 THEN 2 ELSE M.MenuLevel END,
        M.FormId,
        ISNULL(ML.MenuText, M.MenuText) COLLATE DATABASE_DEFAULT,
        M.MenuDescription COLLATE DATABASE_DEFAULT,
        M.NavigationUrl COLLATE DATABASE_DEFAULT,
        CAST(ISNULL(ML.ParentId, M.ParentId) AS INT) AS ParentId,
        M.DeActivated,
        M.Controller COLLATE DATABASE_DEFAULT,
        M.Action COLLATE DATABASE_DEFAULT,
        M.Class COLLATE DATABASE_DEFAULT,
        M.ImageSrc COLLATE DATABASE_DEFAULT,
        ISNULL(ML.DisplayRank, ISNULL(M.DisplayRank, 9999)) AS DisplayRank,
        (CASE WHEN ISNULL(URD.FormId, 0) > 0 THEN 1 ELSE 0 END) AS HasAccess,
        ISNULL(URD.UserRoleDetailsId, 0),
        ISNULL(URD.AllowRights, 0),
        ISNULL(URD.AllowAdd, 0),
        ISNULL(URD.AllowDelete, 0),
        ISNULL(URD.AllowEdit, 0),
        ISNULL(URD.AllowView, 0),
        'M' COLLATE DATABASE_DEFAULT AS MenuType,
        ISNULL(URD.AllowPrint, 0),
        M.IsAppMenu AS IsAppReport
    FROM dbo.MenuMaster M
    INNER JOIN dbo.UserRoleDetails URD
        ON URD.FormId = M.FormId
        AND URD.UserRoleId = @userRoleId
        AND URD.MenuType = 'M'
    LEFT JOIN dbo.MenuLayout ML
        ON ML.ClientId = 1 AND ML.FormId = M.FormId AND ML.MenuType = 'M'
    WHERE M.DeActivated = 0
      AND (@hasLayout = 0 OR M.FormId = 1 OR ISNULL(ML.IsVisible, 1) = 1)

    UNION
    SELECT
        2 AS MenuLevel,
        RPT.ReportSetupId AS FormId,
        ReportName COLLATE DATABASE_DEFAULT AS MenuText,
        ReportName COLLATE DATABASE_DEFAULT AS MenuDescription,
        '' COLLATE DATABASE_DEFAULT AS NavigationUrl,
        0 AS ParentId,
        0 AS DeActivated,
        'Report' COLLATE DATABASE_DEFAULT AS Controller,
        ReportName COLLATE DATABASE_DEFAULT AS Action,
        '' COLLATE DATABASE_DEFAULT AS Class,
        '' COLLATE DATABASE_DEFAULT AS ImageSrc,
        1 AS DisplayRank,
        ISNULL(URD.FormId, 0),
        ISNULL(URD.UserRoleDetailsId, 0),
        ISNULL(URD.AllowRights, 0),
        ISNULL(URD.AllowAdd, 0),
        ISNULL(URD.AllowDelete, 0),
        ISNULL(URD.AllowEdit, 0),
        ISNULL(URD.AllowView, 0),
        'R' COLLATE DATABASE_DEFAULT AS MenuType,
        ISNULL(URD.AllowPrint, 0),
        IsAppReport
    FROM dbo.tblReportSetup RPT
    INNER JOIN dbo.UserRoleDetails URD
        ON URD.FormId = RPT.ReportSetupId
        AND URD.MenuType = 'R'
        AND URD.UserRoleId = @userRoleId
    WHERE RPT.IsActive = 1
      AND (@isAppReport = 2 OR RPT.IsAppReport = CAST(@isAppReport AS BIT));

    SELECT @parentID = FormId FROM dbo.MenuMaster WHERE MenuText = 'Reports';
    UPDATE #temp SET ParentId = @parentID WHERE ParentId = 0 AND MenuType = 'R';

    IF NOT EXISTS (SELECT 1 FROM #temp WHERE MenuType = 'M' AND FormId = 12)
    BEGIN
        IF EXISTS (
            SELECT 1 FROM dbo.UserRoleDetails URD
            INNER JOIN dbo.UserRole UR ON UR.UserRoleId = URD.UserRoleId
            WHERE URD.UserRoleId = @userRoleId AND UR.UserRoleName LIKE 'Admin'
        )
        BEGIN
            INSERT INTO #temp
            SELECT
                M.MenuLevel, M.FormId, M.MenuText, M.MenuDescription, M.NavigationUrl,
                M.ParentId, M.DeActivated, M.Controller, M.Action, M.Class, M.ImageSrc,
                ISNULL(M.DisplayRank, 9999), 1, 0, 1, 1, 1, 1, 1, 'M', 1, M.IsAppMenu
            FROM dbo.MenuMaster M
            WHERE M.DeActivated = 0 AND M.FormId IN (4, 12);
        END
    END

    SELECT *, ROW_NUMBER() OVER (ORDER BY (SELECT 100)) row_num
    FROM #temp
    ORDER BY DisplayRank, MenuType, FormId;

    IF OBJECT_ID('tempdb.dbo.#temp', 'U') IS NOT NULL DROP TABLE #temp;
END
GO

-- --- dbo.spDefaultDashboard_Get.sql ---
CREATE OR ALTER PROCEDURE spDefaultDashboard_Get
(
	@pLoginUserId numeric (18,0) = 0   
)    
AS  
BEGIN  

	IF EXISTS (SELECT 1 FROM tblUsers UM
	INNER JOIN dbo.UserRole UR
	ON UM.RoleId = UR.UserRoleId
	AND UM.UserId = @pLoginUserId
	INNER JOIN MenuMaster MM
	ON UR.DefaultDashboardFormId = MM.FormId)
	BEGIN
	
		SELECT
			MM.FormId AS formId,
			MM.MenuText AS menuText 
		FROM tblUsers UM
		INNER JOIN dbo.UserRole UR
		ON UM.RoleId = UR.UserRoleId
		AND UM.UserId = @pLoginUserId
		INNER JOIN MenuMaster MM
		ON UR.DefaultDashboardFormId = MM.FormId

	END
	ELSE
	BEGIN

		IF EXISTS (SELECT 1 FROM tblUsers UM
		INNER JOIN dbo.UserRole UR
		ON UM.RoleId = UR.UserRoleId
		AND UM.UserId = @pLoginUserId
		INNER JOIN MenuMaster MM
		ON UR.DefaultDashboardFormId = MM.FormId)
		BEGIN

			SELECT TOP 1
				MM.FormId AS formId,
				MM.MenuText AS menuText 
			FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UM.RoleId = UR.UserRoleId
			AND UM.UserId = @pLoginUserId
			INNER JOIN MenuMaster MM
			ON UR.DefaultDashboardFormId = MM.FormId
			AND MM.MenuDescription LIKE '%Dashboard%'

		END
		ELSE
		BEGIN

			SELECT TOP 1
				0 AS formId,
				'Dashboard' AS menuText 			

		END

	END

END
GO

-- --- dbo.spUsers_ListAll.sql ---
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/****** Object:  StoredProcedure [dbo].[spUsers_ListAll]    Script Date: 07-09-2024 11:54:53 ******/

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spUsers_ListAll')
BEGIN
	DROP PROCEDURE [dbo].[spUsers_ListAll]
END
GO

CREATE OR ALTER PROCEDURE [dbo].[spUsers_ListAll]
	@pUserId INT,
	@pIsActive  SMALLINT = 1 
-- with encryption    
AS  
BEGIN  

	BEGIN TRY
	
		SET NOCOUNT ON

		DECLARE @iError INT
			, @dCurrDateTime datetime
			
		SELECT @iError = 0		
			, @dCurrDateTime = GETDATE()
		
		IF @pUserId > 0 
		BEGIN
			IF NOT EXISTS ( SELECT 1
							FROM tblUsers WITH (NOLOCK) 
							WHERE UserID = @pUserId
								)
			BEGIN
				RAISERROR('Invalid/Inactive User',16,1);
			END
		END
		
		Declare @iRoleId SMALLINT
		Select @iRoleId = RoleID From tblUsers Where UserID = @pUserId
		--Select @iRoleId
		
		--Select RoleId From tblUsers Where UserID = @pUserId
		
		IF @iRoleId = 1 OR @iRoleId = 2
		BEGIN
			SELECT UM.*
				, RM.UserRoleName AS RoleName
				, (UM.FirstName + ' ' + UM.LastName) As UserName
				, CASE WHEN UM.IsActive = 1 THEN 'Active' Else 'In Active' END DataStatus
				, CM.CountryName, SM.StateName, CTM.CityName, ZM.ZoneName
			FROM tblUsers UM WITH (NOLOCK)
				INNER JOIN dbo.UserRole RM WITH (NOLOCK) ON RM.UserRoleId = UM.RoleID
				INNER JOIN tblCountryMaster CM WITH (NOLOCK) ON CM.CountryID = UM.CountryID
				INNER JOIN tblStateMaster SM WITH (NOLOCK) ON SM.StateID = UM.StateID
				INNER JOIN tblCityMaster CTM WITH (NOLOCK) ON CTM.CityId = UM.CityId
				INNER JOIN tblZoneMaster ZM WITH (NOLOCK) ON ZM.ZoneId = UM.ZoneId
			WHERE (@pUserId = 0 OR UM.UserID = @pUserId)
				AND (@pIsActive = -1 OR UM.IsActive = @pIsActive)
				AND UM.IsDeleted = 0
				--AND UM.RoleID <> 1
				--LEFT JOIN tblOrganizationMaster OM WITH (NOLOCK) ON OM.OrganizationID = UM.OrganizationID		
		END
		ELSE
		BEGIN
			SELECT UM.*
				, RM.UserRoleName AS RoleName
				, (UM.FirstName + ' ' + UM.LastName) As UserName
				, CASE WHEN UM.IsActive = 1 THEN 'Active' Else 'In Active' END DataStatus
				, CM.CountryName, SM.StateName, CTM.CityName, ZM.ZoneName
			FROM tblUsers UM WITH (NOLOCK)
				INNER JOIN dbo.UserRole RM WITH (NOLOCK) ON RM.UserRoleId = UM.RoleID
				INNER JOIN tblCountryMaster CM WITH (NOLOCK) ON CM.CountryID = UM.CountryID
				INNER JOIN tblStateMaster SM WITH (NOLOCK) ON SM.StateID = UM.StateID
				INNER JOIN tblCityMaster CTM WITH (NOLOCK) ON CTM.CityId = UM.CityId
				INNER JOIN tblZoneMaster ZM WITH (NOLOCK) ON ZM.ZoneId = UM.ZoneId
			WHERE (@pUserId = 0 OR UM.UserID = @pUserId)
				AND (@pIsActive = -1 OR UM.IsActive = @pIsActive)
				AND UM.IsDeleted = 0
		END
		
	END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		--IF @@TRANCOUNT > 1
		--BEGIN			
			--ROLLBACK TRANSACTION
		--END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;	
	
END


GO

-- --- dbo.spUsers_VerifyByEmail.sql ---
/****** Object:  StoredProcedure [dbo].[spUsers_VerifyByEmail]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- Created By : Satya S. (004/Apr/2022)
-- Modified by :
-- Drop procedure spUsers_VerifyByEmail

/*
DECLARE @iErr int
EXEC @iErr = spUsers_VerifyByEmail 'bhaveshmodi78@gmail.com','1234'
select @iErr

DECLARE @iErr int
EXEC @iErr = spUsers_VerifyByEmail 'satishsiddhant@gmail.com','1234'
select @iErr

DECLARE @iErr int
EXEC @iErr = spUsers_VerifyByEmail 'neha@ghostkitchensindia.com','neha123'
select @iErr


select * from tblUsers
update tblUsers set designationid = 1

*/

CREATE OR ALTER PROCEDURE [dbo].[spUsers_VerifyByEmail]
	@pEmailId varchar(50),
	@pPassword varchar(20)
	
-- with encryption    
AS  
BEGIN  

	BEGIN TRY
	
		SET NOCOUNT ON

		DECLARE @iError INT
			, @dCurrDateTime datetime
			
		SELECT @iError = 0		
			, @dCurrDateTime = GETDATE()
		
		IF NOT EXISTS ( SELECT 1
						FROM tblUsers WITH (NOLOCK) 
						WHERE CompanyEmailId = @pEmailId
							--PersonalEmailId = @pEmailId
							AND Password = @pPassword
							AND IsActive = 1
							AND IsDeleted = 0 )
		BEGIN
			RAISERROR('Invalid/Inactive Login',16,1);
		END
		
		
		SELECT UM.UserID, (UM.FirstName + ' ' + UM.LastName) As UserName, UM.Password
			, UM.FirstName, UM.LastName
			, UM.RoleId, UM.PersonalEmailId, UM.PersonalMobileNo
			, UM.CompanyEmailId, UM.CompanyMobileNo
			, UM.IsActive
			, ISNULL(UM.EmployeeID,0) AS EmployeeID
			, UM.LastLoginDateTime, UM.LastLoginDateTime
			, UM.Photo as UserPhoto
			, UM.CreateDateTime
			, UR.UserRoleName AS RoleName 
			, DPM.DepartmentName, DZM.DesignationName
			, ASM.LocationUpdateInterval
		FROM tblUsers UM WITH (NOLOCK)
			INNER JOIN dbo.UserRole UR WITH (NOLOCK) ON UR.UserRoleId = UM.RoleId
			LEFT JOIN tblDepartmentMaster DPM WITH (NOLOCK) ON DPM.DepartmentID = UM.DepartmentID
			LEFT JOIN tblDesignationMaster DZM WITH (NOLOCK) ON DZM.DesignationID = UM.DesignationID
			LEFT JOIN AppSettings ASM WITH (NOLOCK) ON ASM.SettingId = UM.ApplicationId
		WHERE UM.CompanyEmailId=@pEmailId
			--UM.PersonalEmailId = @pEmailId
			AND UM.[Password] = @pPassword
			AND UM.IsActive = 1
		
		IF EXISTS ( SELECT 1 
						FROM tblUsers WITH (NOLOCK) 
						WHERE CompanyEmailId = @pEmailId
							--PersonalEmailId = @pEmailId
							AND [Password] = @pPassword
							AND IsActive = 1)
		BEGIN
			DECLARE @iUserId INT
			SELECT @iUserId = UserId from tblUsers 
			WHERE CompanyEmailId = @pEmailId
				
				--PersonalEmailId = @pEmailId
				AND [Password] = @pPassword
				AND IsActive = 1
				
			UPDATE tblUsers SET LastLoginDateTime = GETDATE() WHERE UserID = @iUserId
		END
		
		-- COMMIT TRANSACTION
	
	END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		--IF @@TRANCOUNT > 1
		--BEGIN			
			--ROLLBACK TRANSACTION
		--END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;	
	
END


GO

-- --- dbo.spUsers_VerifyUser.sql ---
/*********************************************************************
SP Name		: spUsers_VerifyUser
Created By	: Aryan
Create On	: 2025-01-03
Modified By : 
Modified On : 
Description : spUsers_VerifyUser
**********************************************************************/

CREATE OR ALTER PROCEDURE spUsers_VerifyUser
(
	@pEmailId varchar(50)	
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON

	IF NOT EXISTS ( SELECT 1
					FROM tblUsers WITH (NOLOCK) 
					WHERE ( CompanyEmailId = @pEmailId	OR CompanyMobileNo = @pEmailId )
						AND IsActive = 1
						AND IsDeleted = 0 
					)
	BEGIN

		RAISERROR('Invalid/Inactive Login',16,1);

	END
		
	SELECT UM.UserID
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, UM.Password
		, UM.FirstName
		, UM.LastName
		, UM.RoleId		
		, UM.CompanyEmailId
		, UM.CompanyMobileNo
		, UM.IsActive		
		, UM.LastLoginDateTime	
		, UR.UserRoleName AS RoleName 		
	FROM tblUsers UM WITH (NOLOCK)
	INNER JOIN dbo.UserRole UR WITH (NOLOCK) 
	ON UR.UserRoleId = UM.RoleId
	AND ( UM.CompanyEmailId=@pEmailId OR UM.CompanyMobileNo=@pEmailId)		
	AND UM.IsActive = 1	
		
END
GO

-- --- dbo.SpDashboardDetailsGet.sql ---
CREATE OR ALTER PROCEDURE [dbo].[SpDashboardDetailsGet]
(
 @pUserId numeric (18,0)
,@pFromDate date='1990-01-01'
,@pToDate Date='1990-01-01'
,@pReportGroupBy varchar (100)
,@pParameterString varchar (Max)
,@pFilter varchar (100)
,@pFilterParameterString varchar (100)
,@TitleName varchar (100)
)
As
Begin


	Declare @UserRoleName varchar (100)
	Select @UserRoleName=UR.UserRoleName From tblUsers U
	Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
	Where U.UserId=@pUserId

	Create Table #TempTeamUser
	(
	 UserId int
	,ReportingToId int
	,DesignationName varchar (50)
	,Level int
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID


	End
	

Declare @Type int=2
Declare @TotalUsersCount numeric (18,0)
Select @TotalUsersCount=Count(UserId) From tblUsers Where IsActive=1

--Declare  @TitleName varchar (100)='Total Users'

IF @TitleName='Total Users'
Begin

	Select 
		  ROW_NUMBER() OVER (Order By (Select 1)) As [Sr. No.] 
		, (UM.FirstName + ' ' + UM.LastName) As [User Name]
		 ,UM.UserId
		, UCG.UserCategoryGradeName as [User Grade]
		, UM.CompanyMobileNo as [Mobile No]
		, Convert(varchar(5),Min(UA.PunchInDateTime),108) as [In Time]
		, Convert(varchar(5),Max(UA.PunchOutDateTime),108) as [Out Time]
		, ISNULL(UA.AttendanceStatus,'A') As [Status]
		, (Select Count(1) From tblVisit V Where V.CreateBy=UM.UserId and Convert(Date,V.CreateDateTime)=Convert(Date,GetDate())) as [Visit Count]
		, Max(UM.LastLoginDateTime) as [Last Login DateTime]
		,1 AS allowprint
		,'TripReport.rpt' AS reportname
		,6.0 AS RedirectFormId
		,1 AS DocumentId
		,1 AS MapRoute
		--,Format(Cast(UM.CreateDateTime As Date), 'dd/MM/yyyy') As Date		
	From tblUsers UM WITH (NOLOCK)
	LEFT JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId AND Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
	LEFT JOIN tblUserCategoryGrades UCG on UM.UserCategoryGradeId=UCG.UserCategoryGradeId
	Where (Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date) or UA.AttendanceId Is null) and UM.IsActive=1  
	and UM.UserId in (Select UserId From #TempTeamUser)
	Group by 
 	  UCG.UserCategoryGradeName
	, (UM.FirstName + ' ' + UM.LastName)
    , UM.CompanyMobileNo
	, ISNULL(UA.AttendanceStatus,'A')
	, UM.LastName
	, UM.UserId
	  Order by 
	 (UM.FirstName + ' ' + UM.LastName) 
	, UM.CompanyMobileNo
	, UM.UserId

End
Else IF @TitleName='Present Users'
Begin
	
	Select 
		 ROW_NUMBER() OVER (Order By (Select 1)) As [Sr. No.] 
		, (UM.FirstName + ' ' + UM.LastName) As [User Name]
		, UCG.UserCategoryGradeName as [User Grade]
		, UM.CompanyMobileNo as [Mobile No]
		, Convert(varchar(5),Min(UA.PunchInDateTime),108) as [In Time]
		, Convert(varchar(5),Max(UA.PunchOutDateTime),108) as [Out Time]
		, ISNULL(UA.AttendanceStatus,'A') As [Status]
		, (Select Count(1) From tblVisit V Where V.CreateBy=UM.UserId and Convert(Date,V.CreateDateTime)=Convert(Date,GetDate())) as [Visit Count]
	From tblUsers UM WITH (NOLOCK)
	INNER JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId and Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
	LEFT JOIN tblUserCategoryGrades UCG on UM.UserCategoryGradeId=UCG.UserCategoryGradeId
	Where UA.AttendanceId>0 and Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date) and UM.IsActive=1 and UM.UserId in (Select UserId From #TempTeamUser)
	Group by
	  UCG.UserCategoryGradeName
	, (UM.FirstName + ' ' + UM.LastName) 
	, UM.CompanyMobileNo
	, ISNULL(UA.AttendanceStatus,'A') 
	, UM.UserId
End
Else IF @TitleName='Absent Users'
Begin
	
	Select  
	      ROW_NUMBER() OVER (Order By (Select 1)) As [Sr. No.] 
		, (UM.FirstName + ' ' + UM.LastName) As [User Name]
		, UCG.UserCategoryGradeName as [User Grade]
		, UM.CompanyMobileNo as [Mobile No]
		, (Case When Isnull(LA.LeaveApplicationId,0)>0 Then 'L' Else 'A' end) As [Status]
	From tblUsers UM WITH (NOLOCK)
	Left Join tblLeaveApplication LA WITH (NOLOCK) ON LA.UserId = UM.UserId and UM.IsActive=1 and LA.LeaveApprovalStatus=1 and LA.LeaveFromDate<= CAST(GetDate() As Date) and LA.LeaveToDate>= CAST(GetDate() As Date)
	LEFT JOIN tblUserCategoryGrades UCG on UM.UserCategoryGradeId=UCG.UserCategoryGradeId
	LEFT JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId AND Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
	Where UA.PunchInDateTime is null and UM.IsActive=1 and UM.UserId in (Select UserId From #TempTeamUser)
	Order by
	  (UM.FirstName + ' ' + UM.LastName) 
	, UM.CompanyMobileNo
	, ISNULL(UA.AttendanceStatus,'A') 
	, UM.UserId
 

End
Else IF @TitleName='Todays Visit'
Begin
	
	Select 
		  ROW_NUMBER() OVER (Order By ZM.ZoneName,(UM.FirstName + ' ' + UM.LastName) ,V.VisitId) As SerialNo 
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, Isnull(AM1.AccountName,TM.FromPlace)+', '+Isnull(AM1.Address,'')+', '+Isnull(City1.CityName,'') as FromPlace
		, Isnull(AM.AccountName,TM.ToPlace)+', '+Isnull(AM.Address,'')+', '+Isnull(City.CityName,'') as ToPlace
		, V.Location as ToGoogleLocation
		--, Isnull(AM.AccountName,TM.EndTripLocation)+', '+Isnull(AM.Address,'')+', '+Isnull(City.CityName,'')+Char(10)+' | Goolge Location : '+V.Location as EndTripLocation
		--, SUBSTRING(TM.FromPlace, 0, charindex(',', FromPlace, 0)) As FromPlace
		--, SUBSTRING(TM.ToPlace, 0, charindex(',', ToPlace, 0)) As ToPlace
		, Isnull(V.MAPKM,TM.TotalTripKm) as TotalKM
		, V.CreateDateTime as VisitDateTime
		, V.StartTime
		, V.EndTime
		--, TM.ActualKm
		--, ZM.ZoneName
	From tblVisit V WITH (NOLOCK)
	INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = V.CreateBy  AND Cast(V.CreateDateTime As Date)=CAST(GetDate() As Date) 
	INNER JOIN tblTripMaster TM on V.TripId=Tm.TripId AND Cast(TM.CreateDateTime As Date)=CAST(GetDate() As Date) 
	INNER JOIN tblAccountMaster AM on V.AccountMasterId=AM.AccountMasterId
	INNER JOIN tblCityMaster City on AM.CityId=City.CityID
	LEFT JOIN tblVisit V1 with (Nolock) on V.PreviousVisitId=V1.VisitId
	LEFT JOIN tblAccountMaster AM1 on V1.AccountMasterId=AM1.AccountMasterId
	LEFT JOIN tblCityMaster City1 on AM1.CityId=City1.CityID
	LEFT JOIN tblZoneMaster ZM on UM.ZoneId=ZM.ZoneID
	Where Convert(date,V.CreateDateTime)=Convert(Date,Getdate()) and V.CreateBy in (Select UserId From #TempTeamUser)
	Order by 
	  ZM.ZoneName
	,(UM.FirstName + ' ' + UM.LastName) 
	,V.VisitId
 


End
			

End
GO

-- --- dbo.SpDashboardSummaryGet.sql ---
CREATE OR ALTER PROCEDURE [dbo].[SpDashboardSummaryGet]
(
 @pUserId numeric (18,0)
,@pFilterParameterString varchar (max)
,@TitleName varchar (100)
)
As
Begin


	Declare @UserRoleName varchar (100)
	Select @UserRoleName=UR.UserRoleName From tblUsers U
	Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
	Where U.UserId=@pUserId

	Create Table #TempTeamUser
	(
	 UserId int
	,ReportingToId int
	,DesignationName varchar (50)
	,Level int
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID


	End
	

Declare @Type int=1
Declare @TotalUsersCount numeric (18,0)
Select @TotalUsersCount=Count(UserId) From tblUsers Where IsActive=1

IF @TitleName='Total Users'
Begin

		Select 
			'Total Users' AS Label1, 
			 Count(UserId) As Value1,
			 Convert(numeric(18,2),Count(UserId)/@TotalUsersCount*100) as Result
		From tblUsers Where IsActive=1 and UserId  in (Select UserId From #TempTeamUser)

End
Else IF @TitleName='Present Users'
Begin
	
			
		Select 
			'Present Users' AS Label1, 
			Count(UM.UserId) As Value1,
			Convert(numeric(18,2),Count(UM.UserId)/@TotalUsersCount*100) as Result
		From tblUsers UM WITH (NOLOCK)
		LEFT JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId
			AND Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
		WHERE UA.AttendanceStatus = 'P' and UM.IsActive=1 and UM.UserId  in (Select UserId From #TempTeamUser)


End
Else IF @TitleName='Absent Users'
Begin
	

		Select 
			'Absent Users' AS Label1, 
			Count(UM.UserId) As Value1,
			Convert(numeric(18,2),Count(UM.UserId)/@TotalUsersCount*100) as Result
		From tblUsers UM WITH (NOLOCK)
		LEFT JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId
			AND Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
		WHERE UA.AttendanceStatus IS NULL and UM.IsActive=1 and UM.UserId  in (Select UserId From #TempTeamUser)



End
Else IF @TitleName='Todays Visit'
Begin
	

		Select 
			'Todays Visit' AS Label1, 
			Count(UM.UserId) As Value1,
			Convert(numeric(18,2),Count(UM.UserId)/@TotalUsersCount*100) as Result
		From tblVisit V WITH (NOLOCK)
		INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = V.CreateBy AND Cast(V.CreateDateTime As Date)=CAST(GetDate() As Date) 
		WHERE UM.IsActive=1 and Convert(date,V.CreateDateTime)=Convert(Date,Getdate()) and V.CreateBy in (Select UserId From #TempTeamUser)



End
			

End
GO

-- --- dbo.SpDealerDashboardDetailsGet.sql ---
CREATE OR ALTER PROCEDURE [dbo].[SpDealerDashboardDetailsGet]
(
 @pUserId numeric (18,0)
,@pFromDate date='1990-01-01'
,@pToDate Date='1990-01-01'
,@pReportGroupBy varchar (100)
,@pParameterString varchar (Max)
,@pFilter varchar (100)
,@pFilterParameterString varchar (100)
,@TitleName varchar (100)
)
As
Begin

	Declare @UserRoleName varchar (100)
	Select @UserRoleName=UR.UserRoleName From tblUsers U
	Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
	Where U.UserId=@pUserId

	Create Table #TempTeamUser
	(
	 UserId int
	,ReportingToId int
	,DesignationName varchar (50)
	,Level int
	,ERPEmployeeId numeric (18,0)
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID


	End
		
		Update TU Set TU.ERPEmployeeId=U.ERPEmployeeId
		From #TempTeamUser TU
		Inner Join tblUsers U on TU.UserId=U.UserId

	Declare @UserRestrictionFlag bit 
	Declare @YearId int
	Select @YearId=Max(YearId) From Munim001..CompanyGroupChild where OpeningDate<=Convert(date,GetDate()) and ClosingDate>=Convert(date,GetDate())

	Declare @SQLQuery varchar (max)

	Create Table #TempMasterList
	(
	MasterId numeric (18,0)
	)
	Insert Into #TempMasterList
	Select CompanyMasterId From tblUserFormWiseDefaultSettings where UserId=@pUserId

	Print (@SQLQuery)
	Exec  (@SQLQuery)

	Declare @IsRestrictionApply int
	Select @IsRestrictionApply=Isnull(Max(1),0) From #TempMasterList

Declare @Type int=1
Declare @TotalUsersCount numeric (18,0)
Select @TotalUsersCount=Count(UserId) From tblUsers Where IsActive=1


Declare @ToDay_Count  numeric (18,0)
Declare @ToDay_Amount numeric (18,0)
Declare @ToMonth_Count  numeric (18,0)
Declare @ToMonth_Amount numeric (18,0)
Declare @Total_Count  numeric (18,0)
Declare @Total_Amount numeric (18,0)
Declare @Total_PendingOrderAmount numeric (18,0)		
Declare @TotalOutstanding numeric (18,0)
Declare @OverdueMorethan90Days numeric (18,0)
Declare @OverdueAmount numeric (18,0)
Declare @DueInNext7Days numeric (18,0)
Declare @CreditDays int


IF @TitleName='Outstanding'
Begin

	select @CreditDays=Days from Munim001..AccountMasterPaymentTerm where AccountMasterId in (Select ERPEmployeeId From #TempTeamUser) and TransactionStage=5

	Select 
		  ROW_NUMBER() OVER (Order By (Select 1)) As [Sr. No.] 
		--, SI.BranchName
		--, SI.CategoryName
		, S.ShortMenuCaption+'/'+BRM.BranchShortName+'/'+CTM.CategoryShortName+'/'+Convert(varchar(20),SI.DocumentNo) as [Document No]
		, Convert(varchar(10),SI.DocumentDate,103) as [Document Date]
		, Convert(numeric(18,2),Round(SI.NetAmount*SI.BranchCurrencyRate,2)) as [Bill Amount]
		, Isnull(SI.UnAdjustedAmount*-1,0)+Isnull(SI.AdvanceAmount*-1,0) as [OS Amount]
		, (Case When DATEDIFF(Day,SI.DocumentDate,Getdate())<Isnull(@CreditDays,0) then (SI.UnAdjustedAmount+SI.AdvanceAmount)*-1 else 0 end) as [Not Due Amount]
		, (Case When DATEDIFF(Day,SI.DocumentDate,Getdate())>=Isnull(@CreditDays,0) then (SI.UnAdjustedAmount+SI.AdvanceAmount)*-1 else 0 end) as [Overdue Amount]
		, (Case When DATEDIFF(Day,SI.DocumentDate,Getdate())>=Isnull(@CreditDays,0) then DATEDIFF(Day,SI.DocumentDate,Getdate()) else 0 end) as [OD Days]
		, (Case When DateAdd(Day,Isnull(@CreditDays,0),SI.DocumentDate)>=Getdate() and DateAdd(Day,Isnull(@CreditDays,0),SI.DocumentDate)<=DateAdd(Day,7,GetDate()) then (SI.UnAdjustedAmount+SI.AdvanceAmount)*-1 else 0 end) as [Due In Next 7 Days]
	From MunimDropDownMaster..OutstandingReportData SI WITH (NOLOCK)
	Inner Join Munim001..AccountMasterUDF AMU on SI.AccountMasterId=AMU.AccountMasterId and SI.CreditOrDebit='D'
	Inner Join Munim001..AccountMaster AM on AMU.AccountMasterId=AM.AccountMasterId
	Inner Join Munim001..GodownMaster BRM on SI.BranchGodownMasterId=BRM.GodownMasterId
	Left Join Munim001..CategoryMaster CTM on SI.CategoryMasterId=CTM.CategoryMasterId
	Left Join Munim001..RptShortMenucaption S on CTM.ApplicableFormId=S.FormId
	Left Join Munim001..CityMaster City on AM.CityMasterId=City.CityMasterId
	Where
	(abs(SI.UnAdjustedAmount)+abs(SI.AdvanceAmount))<>0 and SI.CreditOrDebit='D' and
	(SI.CompanyMasterId in (Select MasterId From #TempMasterList) or Isnull(@IsRestrictionApply,0)=0) and
	SI.AccountMasterId in (Select ERPEmployeeId From #TempTeamUser) 

End
Else IF @TitleName='Order'
Begin
	
		If @pReportGroupBy=''
		Begin

		Set @SQLQuery='
		Select 
			 ROW_Number () Over (Order by Year(SO.DocumentDate) desc,Month(SO.DocumentDate) desc) as SrNo
			,datename(month, Max(SO.DocumentDate))+''-''+Convert(varchar(20), Year(SO.DocumentDate)) as Month
			,sum(SO.GrossAmount) as [Total Amount]
			,''Document Wise'' as ReportGroupBy
			,''Year(SO.DocumentDate)=''+Convert(varchar(20),Year(SO.DocumentDate))+'' and Month(SO.DocumentDate)=''+Convert(varchar(20),Month(SO.DocumentDate)) as ParameterString
			,1 as DrillDownFlag
		From Munim001..SalesOrder SO 
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 Year(SO.DocumentDate)
			,Month(SO.DocumentDate)'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Document Wise'
		Begin

		Set @SQLQuery='
		Select 
		     Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,sum(SO.GrossAmount) as [Total Amount]
			,''SO.SalesOrderId=''+Convert(varchar(20),SO.SalesOrderId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
			,1 as AllowPrint
			,''SOTranPrint.rpt'' AS ReportName
		From Munim001..SalesOrder SO 
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+'
		Group by 
			 BRM.GodownName
			,CTM.CategoryName
			,SO.DocumentDate
			,SO.DocumentNo
			,SO.SalesOrderId
			,BRM.BranchShortName
			'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.PendingQuantity as [Pend. Quantity]
			,SOD.Rate
			,SOD.DiscountRate as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.ItemAmount
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From Munim001..SalesOrder SO 
		Inner Join Munim001..SalesOrderDetails SOD on SO.SalesOrderId=SOD.SalesOrderId
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ItemMasterId=IM.ItemMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
Else IF @TitleName='Invoice'
Begin
	
		If @pReportGroupBy=''
		Begin

		Set @SQLQuery='
		Select 
			 ROW_Number () Over (Order by Year(SO.DocumentDate) desc,Month(SO.DocumentDate) desc) as SrNo
			,datename(month, Max(SO.DocumentDate))+''-''+Convert(varchar(20), Year(SO.DocumentDate)) as Month
			,sum(SO.GrossAmount) as [Total Amount]
			,''Document Wise'' as ReportGroupBy
			,''Year(SO.DocumentDate)=''+Convert(varchar(20),Year(SO.DocumentDate))+'' and Month(SO.DocumentDate)=''+Convert(varchar(20),Month(SO.DocumentDate)) as ParameterString
			,1 as DrillDownFlag
		From Munim001..SalesInvoice SO 
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 Year(SO.DocumentDate)
			,Month(SO.DocumentDate)'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Document Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,sum(SO.GrossAmount) as [Total Amount]
			,''SO.SalesInvoiceId=''+Convert(varchar(20),SO.SalesInvoiceId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
		From Munim001..SalesInvoice SO 
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+'
		Group by 
			 BRM.GodownName
			,CTM.CategoryName
			,SO.DocumentDate
			,SO.DocumentNo
			,SO.SalesInvoiceId			
			,BRM.BranchShortName
			'
		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.Rate
			,SOD.DiscountRate as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.ItemAmount
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From Munim001..SalesInvoice SO 
		Inner Join Munim001..SalesInvoiceDetails SOD on SO.SalesInvoiceId=SOD.SalesInvoiceId
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ItemMasterId=IM.ItemMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
Else IF @TitleName='Receipt'
Begin
	
		If @pReportGroupBy=''
		Begin

		Set @SQLQuery='
		Select 
			 ROW_Number () Over (Order by Year(SO.DocumentDate) desc,Month(SO.DocumentDate) desc) as SrNo
			,datename(month, Max(SO.DocumentDate))+''-''+Convert(varchar(20), Year(SO.DocumentDate)) as Month
			,sum(BRD.Amount) as [Total Amount]
			,''Document Wise'' as ReportGroupBy
			,''Year(SO.DocumentDate)=''+Convert(varchar(20),Year(SO.DocumentDate))+'' and Month(SO.DocumentDate)=''+Convert(varchar(20),Month(SO.DocumentDate)) as ParameterString
			,1 as DrillDownFlag
		From Munim001..BankReceipt SO
		Inner Join Munim001..BankReceiptDetails BRD on SO.BankReceiptId=BRD.BankReceiptId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and BRD.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 Year(SO.DocumentDate)
			,Month(SO.DocumentDate)'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Document Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,BRD.ChequeNo 
			,Convert(varchar(10),BRD.Chequedate ,103) as [cheque Date]
			,sum(BRD.Amount) as [Total Amount]
			,''SO.BankReceiptId=''+Convert(varchar(20),SO.BankReceiptId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From Munim001..BankReceipt SO
		Inner Join Munim001..BankReceiptDetails BRD on SO.BankReceiptId=BRD.BankReceiptId
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and BRD.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+'
		Group by 
			 BRM.GodownName
			,CTM.CategoryName
			,SO.DocumentDate
			,SO.DocumentNo
			,SO.BankReceiptId
			,BRD.ChequeDate
			,BRD.ChequeNo
			,BRM.BranchShortName
			'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
	

End
Else IF @TitleName='Pending Self Approval'
Begin
	
		If (@pReportGroupBy='Document Wise' or @pReportGroupBy='')
		Begin

		Set @SQLQuery='
		Select 
			 CTM.CategoryName as [Category Name]
			,Convert(varchar(10),SO.OrderDate,103) as [Document Date]
			,SO.DocumentNo as [Document No]
			,sum(SOD.Amount) as [Total Amount]
			,''SO.OrderId=''+Convert(varchar(20),SO.OrderId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
		From tblOrder SO 
		Inner Join tblOrderDetails SOd on SO.OrderId=SOD.OrderId and SO.IsActive=1 and SO.AuthorisedBy1UserId='+Convert(varchar(20),@pUserId)+' and Isnull(SO.AuthorisedBy1Status,0)=0
		Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
		Inner Join tblBranchMaster BRM on SO.BranchMasterId=BRM.BranchMasterId
		Inner join tblCategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 BRM.BranchName
			,CTM.CategoryName
			,SO.OrderDate
			,SO.DocumentNo
			,SO.OrderId'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.OrderDate,103) as [Document Date]
			,SO.DocumentNo as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.PendingQuantity as [Pend. Quantity]
			,SOD.Rate
			,SOD.Discount+AdditionalDiscount as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.Amount
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From tblOrder SO 
		Inner Join tblOrderDetails SOd on SO.OrderId=SOD.OrderId and SO.IsActive=1 and SO.AuthorisedBy1UserId='+Convert(varchar(20),@pUserId)+' and Isnull(SO.AuthorisedBy1Status,0)=0
		Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
		Inner Join tblBranchMaster BRM on SO.BranchMasterId=BRM.BranchMasterId
		Inner join tblCategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ProductId=IM.ItemMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
Else IF @TitleName='Pending Confirmation'
Begin
	
		If (@pReportGroupBy='Document Wise' or @pReportGroupBy='')
		Begin

		Set @SQLQuery='
		Select 
			 CTM.CategoryName as [Category Name]
			,Convert(varchar(10),SO.OrderDate,103) as [Document Date]
			,SO.DocumentNo as [Document No]
			,sum(SOD.Amount) as [Total Amount]
			,''SO.OrderId=''+Convert(varchar(20),SO.OrderId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
		From tblOrder SO 
		Inner Join tblOrderDetails SOd on SO.OrderId=SOD.OrderId and SO.IsActive=1 and SO.AuthorisedBy1UserId='+Convert(varchar(20),@pUserId)+' and Isnull(SO.AuthorisedBy1Status,0)=1
		Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
		Inner Join tblBranchMaster BRM on SO.BranchMasterId=BRM.BranchMasterId
		Inner join tblCategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Left Join Munim001..SalesOrder MSO on ''FFMSApp_Id=''+Convert(varchar(20),SO.OrderId)=MSO.EntryComputer
		Where 
		MSO.SalesOrderId Is null and
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 BRM.BranchName
			,CTM.CategoryName
			,SO.OrderDate
			,SO.DocumentNo
			,SO.OrderId'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.OrderDate,103) as [Document Date]
			,SO.DocumentNo as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.PendingQuantity as [Pend. Quantity]
			,SOD.Rate
			,SOD.Discount+AdditionalDiscount as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.Amount
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From tblOrder SO 
		Inner Join tblOrderDetails SOd on SO.OrderId=SOD.OrderId and SO.IsActive=1 and SO.AuthorisedBy1UserId='+Convert(varchar(20),@pUserId)+' and Isnull(SO.AuthorisedBy1Status,0)=1
		Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
		Inner Join tblBranchMaster BRM on SO.BranchMasterId=BRM.BranchMasterId
		Inner join tblCategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ProductId=IM.ItemMasterId
		Left Join Munim001..SalesOrder MSO on ''FFMSApp_Id=''+Convert(varchar(20),SO.OrderId)=MSO.EntryComputer
		Where 
		MSO.SalesOrderId Is null and
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
Else IF @TitleName='Pending Order'
Begin
	
		If @pReportGroupBy=''
		Begin

		Set @SQLQuery='
		Select 
			 ROW_Number () Over (Order by Year(SO.DocumentDate) desc,Month(SO.DocumentDate) desc) as SrNo
			,datename(month, Max(SO.DocumentDate))+''-''+Convert(varchar(20), Year(SO.DocumentDate)) as Month
			,Convert(numeric(18,2),Round(sum((SOD.Quantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Total Amount]
			,Convert(numeric(18,2),Round(sum((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Pending Amount]
			,''Document Wise'' as ReportGroupBy
			,''Year(SO.DocumentDate)=''+Convert(varchar(20),Year(SO.DocumentDate))+'' and Month(SO.DocumentDate)=''+Convert(varchar(20),Month(SO.DocumentDate)) as ParameterString
			,1 as DrillDownFlag
		From Munim001..SalesOrder SO 
		Inner Join Munim001..SalesOrderDetails SOD on SO.SalesOrderId=SOD.SalesOrderId and SOD.PendingQuantity>0 and SO.AuthorizationRequired in (0,3)
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 Year(SO.DocumentDate)
			,Month(SO.DocumentDate)'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Document Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,Convert(numeric(18,2),Round(sum((SOD.Quantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Total Amount]
			,Convert(numeric(18,2),Round(sum((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Pending Amount]
			,''SO.SalesOrderId=''+Convert(varchar(20),SO.SalesOrderId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
		From Munim001..SalesOrder SO 
		Inner Join Munim001..SalesOrderDetails SOD on SO.SalesOrderId=SOD.SalesOrderId and SOD.PendingQuantity>0 and SO.AuthorizationRequired in (0,3)
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId 
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+'
		Group by 
			 BRM.GodownName
			,CTM.CategoryName
			,SO.DocumentDate
			,SO.DocumentNo
			,SO.SalesOrderId
			,BRM.BranchShortName
			'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.PendingQuantity as [Pend. Quantity]
			,SOD.Rate
			,SOD.DiscountRate as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.ItemAmount as [Item Amount]
			,Convert(numeric(18,2),SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity)) as [Pend. Amount]
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From Munim001..SalesOrder SO 
		Inner Join Munim001..SalesOrderDetails SOD on SO.SalesOrderId=SOD.SalesOrderId and SOD.PendingQuantity>0 and SO.AuthorizationRequired in (0,3)
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ItemMasterId=IM.ItemMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
Else IF @TitleName='Pending Delivery Order'
Begin
	
		If @pReportGroupBy=''
		Begin

		Set @SQLQuery='
		Select 
			 ROW_Number () Over (Order by Year(SO.DocumentDate) desc,Month(SO.DocumentDate) desc) as SrNo
			,datename(month, Max(SO.DocumentDate))+''-''+Convert(varchar(20), Year(SO.DocumentDate)) as Month
			,Convert(numeric(18,2),Round(sum((SOD.Quantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Total Amount]
			,Convert(numeric(18,2),Round(sum((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Pending Amount]
			,''Document Wise'' as ReportGroupBy
			,''Year(SO.DocumentDate)=''+Convert(varchar(20),Year(SO.DocumentDate))+'' and Month(SO.DocumentDate)=''+Convert(varchar(20),Month(SO.DocumentDate)) as ParameterString
			,1 as DrillDownFlag
		From Munim001..SalesAdvice SO 
		Inner Join Munim001..SalesAdviceDetails SOD on SO.SalesAdviceId=SOD.SalesAdviceId and SOD.PendingQuantity>0 
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		Group by 
			 Year(SO.DocumentDate)
			,Month(SO.DocumentDate)'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Document Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,Convert(numeric(18,2),Round(sum((SOD.Quantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Total Amount]
			,Convert(numeric(18,2),Round(sum((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0)) as [Pending Amount]
			,''SO.SalesAdviceId=''+Convert(varchar(20),SO.SalesAdviceId) as ParameterString
			,''Item Wise'' as ReportGroupBy
			,1 as DrillDownFlag
		From Munim001..SalesAdvice SO 
		Inner Join Munim001..SalesAdviceDetails SOD on SO.SalesAdviceId=SOD.SalesAdviceId and SOD.PendingQuantity>0 
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId 
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+'
		Group by 
			 BRM.GodownName
			,CTM.CategoryName
			,SO.DocumentDate
			,SO.DocumentNo
			,SO.SalesAdviceId
			,BRM.BranchShortName
			'

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End
		Else If @pReportGroupBy='Item Wise'
		Begin

		Set @SQLQuery='
		Select 
			 Convert(varchar(10),SO.DocumentDate,103) as [Document Date]
			,BRM.BranchShortName+''/''+CTM.CategoryName+''/''+Convert(varchar(20),SO.DocumentNo) as [Document No]
			,IM.ItemCode
			,IM.ItemName
			,SOD.Quantity
			,SOD.PendingQuantity as [Pend. Quantity]
			,SOD.Rate
			,SOD.DiscountRate as [Disc. %]
			,SOD.DiscountAmount as [Disc. Amt.]
			,SOD.ItemAmount as [Item Amount]
			,Convert(numeric(18,2),SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity)) as [Pend. Amount]
			,''Batch Wise'' as ReportGroupBy
			,0 as DrillDownFlag
		From Munim001..SalesAdvice SO 
		Inner Join Munim001..SalesAdviceDetails SOD on SO.SalesAdviceId=SOD.SalesAdviceId and SOD.PendingQuantity>0
		Inner Join Munim001..GodownMaster BRM on SO.BranchGodownMasterId=BRM.GodownMasterId
		Inner join Munim001..CategoryMaster CTM on SO.CategoryMasterId=CTM.CategoryMasterId
		Inner Join Munim001..ItemMaster IM on SOD.ItemMasterId=IM.ItemMasterId
		Where 
		(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(10),@IsRestrictionApply)+'=0) and
		SO.YearId='+Convert(varchar(20),@YearId)+' and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
		'+(Case When @pParameterString<>'' then 'and '+@pParameterString Else '' end)+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		End

End
		

End
GO

-- --- dbo.SpDealerDashboardSummaryGet.sql ---
CREATE OR ALTER PROCEDURE [dbo].[SpDealerDashboardSummaryGet]
(
 @pUserId numeric (18,0)
,@pFilterParameterString varchar (max)
,@TitleName varchar (100)
)
As
Begin


	Declare @UserRoleName varchar (100)
	Select @UserRoleName=UR.UserRoleName From tblUsers U
	Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
	Where U.UserId=@pUserId

	Create Table #TempTeamUser
	(
	 UserId int
	,ReportingToId int
	,DesignationName varchar (50)
	,Level int
	,ERPEmployeeId numeric (18,0)
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID


	End
		
		Update TU Set TU.ERPEmployeeId=U.ERPEmployeeId
		From #TempTeamUser TU
		Inner Join tblUsers U on TU.UserId=U.UserId

	Declare @UserRestrictionFlag bit 
	Declare @YearId int
	Select @YearId=Max(YearId) From Munim001..CompanyGroupChild where OpeningDate<=Convert(date,GetDate()) and ClosingDate>=Convert(date,GetDate())

	Declare @SQLQuery varchar (max)

	Create Table #TempMasterList
	(
	MasterId numeric (18,0)
	)
	Insert Into #TempMasterList
	Select CompanyMasterId From tblUserFormWiseDefaultSettings where UserId=@pUserId

	Print (@SQLQuery)
	Exec  (@SQLQuery)

	Declare @IsRestrictionApply int
	Select @IsRestrictionApply=Isnull(Max(1),0) From #TempMasterList

Declare @Type int=1
Declare @TotalUsersCount numeric (18,0)
Select @TotalUsersCount=Count(UserId) From tblUsers Where IsActive=1


Declare @ToDay_Count  numeric (18,0)
Declare @ToDay_Amount numeric (18,0)
Declare @ToMonth_Count  numeric (18,0)
Declare @ToMonth_Amount numeric (18,0)
Declare @Total_Count  numeric (18,0)
Declare @Total_Amount numeric (18,0)
Declare @Total_PendingOrderAmount numeric (18,0)		
Declare @TotalOutstanding numeric (18,0)
Declare @OverdueMorethan90Days numeric (18,0)
Declare @OverdueAmount numeric (18,0)
Declare @DueInNext7Days numeric (18,0)
Declare @CreditDays int

IF @TitleName='Outstanding'
Begin

select @CreditDays=Days from Munim001..AccountMasterPaymentTerm where AccountMasterId in (Select ERPEmployeeId From #TempTeamUser) and TransactionStage=5

Select 
	 @TotalOutstanding=Sum(Isnull(UnAdjustedAmount,0)+Isnull(AdvanceAmount,0))
	,@OverdueMorethan90Days=sum(Case When DATEDIFF(Day,ORD.DocumentDate,Getdate())>=Isnull(@CreditDays,0) then UnAdjustedAmount+AdvanceAmount else 0 end)
	,@OverdueAmount=Sum(Case When DATEDIFF(Day,ORD.DocumentDate,Getdate())<Isnull(@CreditDays,0) then UnAdjustedAmount+AdvanceAmount else 0 end)
	,@DueInNext7Days=Sum(Case When DateAdd(Day,Isnull(@CreditDays,0),ORD.DocumentDate)>=Getdate() and DateAdd(Day,Isnull(@CreditDays,0),ORD.DocumentDate)<=DateAdd(Day,7,GetDate()) then UnAdjustedAmount+AdvanceAmount else 0 end)
From MunimDropDownMaster..OutstandingReportData ORD
Where
(abs(UnAdjustedAmount)+abs(AdvanceAmount))<>0 and ORD.CreditOrDebit='D' and
(ORD.CompanyMasterId in (Select MasterId From #TempMasterList) or Isnull(@IsRestrictionApply,0)=0) and
ORD.AccountMasterId in (Select ERPEmployeeId From #TempTeamUser) 


Select 
	'Total Outstanding' as Label1
	,@TotalOutstanding*-1 as Value1
	,'Lessthan '+Convert(varchar(20),Isnull(@CreditDays,0))+' Days' as Label2
	,@OverdueAmount*-1 as Value2
	,'Morethan '+Convert(varchar(20),Isnull(@CreditDays,0))+' Days' as Label3
	,@OverdueMorethan90Days*-1 as Value3
	, 0 AS Result

End
Else IF @TitleName='Order'
Begin


Select 
	 @ToDay_Count=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End),0)
	,@ToDay_Amount=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then Round(SO.GrossAmount*SO.BranchCurrencyRate,0) else 0 End),0)
	,@ToMonth_Count=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then 1 else 0 End),0)
	,@ToMonth_Amount=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then  Round(SO.GrossAmount*SO.BranchCurrencyRate,0) else 0 End) ,0)
	,@Total_Count=Isnull(Sum(1),0)
	,@Total_Amount=Isnull(Sum(Round(SO.GrossAmount*SO.BranchCurrencyRate,0)) ,0)
From Munim001..SalesOrder SO 
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
SO.YearId=@YearId and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)

Select 
	'Total Amount (FTD)' as Label1
	,@ToDay_Amount as Value1
	,'Total Amount (FTM)' as Label2
	,@ToMonth_Amount as Value2
	,'Total Amount (FTY)' as Label3
	,@Total_Amount as Value3
	, 0 AS Result

End
Else IF @TitleName='Invoice'
Begin
	



Select 
	 @ToDay_Count=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End),0)
	,@ToDay_Amount=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then Round(SO.GrossAmount*SO.BranchCurrencyRate,0) else 0 End),0)
	,@ToMonth_Count=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then 1 else 0 End),0)
	,@ToMonth_Amount=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then  Round(SO.GrossAmount*SO.BranchCurrencyRate,0) else 0 End) ,0)
	,@Total_Count=Isnull(Sum(1),0)
	,@Total_Amount=Isnull(Sum(Round(SO.GrossAmount*SO.BranchCurrencyRate,0)) ,0)
From Munim001..SalesInvoice SO 
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
SO.YearId=@YearId and  SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)

Select 
	'Total Amount (FTD)' as Label1
	,@ToDay_Amount as Value1
	,'Total Amount (FTM)' as Label2
	,@ToMonth_Amount as Value2
	,'Total Amount (FTY)' as Label3
	,@Total_Amount as Value3
	, 0 AS Result



End
Else IF @TitleName='Receipt'
Begin
	


Select 
	 @ToDay_Count=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End),0)
	,@ToDay_Amount=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then Round(BRD.Amount*SO.BranchCurrencyRate,0) else 0 End),0)
	,@ToMonth_Count=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then 1 else 0 End),0)
	,@ToMonth_Amount=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then  Round(BRD.Amount*SO.BranchCurrencyRate,0) else 0 End) ,0)
	,@Total_Count=Isnull(Sum(1),0)
	,@Total_Amount=Isnull(Sum(Round(BRD.Amount*SO.BranchCurrencyRate,0)) ,0)
From Munim001..BankReceipt SO 
Inner Join Munim001..BankReceiptDetails BRD on SO.BankReceiptId=BRD.BankReceiptId
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
SO.YearId=@YearId and BRD.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)


Select 
	'Total Amount (FTD)' as Label1
	,@ToDay_Amount as Value1
	,'Total Amount (FTM)' as Label2
	,@ToMonth_Amount as Value2
	,'Total Amount (FTY)' as Label3
	,@Total_Amount as Value3
	, 0 AS Result


End
Else IF @TitleName='Pending Self Approval'
Begin

Select @Total_Count=Sum(SrNo),@Total_Amount=Sum(Amount)
From 
(
Select 
	 (Case When ROW_NUMBER () Over (Partition by SO.OrderId Order by SOD.OrderDetailsId)=1 Then 1 else 0 end) as SrNo
	,Round(SOD.Amount,0) as Amount
From tblOrder SO 
Inner Join tblOrderDetails SOd on SO.OrderId=SOD.OrderId and SO.IsActive=1
Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser) and SO.AuthorisedBy1UserId=@pUserId and ISnull(SO.AuthorisedBy1Status,0)=0
) as SO

Select 
	'Pending Self Approval' as Label1
	,@Total_Count as Value1
	,@Total_Amount as Value2
	, 0 AS Result

End
Else IF @TitleName='Pending Order confirmation'
Begin

Select @Total_Count=Sum(SrNo),@Total_Amount=sum(Amount) From 
(
Select 
	 (Case When ROW_NUMBER () Over (Partition by SO.OrderId Order by SOD.OrderDetailsId)=1 Then 1 else 0 end) as SrNo
	,Round(SOD.Amount,0) as Amount
From tblOrder SO 
Inner Join tblOrderDetails SOD on SO.OrderId=SOD.OrderId and SO.IsActive=1 and SO.AuthorisedBy1Status=1
Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
Left Join Munim001..SalesOrder MSO on 'FFMSApp_Id='+Convert(varchar(20),SO.OrderId)=MSO.EntryComputer and MSO.AuthorizationRequired in (0,3)
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser) and SO.AuthorisedBy1UserId=@pUserId and ISnull(SO.AuthorisedBy1Status,0)=0
and MSO.SalesOrderId Is null
) as SO

Select 
	'Pending Confirmation' as Label1
	,@Total_Count as Value1
	,@Total_Amount as Value2
	, 0 AS Result

End
Else IF @TitleName='Pending Order'
Begin


Select 
 @Total_Count=sum(Isnull(SrNo,0)),@Total_PendingOrderAmount=sum(Isnull(SO.PendingAmount,0))
From 
(
Select 
	 (Case When ROW_NUMBER () Over (Partition by SO.SalesOrderId Order by SOD.SalesOrderDetailsId)=1 Then 1 else 0 end) as SrNo
	,Round(((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0) as PendingAmount
From Munim001..SalesOrder SO 
Inner Join Munim001..SalesOrderDetails SOD on SO.SalesOrderId=SOD.SalesOrderId and SOD.PendingQuantity>0 and SO.AuthorizationRequired in (0,3)
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
SO.YearId=@YearId and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
) as SO

Select 
	'Pending Order' as Label1
	,@Total_Count as Value1
	,@Total_PendingOrderAmount as Value2
	, 0 AS Result

End
Else IF @TitleName='Pending Delivery Order'
Begin

Select 
 @Total_Count=sum(Isnull(SrNo,0)),@Total_PendingOrderAmount=sum(Isnull(SO.PendingAmount,0))
From 
(
Select 
	 (Case When ROW_NUMBER () Over (Partition by SO.SalesAdviceId Order by SOD.SalesAdviceDetailsId)=1 Then 1 else 0 end) as SrNo
	,Round(((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0) as PendingAmount
From Munim001..SalesAdvice SO 
Inner Join Munim001..SalesAdviceDetails SOD on SO.SalesAdviceId=SOD.SalesAdviceId and SOD.PendingQuantity>0
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
SO.YearId=@YearId and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
) as SO

Select 
	'Pending Delivery Order' as Label1
	,@Total_Count as Value1
	,@Total_PendingOrderAmount as Value2
	, 0 AS Result

End
Else if @TitleName='Quarterly Sales'		
Begin

	Select 
		 (Case When month(SO.DocumentDate) in (4,5,6) then 'Qtr-1'
		 When month(SO.DocumentDate) in (7,8,9) then 'Qtr-2'
		 When month(SO.DocumentDate) in (10,11,12) then 'Qtr-3'
		 When month(SO.DocumentDate) in (1,2,3) then 'Qtr-4' end) as label1 
		,SUM(SO.GrossAmount) as value1
		, 0 AS Result
	From Munim001..SalesInvoice SO 
	Where 
	(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
	SO.YearId=@YearId and  SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
	Group by
	 (Case When month(SO.DocumentDate) in (4,5,6) then 'Qtr-1'
		 When month(SO.DocumentDate) in (7,8,9) then 'Qtr-2'
		 When month(SO.DocumentDate) in (10,11,12) then 'Qtr-3'
		 When month(SO.DocumentDate) in (1,2,3) then 'Qtr-4' end) 


End	
Else if @TitleName='Monthly Sales'		
Begin


	Select 
		 Left(Datename(month, Max(SO.DocumentDate)),3)+'-'+Right(Convert(varchar(20), Year(SO.DocumentDate)),2) as label1
		,sum(SO.GrossAmount) as value1
		--,'Month' as label2
		--,'1' as value2
		, 0 AS Result
	From Munim001..SalesInvoice SO 
	Where 
	(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
	SO.YearId=@YearId and  SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
	Group by
	 month(SO.DocumentDate)
	,Year(SO.DocumentDate)


End	
Else if @TitleName='Outstanding Ageing'		
Begin


	Select 
	(Case When DATEDIFF(Day,ORD.DocumentDate,Getdate())<=30 then '0 to 30 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>30 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=60 then '30 to 60 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>60 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=90 then '60 to 90 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>90 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=120 then '90 to 120 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>120 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=150 then '120 to 150 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>150  then '> 150 Days'
	 else '' end) as label1
	 ,Sum(Isnull(UnAdjustedAmount,0)+Isnull(AdvanceAmount,0))*-1 as value1
	, 0 AS Result
	From MunimDropDownMaster..OutstandingReportData ORD
	Where
	(abs(UnAdjustedAmount)+abs(AdvanceAmount))<>0 and ORD.CreditOrDebit='D' and
	(ORD.CompanyMasterId in (Select MasterId From #TempMasterList) or Isnull(@IsRestrictionApply,0)=0) and
	ORD.AccountMasterId in (Select ERPEmployeeId From #TempTeamUser) 
	Group by
	(Case When DATEDIFF(Day,ORD.DocumentDate,Getdate())<=30 then '0 to 30 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>30 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=60 then '30 to 60 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>60 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=90 then '60 to 90 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>90 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=120 then '90 to 120 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>120 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=150 then '120 to 150 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>150  then '> 150 Days'
	 else '' end)



End	

End
GO

-- --- dbo.spDynamicAccountMasterReport.sql ---
CREATE OR ALTER PROCEDURE [dbo].[spDynamicAccountMasterReport]  
(
	@pParameterString varchar(max)= N'',
	@pUserId decimal = 0
)  
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	SET NOCOUNT ON;  
   
    CREATE TABLE #ASHT_CriteriaDetails
	(
		AutoId INT IDENTITY(1, 1),
		Value NVARCHAR(MAX)
	)

	INSERT INTO #ASHT_CriteriaDetails
	EXEC SplitStringByDelimiter @pParameterString, 'AND';

	Declare @UserRoleName varchar (100)
	Select @UserRoleName=UR.UserRoleName From tblUsers U
	Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
	Where U.UserId=@pUserId

	Create Table #TempTeamUser
	(
	 UserId int
	,ReportingToId int
	,DesignationName varchar (50)
	,Level int
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID


	End


	DECLARE @Position INT = 0,
		@Piece NVARCHAR(MAX) = '', 
		@StartIndex INT = 0,
		@NEWcriteria VARCHAR(MAX)= '', 
		@TYPE  VARCHAR(50) = ''

	SET @StartIndex = 1;
	
	SELECT @Position = COUNT(1) FROM #ASHT_CriteriaDetails
		
	WHILE @Position >= @StartIndex
	BEGIN

		SELECT @Piece = Value  FROM #ASHT_CriteriaDetails WHERE AutoId = @StartIndex
	 
		IF( RTRIM(LTRIM(@Piece)) = 'ReportType = 1' or RTRIM(LTRIM(@Piece)) = 'ReportType = 2' or RTRIM(LTRIM(@Piece)) = 'ReportType = 3' or RTRIM(LTRIM(@Piece)) = 'ReportType = 4')
		BEGIN

			SET @TYPE = RTRIM(LTRIM(@Piece));

		END 

		ELSE IF (RTRIM(LTRIM(@Piece)) != '')
		BEGIN

			SET @NEWcriteria = @NEWcriteria + ' AND ' + RTRIM(LTRIM(@Piece))

		END

		SET @StartIndex = @StartIndex + 1;

	END 

	DECLARE @SQLQuery VARCHAR(MAX) = ''

	Set @SQLQuery='
		SELECT 
			 CTM.CategoryName [Category]
			,AM.AccountName [Party Name__________]
			,AM.Address as [Address____________________________]
			,upper(Isnull(City.CityName,'''')+'', ''+Isnull(SM.StateName,'''')+'', ''+Isnull(CON.CountryName,'''')) as CityName
			,AM.PhoneNo
			,lower(AM.Email) as Email
			,AM.ContactPersonName
			,AM.ContactPersonPhoneNo
			,lower(AM.ContactPersonEmail) as ContactPersonEmail
			,AM.Location as [GoogleLocation_______________]
			,UPPER(UM.FirstName+'' ''+UM.LastName) as HandledByUser
			,AM.ERPAccountMasterId
		From tblAccountMaster AM
		Left Join tblUsers UM on AM.HandledByUserId=UM.UserId
		left join tblCategoryMaster CTM on AM.CategoryMasterId=CTM.CategoryMasterId
		Left Join tblCityMaster City on AM.CityId=City.CityID
		Left Join tblStateMaster SM on City.StateID=SM.StateID
		Left Join tblCountryMaster CON on SM.CountryID=CON.CountryID
		WHERE 1 = 1' 

	IF( @NEWcriteria <> '')
	BEGIN

		SET @SQLQuery = @SQLQuery + @NEWcriteria

	END

	IF( @pUserId > 0)
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND UM.UserId IN (SELECT UserId FROM #TempTeamUser) '

	END


	EXEC (@SQLQuery)

	IF OBJECT_ID('tempdb.dbo.#ASHT_CriteriaDetails','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #ASHT_CriteriaDetails

	END

	IF OBJECT_ID('tempdb.dbo.#TempTeamUser','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempTeamUser

	END
	
END
GO

-- --- dbo.spDynamicAttendanceReport.sql ---
CREATE OR ALTER PROCEDURE [dbo].[spDynamicAttendanceReport]
(
	@pParameterString varchar(max)=N'',
	@pUserId decimal = 0
)  
AS    
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	SET NOCOUNT ON;  

	DECLARE @pStartDate Date = NULL,
			@pEndDate Date = NULL

	--Set @pParameterString=@pParameterString+(Case when @pUserId>0 then ' AND UM.UserId = '+Convert(varchar(20),@pUserId) end)
	
    CREATE TABLE #ASHT_CriteriaDetails
	(
		AutoId INT IDENTITY(1, 1),
		Value NVARCHAR(MAX)
	)

	INSERT INTO #ASHT_CriteriaDetails
	EXEC SplitStringByDelimiter @pParameterString, 'AND';

	Declare @UserRoleName varchar (100)
	Select @UserRoleName=UR.UserRoleName From tblUsers U
	Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
	Where U.UserId=@pUserId

	Create Table #TempTeamUser
	(
	 UserId int
	,ReportingToId int
	,DesignationName varchar (50)
	,Level int
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID


	End

	DECLARE @Position INT = 0,
		@Piece NVARCHAR(MAX) = '', 
		@StartIndex INT = 0,
		@NEWcriteria varchar(MAX)= '', 
		@TYPE  varchar(50) = ''

	SET @StartIndex = 1;
	
	SELECT @Position = COUNT(1) FROM #ASHT_CriteriaDetails
		
	WHILE @Position >= @StartIndex
	BEGIN

		SELECT @Piece = Value  FROM #ASHT_CriteriaDetails WHERE AutoId = @StartIndex

		IF( RTRIM(LTRIM(@Piece)) = 'ReportType = 1' or RTRIM(LTRIM(@Piece)) = 'ReportType = 2' or RTRIM(LTRIM(@Piece)) = 'ReportType = 3' or RTRIM(LTRIM(@Piece)) = 'ReportType = 4')
		BEGIN

			SET @TYPE = RTRIM(LTRIM(@Piece));
			

		END 

		IF( RTRIM(LTRIM(@Piece)) Like 'Convert(date,UA.PunchInDateTime) >=%')
		BEGIN

			SET @pStartDate = Replace(Right(@Piece,12),'''','')
			
		END 

		IF(RTRIM(LTRIM(@Piece)) Like 'Convert(date,UA.PunchInDateTime) <=%')
		BEGIN

			SET @pEndDate =  Replace(Right(@Piece,12),'''','')

		END 

		ELSE IF (RTRIM(LTRIM(@Piece)) != '' AND RTRIM(LTRIM(@Piece)) not like 'ReportType =%') 
		BEGIN

			SET @NEWcriteria = @NEWcriteria + ' AND ' + RTRIM(LTRIM(@Piece))

		END



		SET @StartIndex = @StartIndex + 1;

	END 
	
	
	CREATE TABLE #Calendar
	(
 		AutoId INT IDENTITY(1,1)
		,CalendarDate DATE
		,DAYNAME VARCHAR (20)
	)

	DECLARE @sdate DATE = @pStartDate
	,@edate DATE = @pEndDate;

	WITH dates_CTE (DATE) AS (
		SELECT @sdate 
	UNION ALL
		SELECT DATEADD(day, 1, date)
		FROM dates_CTE
		WHERE DATE < @edate
	)

	INSERT INTO #Calendar
	SELECT DATE,DATENAME(dw,date) as DAYNAME from dates_CTE;


	Create Table #TempVisitHours
	(
		 UserId numeric (18,0)
		,VisitDate date
		,VisitHours numeric (18,2)
		,VisitMinuts numeric (18,2)
	)
	Insert Into #TempVisitHours
	Select
		 SF.CreateBy as UserId
		,Convert(date,SF.CreateDateTime) as VisitDate
		,sum(Isnull(DATEDIFF(MINUTE,SF.StartTime,SF.EndTime),0))/60 as VisitHours 
		,sum(Isnull(DATEDIFF(MINUTE,SF.StartTime,SF.EndTime),0))%60 as VisitMinuts
	from tblVisit SF 
	Inner Join #Calendar C on Convert(date,SF.CreateDateTime)=C.CalendarDate 
	Group by
		 SF.CreateBy
		,Convert(date,SF.CreateDateTime)

	DECLARE @SQLQuery VARCHAR(MAX) = ''

	SET @SQLQuery='
			SELECT 
			  ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS SerialNo
			, UPPER(UM.FirstName + '' '' + UM.LastName) As UserName
			, Format(Cast(UM.CalendarDate As Date), ''dd/MM/yyyy'') As Date
			, CONVERT(VARCHAR(10), CAST(UA.PunchInDateTime AS TIME), 0) as PunchInTime
			, CONVERT(VARCHAR(10), CAST( UA.PunchOutDateTime AS TIME), 0) as PunchOutTime
			,  (Case When UM.DayName=''Sunday'' Then ''W'' 
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)>=8 then ''P''
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)>=4 and Isnull(TVH.VisitHours,0)<8 then ''H''
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)<4  then ''A''
					Else Isnull(UA.AttendanceStatus,''A'') End) as Status
			, COUNT((TM.TripId)) As [Trips Count]
			, SUM(Isnull(TM.VisitCount,0)) As [Visit Count]
			, Sum(Isnull(TM.TotalTripKm,0)) As [Map Km]
			, Sum(Isnull(TM.ActualKm,0)) As [Reading Km]
			, Isnull(TVH.VisitHours,0) As [Visit Hours]
		From ( Select 
					 C.CalendarDate
					,C.DayName
					,U.UserId
					,U.FirstName
					,U.LastName
					,U.CompanyMobileNo
					,U.PersonalMobileNo
					,U.ZoneId 
				From #Calendar C
			   Inner Join tblUsers U on C.AutoId*-1<>U.UserId
			 ) UM
		LEFT JOIN tblUserAttendance UA WITH (NOLOCK) on UM.UserId=UA.UserId and UM.CalendarDate=Convert(Date,UA.PunchInDateTime)
		LEFT JOIN (Select 
				    TM.AttendanceId
				   ,TM.TripId
				   ,Round(TM.TotalTripKm+Sum(Isnull(V.MapKM,0)),2) as TotalTripKm
				   ,TM.ActualKm
				   ,Sum(Case When Isnull(V.VisitId,0)>0 Then 1 Else 0 end) as VisitCount
				   From tblTripMaster TM WITH (NOLOCK) 
				   LEFT JOIN tblVisit V WITH (NOLOCK) on TM.TripId=V.TripId
				   Group by 
				    TM.AttendanceId
				   ,TM.TripId
				   ,TM.TotalTripKm
				   ,TM.ActualKm
				   ) as TM	ON UA.AttendanceId = TM.AttendanceId
		LEFT JOIN tblZoneMaster ZM With (Nolock) on UM.ZoneId=ZM.ZoneID	  
		Left Join #TempVisitHours TVH on UM.UserId=TVH.UserId and UM.CalendarDate=TVH.VisitDate
		WHERE 1 = 1 ' 

	IF( @NEWcriteria <> '')
	BEGIN

		SET @SQLQuery = @SQLQuery + @NEWcriteria

	END

	IF(@TYPE = 'ReportType = 2')
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND Isnull(UA.AttendanceStatus,''A'')=''P''';

	END


	IF(@TYPE = 'ReportType = 3')
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND Isnull(UA.AttendanceStatus,''A'')=''A''';

	END

	SET @SQLQuery = @SQLQuery + 'Group By 
		  UM.UserId
		, UM.CalendarDate
		, Isnull(UA.AttendanceId,0)
		, (Case When Isnull(UA.AttendanceId,0)=0 and UM.DayName=''Sunday'' Then ''W'' Else Isnull(UA.AttendanceStatus,''A'') End)
		, (UM.FirstName + '' '' + UM.LastName)
		, UM.CompanyMobileNo
		, ZM.ZoneName
		, UA.PunchInLocation
		, UA.PunchOutLocation
		, UA.PunchInDateTime
		, UA.PunchOutDateTime
		, UM.CalendarDate
		, (Case When UM.DayName=''Sunday'' Then ''W'' 
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)>=8 then ''P''
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)>=4 and Isnull(TVH.VisitHours,0)<8 then ''H''
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)<4  then ''A''
					Else Isnull(UA.AttendanceStatus,''A'') End)
		,TVH.VisitHours
		'

	SET @SQLQuery = @SQLQuery +' ORDER BY (UM.FirstName + '' '' + UM.LastName), Cast(UM.CalendarDate As Date) ';

	--PRINT (@SQLQuery)
	EXEC  (@SQLQuery)


	
	IF OBJECT_ID('tempdb.dbo.#ASHT_CriteriaDetails','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #ASHT_CriteriaDetails

	END

	 IF OBJECT_ID('tempdb.dbo.#TempTeamUser','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempTeamUser

	END

	IF OBJECT_ID('tempdb.dbo.#Calendar','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #Calendar

	END

	IF OBJECT_ID('tempdb.dbo.#ASHT_CriteriaDetails','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #ASHT_CriteriaDetails

	END
	
END
GO

-- --- dbo.spDynamicTripReport.sql ---
CREATE OR ALTER PROCEDURE [dbo].[spDynamicTripReport]
(
	@pParameterString varchar(max)= N'',
	@pUserId decimal = 0
)  
AS  
BEGIN 

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	SET NOCOUNT ON;  
   
	CREATE TABLE #ASHT_CriteriaDetails
	(
		AutoId INT IDENTITY(1, 1),
		Value NVARCHAR(MAX)
	)

	INSERT INTO #ASHT_CriteriaDetails
	EXEC SplitStringByDelimiter @pParameterString, 'AND';

	DECLARE @Position INT = 0,
		@Piece NVARCHAR(MAX) = '', 
		@StartIndex INT = 0,
		@NEWcriteria VARCHAR(MAX)= '', 
		@TYPE  VARCHAR(50) = ''

	SET @StartIndex = 1;
	
	SELECT @Position = COUNT(1) FROM #ASHT_CriteriaDetails
		
	WHILE @Position >= @StartIndex
	BEGIN

		SELECT @Piece = Value  FROM #ASHT_CriteriaDetails WHERE AutoId = @StartIndex
	 
		IF( RTRIM(LTRIM(@Piece)) = 'ReportType = 1' or RTRIM(LTRIM(@Piece)) = 'ReportType = 2' or RTRIM(LTRIM(@Piece)) = 'ReportType = 3' or RTRIM(LTRIM(@Piece)) = 'ReportType = 4')
		BEGIN

			SET @TYPE = RTRIM(LTRIM(@Piece));

		END 

		ELSE IF (RTRIM(LTRIM(@Piece)) != '')
		BEGIN

			SET @NEWcriteria = @NEWcriteria + ' AND ' + RTRIM(LTRIM(@Piece))

		END

		SET @StartIndex = @StartIndex + 1;

	END 

	Declare @UserRoleName varchar (100)
	Select @UserRoleName=UR.UserRoleName From tblUsers U
	Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
	Where U.UserId=@pUserId

	Create Table #TempTeamUser
	(
		 UserId int
		,ReportingToId int
		,DesignationName varchar (50)
		,Level int
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID

	End	
	
	DECLARE @SQLQuery VARCHAR(MAX) = ''
	Set @SQLQuery='
	SELECT 
		  ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS SerialNo
		, UPPER(UM.FirstName + '' '' + UM.LastName)  As UserName
		, Format(Cast(TM.CreateDateTime As Date), ''dd/MM/yyyy'') As TripDate	
		, CONVERT(VARCHAR(10), CAST(TM.CreateDateTime AS TIME), 0) As StartTime
		, TM.FromPlace as [StartLocation__________________________]
		, VTM.VehicleTypeName as [Vehicle]
		, ''<a   href="javascript:void(0)" onclick=" APIUrlFunction(''''''+ TM.StartMeterReadingPhoto + '''''' )">'' + Convert(varchar(20),TM.StartMeterReading) + ''</a>'' as [Start Reading]
		, CONVERT(VARCHAR(10), CAST(TM.TripCompletionDateTime AS TIME), 0) As EndTime
		, ISNULL(TM.EndTripLocation,'''') As [EndLocation__________________________]
		, ''<a   href="javascript:void(0)" onclick=" APIUrlFunction(''''''+ TM.EndMeterReadingPhoto + '''''' )">'' + Convert(varchar(20),TM.EndMeterReading) + ''</a>'' as [End Reading]
		, TM.ActualKm as [Reading KM]
		, Round(Isnull(TM.TotalTripKm,0)+Isnull(V.TotalTripKm,0),2)  as [Map KM]
		, Convert(Varchar(20),Isnull(V.VisitCount,0)) as [Visit Count]
		, TM.Remarks as [Remarks_______________]
		, 1 AS allowprint
		,''TripReport.rpt'' AS reportname
		,6 AS RedirectFormId
		,1 AS DocumentId
		,1 AS MapRoute
		, Format(Cast(TM.CreateDateTime As Date), ''dd/MM/yyyy'') As Date
	    ,UM.UserId
	FROM tblTripMaster TM WITH (NOLOCK)
	INNER JOIN tblVehicleTypeMaster VTM WITH (NOLOCK) ON VTM.VehicleTypeId = TM.VehicleTypeId
	INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = TM.UserId
	LEFT JOIN (Select 
				V.TripId
				,Sum(Isnull(V.MapKM,0)) as TotalTripKm
				,Sum(Case When Isnull(V.VisitId,0)>0 Then 1 Else 0 end) as VisitCount
				From tblVisit V WITH (NOLOCK) 
				Group by 
				V.TripId
				) as V	ON V.TripId = TM.TripId
	WHERE 1 = 1' + @NEWcriteria ;


	IF(@TYPE = 'ReportType = 2')
	 BEGIN

		 SET @SQLQuery = @SQLQuery +' AND ISNULL(TM.IsTripCompleted,0) = 1';

	 END


		
	IF(@TYPE = 'ReportType = 3')
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND ISNULL(TM.IsTripCompleted,0)=0';

	END

	--print (@SQLQuery)
	EXEC (@SQLQuery)

	IF OBJECT_ID('tempdb.dbo.#ASHT_CriteriaDetails','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #ASHT_CriteriaDetails

	END

	IF OBJECT_ID('tempdb.dbo.#TempTeamUser','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempTeamUser

	END

END
GO

-- --- dbo.spDynamicVisitReport.sql ---
CREATE OR ALTER PROCEDURE [dbo].[spDynamicVisitReport]
(
	@pParameterString varchar(max)= N'',
	@pUserId decimal = 0
)  
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED	
	SET NOCOUNT ON;  
   
   CREATE TABLE #ASHT_CriteriaDetails
	(
		AutoId INT IDENTITY(1, 1),
		Value NVARCHAR(MAX)
	)

	INSERT INTO #ASHT_CriteriaDetails
	EXEC SplitStringByDelimiter @pParameterString, 'AND';
   
	Declare @UserRoleName varchar (100)
	Select @UserRoleName=UR.UserRoleName From tblUsers U
	Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
	Where U.UserId=@pUserId

	Create Table #TempTeamUser
	(
	 UserId int
	,ReportingToId int
	,DesignationName varchar (50)
	,Level int
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID


	End

	DECLARE @Position INT = 0,
		@Piece NVARCHAR(MAX) = '', 
		@StartIndex INT = 0,
		@NEWcriteria VARCHAR(MAX)= '', 
		@TYPE  VARCHAR(50) = ''

	SET @StartIndex = 1;
	
	SELECT @Position = COUNT(1) FROM #ASHT_CriteriaDetails
		
	WHILE @Position >= @StartIndex
	BEGIN

		SELECT @Piece = Value  FROM #ASHT_CriteriaDetails WHERE AutoId = @StartIndex
	 
		IF( RTRIM(LTRIM(@Piece)) = 'ReportType = 1' or RTRIM(LTRIM(@Piece)) = 'ReportType = 2' or RTRIM(LTRIM(@Piece)) = 'ReportType = 3' or RTRIM(LTRIM(@Piece)) = 'ReportType = 4')
		BEGIN

			SET @TYPE = RTRIM(LTRIM(@Piece));

		END 

		ELSE IF (RTRIM(LTRIM(@Piece)) != '')
		BEGIN

			SET @NEWcriteria = @NEWcriteria + ' AND ' + RTRIM(LTRIM(@Piece))

		END

		SET @StartIndex = @StartIndex + 1;

	END 
	
	DECLARE @SQLQuery VARCHAR(MAX) = ''

	Set @SQLQuery='	
	SELECT 
	      ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS [Sr. No.]
		, (UM.FirstName + '' '' + UM.LastName)  As [User Name]
		, Format(Cast(V.CreateDateTime As Date), ''dd/MM/yyyy'') As [Visit Date]
		, CONVERT(VARCHAR(10), CAST(V.CreateDateTime AS TIME), 0) As [Visit Time]
		, CTM.CategoryName as [Visit Type]
		, Isnull(AM1.AccountName,TM.FromPlace)+'', ''+Isnull(AM1.Address,'''')+'', ''+Isnull(City1.CityName,'''') as [From Place____________________]
		, Isnull(AM.AccountName,TM.EndTripLocation)+'', ''+Isnull(AM.Address,'''')+'', ''+Isnull(City.CityName,'''')+Char(10)  as [To Place Address____________________]
		, ''Visit Google Location : ''+V.Location+''   |   ''+''Master Google Location : ''+AM.Location+''   |   Diff KM : ''+
		   Convert(varchar(20),Round(dbo.ETSFC_CalcDistanceKM (Isnull(AM.Latitude,0),Isnull(V.Latitude,0),Isnull(AM.Longitude,0),Isnull(V.Longitude,0)),2)) as [Google Location____________________]
		, V.ContactPersonName as [Visit To Person]
		, V.VisitDetails as [Visit Details____________________]
		, ''<a   href="javascript:void(0)" onclick=" APIUrlFunction(''''''+ V.FilePath + '''''' )">'' + Convert(varchar(20),''Image'') + ''</a>'' as Image
		, Isnull(V.MapKM,0)  as MapKM
		, CONVERT(VARCHAR(10), CAST(V.StartTime AS TIME), 0) As [Start Time]
		, CONVERT(VARCHAR(10), CAST(V.EndTime AS TIME), 0) As [End Time]
	From tblVisit V WITH (NOLOCK)
	INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = V.CreateBy AND  UM.DepartmentId<>1 
	INNER JOIN tblTripMaster TM on V.TripId=Tm.TripId 
	INNER JOIN tblAccountMaster AM on V.AccountMasterId=AM.AccountMasterId
	INNER JOIN tblCityMaster City on AM.CityId=City.CityID
	INNER JOIN tblCategoryMaster CTM on V.CategoryMasterId=CTM.CategoryMasterId
	LEFT JOIN tblVisit V1 with (Nolock) on V.PreviousVisitId=V1.VisitId
	LEFT JOIN tblAccountMaster AM1 on V1.AccountMasterId=AM1.AccountMasterId
	LEFT JOIN tblCityMaster City1 on AM1.CityId=City1.CityID
	WHERE 1 = 1'	

	IF( @NEWcriteria <> '')
	BEGIN

		SET @SQLQuery = @SQLQuery + @NEWcriteria

	END

	IF( @pUserId > 0)
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND UM.UserId IN (SELECT UserId FROM #TempTeamUser) '

	END

		
	SET @SQLQuery = @SQLQuery +' ORDER BY V.CreateDateTime';

	--Print (@SQLQuery)
	EXEC (@SQLQuery)

	IF OBJECT_ID('tempdb.dbo.#ASHT_CriteriaDetails','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #ASHT_CriteriaDetails

	END

	IF OBJECT_ID('tempdb.dbo.#TempTeamUser','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempTeamUser

	END
END
GO

-- --- dbo.spExpenseEntryDetails.sql ---
CREATE OR ALTER PROCEDURE [dbo].[spExpenseEntryDetails]
(
	-- Add the parameters for the stored procedure here  
	@pExpenseId int = 0,  
	@pUserId INT = 0,	
	@pParameterString VARCHAR(1000) = ''
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	DECLARE @pAllowDelete bit = 0,
	@pAllowEdit bit = 0

	IF ( @pUserId > 0)
	BEGIN

		IF EXISTS (SELECT 1 FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 207
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId
		)
		BEGIN

			SELECT 
				@pAllowEdit = URD.AllowEdit,
				@pAllowDelete = URD.AllowDelete
			FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 207
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId

		END

	END


	SET NOCOUNT ON;  
		
	SELECT 
		Distinct			
		EM.ExpenseId
		, EM.UserId
		, EM.CityId
		, EM.ExpenseTypeId
		, EM.ControlModeId
		, CCM.CityCategoryId
		, EM.VehicleTypeId
		, EM.EligibleAmount
		, EM.MapKm
		, EM.ExpenseAmount
		, EM.ActualKm
		, EM.Remarks
		, EM.DocumentPath
		, ETM.ExpenseStatusName 
		, Format(Cast(EM.ExpenseDate As Date), 'dd/MM/yyyy') As ExpenseDate
		, Case WHEN EM.IsExpenseApproved = 1 THEN 'Approved' ELSE 'In Progress' END As ExpenseFinalApprovedStatus
		, Case WHEN EM.IsExpenseRejected = 1 THEN 'Rejected' ELSE 'In Progress' END As ExpenseFinalRejectedStatus
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, FORMAT (EM.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
		, Format(ExpenseApprovedByFirstDateTime, 'dd/MM/yyyy hh:mm:ss tt') As ExpenseApprovedDateFirst
		, ETPM.ExpenseTypeName
		, VTM.VehicleTypeName
		, CMM.ControlModeName
		, CM.CityName
		, CCM.CityCategoryName
		,  (Case When CMM.ControlModeName='Fixed Per KM' then ISNULL(EM.AttendanceID,0) else 0 end) As AttendanceId
		, EM.CompanyMasterId
		, EM.BranchMasterId
		, EM.DivisionMasterId
		, ISNULL(CM1.CompanyName,'') AS CompanyName
		, ISNULL(BM.BranchName,'') AS BranchName
		, ISNULL(DV.DivisionName,'') AS DivisionName
		, EM.DocumentNo
		, EM.CategoryMasterId
		, CAST(@pAllowEdit as BIT) AllowEdit
		, CAST(@pAllowDelete as BIT) AllowDelete
		,'' AS Status
		, ISNULL(CM3.CategoryName, '') as CategoryName	
		, ISNULL(EM.FilePath1, '') AS FilePath1
		, ISNULL(EM.FilePath2, '') AS FilePath2
		, ISNULL(EM.FilePath3, '') AS FilePath3
		, ISNULL(EM.FilePath4, '') AS FilePath4
	FROM tblExpense EM WITH (NOLOCK)
	INNER JOIN tblUsers UM WITH (NOLOCK) 
	ON UM.UserId = EM.UserId
	AND EM.ExpenseId = @pExpenseId
	AND (@pUserId = 0 OR EM.UserId = @pUserId)	
	AND EM.IsDeleted IS NULL
	INNER JOIN tblExpenseStatusMaster ETM WITH (NOLOCK) 
	ON ETM.ExpenseStatusID = EM.StatusId
	INNER JOIN tblCityMaster CM 
	ON CM.CityID = EM.CityID   ---CityId join change from UM.CityId to EM.CityId
	INNER JOIN tblCityCategoryMaster CCM 
	ON CCM.CityCategoryId = CM.CityCategoryId
	INNER JOIN tblExpenseTypeMaster ETPM 
	ON ETPM.ExpenseTypeId = EM.ExpenseTypeId
	INNER JOIN tblControlModeMaster CMM 
	ON CMM.ControlModeId = EM.ControlModeId
	INNER JOIN tblVehicleTypeMaster VTM 
	ON VTM.VehicleTypeId = EM.VehicleTypeId
	LEFT JOIN tblDivisionMaster DV  With (Nolock) 
	ON EM.DivisionMasterId=DV.DivisionMasterId
	LEFT JOIN tblCompanyMaster CM1  With (Nolock) 
	ON EM.CompanyMasterId=CM1.CompanyMasterId
	LEFT JOIN tblBranchMaster BM  With (Nolock) 
	ON EM.BranchMasterId=BM.BranchMasterId
	LEFT JOIN tblCategoryMaster CM3  With (Nolock) 
	ON EM.CategoryMasterId = CM3.CategoryMasterId		    	
	ORDER BY ExpenseId DESC
		
END
GO

-- --- dbo.spExpenseEntry_ListAll.sql ---
CREATE OR ALTER PROCEDURE spExpenseEntry_ListAll
(
	-- Add the parameters for the stored procedure here  
	@pExpenseId INT = 0,
	@pUserId INT = 0,
	@pStatusId INT = 0,
	@pStartDate DATE = NULL,
	@pEndDate DATE = NULL,
	@pParameterString VARCHAR(1000) = ''
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	DECLARE @pAllowDelete bit = 0,
	@pAllowEdit bit = 0

	IF ( @pUserId > 0)
	BEGIN

		IF EXISTS (SELECT 1 FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 207
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId
		)
		BEGIN

			SELECT 
				@pAllowEdit = URD.AllowEdit,
				@pAllowDelete = URD.AllowDelete
			FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 207
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId

		END

	END

	IF (@pStartDate = '1/1/0001' AND @pEndDate = '1/1/0001') OR (@pStartDate IS NULL AND @pEndDate IS NULL)
	BEGIN

		SELECT DISTINCT
			EM.ExpenseId
			,EM.UserId
			,(UM.FirstName + ' ' + UM.LastName) AS UserName
			,FORMAT(CAST(EM.ExpenseDate AS DATE), 'dd/MM/yyyy') AS ExpenseDate
			,CM.CityName
			,ETPM.ExpenseTypeName
			,ETM.ExpenseStatusName 
			,EM.EligibleAmount
			,EM.ExpenseAmount
			,ISNULL(BM.BranchName,'') AS BranchName
			,EM.DocumentNo
			,CCM.CityCategoryName
			,CAST(@pAllowEdit AS BIT) AllowEdit
			,CAST(@pAllowDelete AS BIT) AllowDelete
			,'' AS Status
			,'' AS StatusColor
		FROM tblExpense EM WITH(NOLOCK)
		INNER JOIN tblUsers UM WITH(NOLOCK)
		ON UM.UserId = EM.UserId
		AND (@pExpenseId = 0 OR EM.ExpenseId = @pExpenseId)
		AND (@pUserId = 0 OR EM.UserId = @pUserId)
		AND (@pStatusId = 0 OR EM.StatusId = @pStatusId)
		AND (@pStartDate IS NULL OR CONVERT(DATE,EM.ExpenseDate) BETWEEN @pStartDate AND @pEndDate )
		--AND CONVERT(DATE,EM.ExpenseDate) BETWEEN @pStartDate AND @pEndDate
		AND EM.IsDeleted IS NULL
		INNER JOIN tblExpenseStatusMaster ETM WITH (NOLOCK)
		ON ETM.ExpenseStatusID = EM.StatusId
		INNER JOIN tblCityMaster CM
		ON CM.CityID = EM.CityID   ---CityId join change from UM.CityId to EM.CityId
		INNER JOIN tblCityCategoryMaster CCM
		ON CCM.CityCategoryId = CM.CityCategoryId
		INNER JOIN tblExpenseTypeMaster ETPM
		ON ETPM.ExpenseTypeId = EM.ExpenseTypeId
		LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
		ON EM.BranchMasterId = BM.BranchMasterId
		ORDER BY ExpenseId DESC

	END
	ELSE
	BEGIN

		SET @pEndDate = DATEADD(DAY,1,@pEndDate)

		SELECT DISTINCT
			EM.ExpenseId
			,EM.UserId
			,(UM.FirstName + ' ' + UM.LastName) AS UserName
			,FORMAT(CAST(EM.ExpenseDate AS DATE), 'dd/MM/yyyy') AS ExpenseDate
			,CM.CityName
			,ETPM.ExpenseTypeName
			,ETM.ExpenseStatusName
			,EM.EligibleAmount
			,EM.ExpenseAmount
			,ISNULL(BM.BranchName,'') AS BranchName
			,EM.DocumentNo
			,CCM.CityCategoryName
			,CAST(@pAllowEdit as BIT) AllowEdit
			,CAST(@pAllowDelete as BIT) AllowDelete
			,'' AS Status
			,'' AS StatusColor
		FROM tblExpense EM WITH(NOLOCK)
		INNER JOIN tblUsers UM WITH(NOLOCK)
		ON UM.UserId = EM.UserId
		AND (@pExpenseId = 0 OR EM.ExpenseId = @pExpenseId)
		AND (@pUserId = 0 OR EM.UserId = @pUserId)
		AND (@pStatusId = 0 OR EM.StatusId = @pStatusId)
		AND CONVERT(DATE, EM.ExpenseDate) >= @pStartDate
	    AND CONVERT(DATE, EM.ExpenseDate) < @pEndDate
	--	AND CONVERT(DATE,EM.ExpenseDate) BETWEEN @pStartDate AND @pEndDate
		AND EM.IsDeleted IS NULL
		INNER JOIN tblExpenseStatusMaster ETM WITH(NOLOCK)
		ON ETM.ExpenseStatusID = EM.StatusId
		INNER JOIN tblCityMaster CM
		ON CM.CityID = EM.CityID   ---CityId join change from UM.CityId to EM.CityId
		INNER JOIN tblCityCategoryMaster CCM
		ON CCM.CityCategoryId = CM.CityCategoryId
		INNER JOIN tblExpenseTypeMaster ETPM
		ON ETPM.ExpenseTypeId = EM.ExpenseTypeId
		LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
		ON EM.BranchMasterId = BM.BranchMasterId
		ORDER BY ExpenseId DESC

	END

END
GO

-- --- dbo.spExpense_InsertUpdate.sql ---
CREATE OR ALTER PROCEDURE spExpense_InsertUpdate
( 
	 @pExpenseId numeric(18, 0)
	,@pCityId numeric(18, 0)
	,@pExpenseTypeId numeric(18, 0)
	,@pControlModeId numeric(18, 0)
	,@pVehicleTypeId numeric(18, 0)
	,@pEligibleAmount numeric(18, 0)
	,@pMapKm numeric(18, 0)
	,@pExpenseAmount numeric(18, 2)
	,@pActualKm numeric(18, 0)
	,@pRemarks varchar (500)
	,@pDocumentPath Varchar(100)
	,@pStatusId TINYINT = 1
	,@pTripId INT = NULL
	,@pCreateBy INT = 0
	,@pExpenseDate Datetime
	,@pCompanyMasterId Numeric(18,0)  = 0
	,@pBranchMasterId Numeric(18,0)  = 0
	,@pDivisionMasterId Numeric(18,0)  = 0
	,@pUserId numeric(18, 0)
	,@pFilePath1 varchar(500) = null
	,@pFilePath2 varchar(500) = null
	,@pFilePath3 varchar(500) = null
	,@pFilePath4 varchar(500) = null	
	,@pCategoryMasterId numeric (18,0) =0
	--,@pParameterString VARCHAR(1000) = ''
	,@pReturnValue INT OUT
)   
AS  
BEGIN  
  
	SET NOCOUNT ON;  
   
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	

	
	IF Isnull(@pCompanyMasterId,0) = 0 
	BEGIN

		RAISERROR('Company is required',16,1);

	END
	IF Isnull(@pBranchMasterId,0) = 0 
	BEGIN

		RAISERROR('Branch is required',16,1);

	END
	IF Isnull(@pDivisionMasterId,0) = 0 
	BEGIN

		RAISERROR('Division is required',16,1);

	END
	IF Isnull(@pCategoryMasterId,0) = 0 
	BEGIN

		RAISERROR('Category is required',16,1);

	END


	Declare @AuthorisedBy1UserId numeric (18,0)
	Declare @AuthorisedBy1Status numeric (18,0)
	Declare @AuthorisedBy1Remarks varchar (500)
	Declare @AuthorisedBy1DateTime datetime
	Declare @AuthorisedBy2UserId numeric (18,0)
	Declare @AuthorisedBy2Status numeric (18,0)
	Declare @AuthorisedBy2Remarks varchar (500)
	Declare @AuthorisedBy2DateTime datetime

	If @pExpenseId=0
	Begin

		
			
		Select 
			 @AuthorisedBy1UserId=(Case When UR.UserRoleName='DIRECTOR' Then 0 Else U.ReportingToId End) 
			,@AuthorisedBy1Status=(Case When UR.UserRoleName='DIRECTOR' Then 1 Else 0 End)  
			,@AuthorisedBy1Remarks=''
			,@AuthorisedBy1DateTime=null
			,@AuthorisedBy2UserId=(Case When @pCompanyMasterId in (1) then 27 else 26 end) 
			,@AuthorisedBy2Status=0 
			,@AuthorisedBy2Remarks=''
			,@AuthorisedBy2DateTime=null
		From tblUsers U 
		Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
		Where U.UserId=@pUserId

	End
	Else
	Begin

		Select 
			 @AuthorisedBy1UserId=ExpenseApprovedByFirst
			,@AuthorisedBy1Status=ExpenseApprovedByFirstStatusId 
			,@AuthorisedBy1Remarks=ExpenseApprovedByFirstRemarks
			,@AuthorisedBy1DateTime=ExpenseApprovedByFirstDateTime
			,@AuthorisedBy2UserId=ExpenseApprovedBySecond
			,@AuthorisedBy2Status=ExpenseApprovedBySecondStatusId 
			,@AuthorisedBy2Remarks=ExpenseApprovedBySecondRemarks
			,@AuthorisedBy2DateTime=ExpenseApprovedBySecondDateTime
		From tblExpense 
			where ExpenseId=@pExpenseId

	End

	SET @pReturnValue = 0

	DECLARE @iExpenseBackDateDifference TINYINT = 0
	
	SELECT @iExpenseBackDateDifference = ISNULL(ExpenseBackDateDifference, 0) FROM AppSettings

	IF @iExpenseBackDateDifference > 0
	BEGIN

		IF DATEDIFF(day, @pExpenseDate, Getdate()) > @iExpenseBackDateDifference
		BEGIN

			RAISERROR('Expense entry locked for this date!',16,3);

		END

	END

    SELECT @iExpenseBackDateDifference = ISNULL(ExpenseBackDateDifference, 0) FROM AppSettings

	IF @iExpenseBackDateDifference > 0
	BEGIN

		IF DATEDIFF(day, @pExpenseDate, Getdate()) > @iExpenseBackDateDifference
		BEGIN

			RAISERROR('Expense entry locked for this date!',16,3);

		END

	END
	
	IF NOT EXISTS ( SELECT 1 FROM tblUsers WITH (NOLOCK) WHERE UserID = @pUserId)		
	BEGIN

		RAISERROR('Invalid/Inactive logged in User',16,3);

	END

	IF @pExpenseAmount=0		
	BEGIN

		RAISERROR('Expense Amount must be greater than zero',16,3);

	END

	IF @pRemarks = ''	
	BEGIN

		RAISERROR('Remark is mandatory to update expense!',16,2);

	END 

	IF @pExpenseId=0		
	BEGIN	
	IF EXISTS ( SELECT 1 FROM tblExpense WITH (NOLOCK)
				WHERE UserID = @pUserId 
				AND ExpenseTypeId = @pExpenseTypeId 
				AND	Cast(ExpenseDate As Date) = Cast(@pExpenseDate As Date)
		)		
	BEGIN

		RAISERROR('Expense entry already exists!',16,3);

	END 	
	END 

	-- IF @pDropDownRegionId = 0 
	--BEGIN

		--RAISERROR('Region is required',16,1);

	--END 

	Declare @iAttendanceId INT = 0

	SELECT 
		@iAttendanceId = UA.AttendanceId 
	FROM tblUserAttendance UA WITH (NOLOCK)
	INNER JOIN tblExpense EM WITH (NOLOCK) 
	ON Cast(EM.ExpenseDate As Date) = Cast(UA.PunchInDateTime As Date)
	AND UA.UserId = @pUserId 
	AND EM.ExpenseDate = @pExpenseDate
		
	SET @pStatusId = 1

	IF ( ISNULL(@pExpenseId, 0) = 0)
	BEGIN

		SELECT @pExpenseId = ISNULL(MAX(ExpenseId),0) + 1
		FROM tblExpense WITH (NOLOCK)

	END
	
	-- Insert statements for procedure here
	DECLARE @ApprovedBy1UserId INT = 0
	DECLARE @ApprovedBy2UserId INT = 0
	DECLARE @ApprovedBy1DesignationName VARCHAR (50) = ''

	SELECT 
		@ApprovedBy2UserId = ExpenseAuthorizeBy,
		@ApprovedBy1DesignationName = Isnull(DM.DesignationName, '')
	FROM tblUsers U
	LEFT JOIN tblDesignationMaster DM 
	ON U.ExpenseAuthorizeDesignationId = DM.DesignationID
	WHERE UserId = @pUserId

	CREATE TABLE #TempApprovedbyUser
	(
		UserId INT
		,ReportingToId INT
		,DesignationName VARCHAR (50)
		,Level INT
	)

	INSERT INTO #TempApprovedbyUser
	EXEC ETSSP_GetBottomToTopHierarchyWiseUserList @pUserId

	SET @ApprovedBy1UserId=(SELECT TOP 1 UserId FROM #TempApprovedbyUser WHERE DesignationName = @ApprovedBy1DesignationName)

	IF NOT EXISTS ( SELECT 1 FROM tblExpense WHERE ExpenseId = @pExpenseId )
	BEGIN
			
		DECLARE @pDocumentNo numeric(18,0)= 0

		SELECT @pDocumentNo = ISNULL(MAX(DocumentNo),0) + 1
		FROM tblExpense WITH(NOLOCK)

		-- Insert statements for procedure here  
		INSERT INTO tblExpense
		(
			  UserId
			, ExpenseDate
			, CityId
			, ExpenseTypeId
			, ControlModeId
			, VehicleTypeId
			, EligibleAmount
			, MapKm
			, ExpenseAmount
			, ActualKm
			, Remarks
			, DocumentPath
			, CreateBy
			, CreateDateTime
			, StatusId 		
			, ExpenseApprovedByFirst		
			, ExpenseApprovedBySecond			
			, TripId
			, CommandId
			, AttendanceId
			, CompanyMasterId
			, BranchMasterId
			, DivisionMasterId
			, FilePath1
			, FilePath2
			, FilePath3
			, FilePath4
			, DocumentNo
			, CategoryMasterId
		)
		VALUES
		(
			  @pUserId
			, @pExpenseDate
			, @pCityId
			, @pExpenseTypeId
			, @pControlModeId
			, @pVehicleTypeId
			, @pEligibleAmount
			, @pMapKm
			, @pExpenseAmount
			, @pActualKm
			, @pRemarks
			, @pDocumentPath
			, @pUserId
			, GETDATE()
			, @pStatusId
			, @AuthorisedBy1UserId
			, @AuthorisedBy2UserId		
			, @pTripId
			, 1
			, @iAttendanceId
			, @pCompanyMasterId
			, @pBranchMasterId
			, @pDivisionMasterId
			, @pFilePath1
			, @pFilePath2
			, @pFilePath3
			, @pFilePath4
			, @pDocumentNo
			, @pCategoryMasterId
		)

		SET @pReturnValue = @@IDENTITY

	END
	ELSE
	BEGIN

	    IF NOT EXISTS (SELECT 1 FROM tblExpense WITH (NOLOCK) WHERE ExpenseID = @pExpenseID AND IsExpenseApproved IS NULL)		
		BEGIN

			RAISERROR('Expense can''t be updated as its approved by the authority',16,2);

		END

		IF @pDocumentPath = ''
		BEGIN

			Update tblExpense 
			SET ExpenseAmount = @pExpenseAmount
				, IsUpdated = 1
				, UpdateBy = @pUserId
				, UpdateDateTime = GETDATE()
				, CommandId = 3
				, Remarks = @pRemarks
				, ExpenseApprovedByFirst = @AuthorisedBy1UserId
				, ExpenseApprovedByFirstAmount = 0
				, ExpenseApprovedByFirstStatusId = 0
				, ExpenseApprovedByFirstDateTime = null
				, ExpenseApprovedByFirstRemarks = @AuthorisedBy1Remarks
				, ExpenseApprovedBySecond = @AuthorisedBy2UserId
				, ExpenseApprovedBySecondAmount = 0
				, ExpenseApprovedBySecondStatusId = 0
				, ExpenseApprovedBySecondDateTime = null
				, ExpenseApprovedBySecondRemarks = @AuthorisedBy2Remarks
				,FilePath1=@pFilePath1
				,FilePath2=@pFilePath2
				,FilePath3=@pFilePath3
				,FilePath4=@pFilePath4
			WHERE ExpenseID = @pExpenseID

		END
		ELSE
		BEGIN

			Update tblExpense 
			SET DocumentPath = @pDocumentPath
				, ExpenseAmount = @pExpenseAmount
				, IsUpdated = 1
				, UpdateBy = @pUserId
				, UpdateDateTime = GETDATE()
				, CommandId = 3
				, Remarks = @pRemarks
			WHERE ExpenseID = @pExpenseID

		END

	   SET @pReturnValue = @pExpenseId

	END


	IF OBJECT_ID('tempdb.dbo.#TempApprovedbyUser','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempApprovedbyUser

	END

	If (Select Top 1 Isnull(InsertERPDayReportEntry,0) From AppSettings)=1 
	Begin

		Exec ETSSP_ERPDayReport_InsertUpdate @pExpenseId

	End

	RETURN @pReturnValue

END
GO

-- --- dbo.spInquiryEntryList_Get.sql ---
CREATE OR ALTER PROCEDURE [dbo].[spInquiryEntryList_Get] 
(
	@pInquiryId int = 0,  
	@pUserId INT = 0,
	@pAccountMasterId numeric (18,0) = 0,
	@pStartDate Date = NULL,
	@pEndDate Date = NULL,
	@pParameterString varchar(1000) = ''
)
AS  
BEGIN  

	SET NOCOUNT ON;  
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	DECLARE @pAllowDelete bit = 0,
	@pAllowEdit bit = 0

	IF ( @pUserId > 0)
	BEGIN

		IF EXISTS (SELECT 1 FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 212
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId
		)
		BEGIN

			SELECT 
				@pAllowEdit = URD.AllowEdit,
				@pAllowDelete = URD.AllowDelete
			FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 212
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId

		END

	END

	SET @pEndDate = DATEADD(DAY,1,@pEndDate)

	SELECT 
		O.InquiryId
		, FORMAT(CAST(O.InquiryDate AS DATE), 'dd/MM/yyyy') AS InquiryDate
		, O.AccountMasterId
		, AM.AccountName 
		, AM.CityId
		, CT.CityName+', '+SM.StateName+', '+CM.CountryName as CityName
		, O.CategoryMasterId
		, CTM.CategoryName
		, O.InquiryMode
		, OD.Amount AS InquiryAmount
		, O.StatusId AS InquiryStatusId
		, (CASE WHEN O.StatusId=0 THEN 'Raised' WHEN  O.StatusId=1 THEN 'Pending' WHEN  O.StatusId=2 THEN 'Completed' ELSE 'Other' END) AS InquiryStatusName
		, (UM.FirstName + ' ' + UM.LastName) AS UserName
		,O.BranchMasterId
		,ISNULL(BM.BranchName,'') AS BranchName
		,O.DocumentNo
		,CAST(@pAllowEdit as BIT) AllowEdit
		,CAST(@pAllowDelete as BIT) AllowDelete
		,'' AS Status
	FROM tblInquiry O WITH (NOLOCK)
	INNER JOIN 
	(	
		SELECT InquiryId,SUM(Amount) AS Amount 
		FROM tblInquiryDetails 
		WHERE IsActive=1 
		GROUP BY InquiryId
	) AS OD 
	ON O.InquiryId=OD.InquiryId
	AND (@pInquiryId = 0 OR O.InquiryId = @pInquiryId)
	AND (@pUserId = 0 OR O.CreateBy = @pUserId)
	AND (@pAccountMasterId = 0 OR O.AccountMasterId = @pAccountMasterId)
	AND (@pStartDate IS NULL OR CONVERT(DATE,O.InquiryDate) BETWEEN @pStartDate AND @pEndDate )
	AND O.IsActive=1
	INNER JOIN tblAccountMaster AM 
	on O.AccountMasterId=AM.AccountMasterId
	INNER JOIN tblUsers UM WITH (NOLOCK) 
	ON UM.UserId = O.CreateBy
	INNER JOIN tblCityMaster CT WITH (NOLOCK) 
	ON CT.CityId = AM.CityId
	INNER JOIN tblStateMaster SM WITH (NOLOCK) 
	ON CT.StateID = SM.StateID
	INNER JOIN tblCountryMaster CM WITH (NOLOCK) 
	ON SM.CountryID = CM.CountryID
	INNER JOIN tblCategoryMaster CTM 
	ON O.CategoryMasterId = CTM.CategoryMasterId
	LEFT JOIN tblBranchMaster BM  With (Nolock) 
	ON O.BranchMasterId=BM.BranchMasterId	
	ORDER BY O.InquiryId DESC

END
GO

-- --- dbo.spInquiryList_Get.sql ---
-- exec spInquiryList_Get 30723
CREATE OR ALTER PROCEDURE [dbo].[spInquiryList_Get]
(
	-- Add the parameters for the stored procedure here  
	@pInquiryId INT = 0 OUTPUT,
	@pUserId INT = 0,
	@pAccountMasterId NUMERIC (18,0) = 0,
	@pStartDate DATE = NULL,
	@pEndDate DATE = NULL,
	@pParameterString VARCHAR(1000) = ''
)
AS
BEGIN

	SET NOCOUNT ON;

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pEndDate = DATEADD(DAY,1,@pEndDate)

	DECLARE @isAllowAdd BIT = 0

	SET @isAllowAdd = isnull((select top 1 AllowAdd 
                    from tblUsers UM
                    inner join UserRoleDetails URD
                    on URD.UserRoleId = UM.RoleId
                    and UM.UserId = @pUserId
                    and URD.FormId = 213
                    inner join MenuMaster MM
                    on MM.FormId = URD.FormId
                  ), 0)

	DECLARE @pAllowDelete bit = 0,
	@pAllowEdit bit = 0

	IF ( @pUserId > 0)
	BEGIN

		IF EXISTS (SELECT 1 FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 212
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId
		)
		BEGIN

			SELECT 
				@pAllowEdit = URD.AllowEdit,
				@pAllowDelete = URD.AllowDelete
			FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 212
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId

		END

	END

	SELECT
		O.InquiryId
		,FORMAT(CAST(O.InquiryDate AS DATE), 'dd/MM/yyyy') AS InquiryDate
		,O.AccountMasterId
		,AM.AccountName 
		,AM.CityId
		,CT.CityName + ', ' + SM.StateName + ', ' + CM.CountryName AS CityName
		,O.CategoryMasterId
		,CTM.CategoryName
		,O.InquiryMode
		,ISNULL(CTM1.CategoryName, '') AS InquiryModeName
		,OD.Amount AS InquiryAmount
		,O.Remarks
		,O.FilePath
		,O.StatusId AS InquiryStatusId
		,(CASE WHEN O.StatusId = 0 THEN 'Raised' WHEN O.StatusId = 1 THEN 'Pending' WHEN O.StatusId = 2 THEN 'Completed' ELSE 'Other' END) AS InquiryStatusName
		,(UM.FirstName + ' ' + UM.LastName) AS UserName
		,FORMAT (O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') AS CreateDateTime
		,O.DistributorAccountMasterId
		,AM1.AccountName AS DistributorAccountName
		,O.CompanyMasterId
		,O.BranchMasterId
		,O.DivisionMasterId
		,O.ModeOfCommunication
		,O.FilePath2
		,O.FilePath3
		,O.FilePath4
		,ISNULL(CM1.CompanyName, '') AS CompanyName
		,ISNULL(BM.BranchName, '') AS BranchName
		,ISNULL(DV.DivisionName, '') AS DivisionName
		,O.DocumentNo
		,CAST(@pAllowEdit AS BIT) AllowEdit
		,CAST(@pAllowDelete AS BIT) AllowDelete
		,'' AS Status       
		,OD.Quantity AS TotalQuantity
		,OD.ProductCount
		, '' AS StatusColor
		, CASE 
            WHEN OD.Quantity <> OD.PendingQuantity THEN 1
            ELSE 0
        END AS IsConverted
        ,@isAllowAdd AS IsQuotationAdd
	FROM tblInquiry O WITH (NOLOCK)
	INNER JOIN (
				SELECT
					InquiryId,
					SUM(Amount) AS Amount,
					SUM(Quantity) AS Quantity,
					COUNT(*) AS ProductCount,
					SUM(PendingQuantity) AS PendingQuantity
				FROM tblInquiryDetails 
				WHERE IsActive = 1 
				GROUP BY InquiryId
	) AS OD
	ON O.InquiryId = OD.InquiryId
	AND (@pInquiryId = 0 OR O.InquiryId = @pInquiryId)
	AND (@pUserId = 0 OR O.CreateBy = @pUserId)
	AND (@pAccountMasterId = 0 OR O.AccountMasterId = @pAccountMasterId)
	AND (@pStartDate IS NULL OR CONVERT(DATE,O.InquiryDate) BETWEEN @pStartDate AND @pEndDate )
	AND O.IsActive = 1
	INNER JOIN tblAccountMaster AM 
	on O.AccountMasterId = AM.AccountMasterId
	INNER JOIN tblUsers UM WITH(NOLOCK)
	ON UM.UserId = O.CreateBy
	INNER JOIN tblCityMaster CT WITH(NOLOCK)
	ON CT.CityId = AM.CityId
	INNER JOIN tblStateMaster SM WITH(NOLOCK)
	ON CT.StateID = SM.StateID
	INNER JOIN tblCountryMaster CM WITH(NOLOCK)
	ON SM.CountryID = CM.CountryID
	INNER JOIN tblCategoryMaster CTM
	ON O.CategoryMasterId = CTM.CategoryMasterId
	LEFT JOIN tblCategoryMaster CTM1
	ON O.InquiryMode = CTM1.CategoryMasterId
	LEFT JOIN tblAccountMaster AM1
	ON O.DistributorAccountMasterId = AM1.AccountMasterId
	LEFT JOIN tblDivisionMaster DV WITH(NOLOCK)
	ON O.DivisionMasterId = DV.DivisionMasterId
	LEFT JOIN tblCompanyMaster CM1 WITH(NOLOCK)
	ON O.CompanyMasterId = CM1.CompanyMasterId
	LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
	ON O.BranchMasterId = BM.BranchMasterId
	ORDER BY O.InquiryId DESC

END
GO

-- --- dbo.spLeaveApplicationEntryDetails.sql ---
CREATE OR ALTER PROCEDURE spLeaveApplicationEntryDetails  
(
	@pLeaveApplicationId int = 0,  
	@pUserId INT = 0,	
	@pParameterString varchar(1000) = ''
)
AS  
BEGIN  
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	DECLARE @leaveTypeDropdownMasterId numeric(18, 0) = 0			
	
	SET @leaveTypeDropdownMasterId= ISNULL(( SELECT DropdownMasterId
									FROM DropDownMaster 
									WHERE DropdownName = 'LeaveType'), 0)

	
	DECLARE @pAllowDelete bit = 0,
	@pAllowEdit bit = 0

	IF ( @pUserId > 0)
	BEGIN

		IF EXISTS (SELECT 1 FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 210
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId
		)
		BEGIN

			SELECT 
				@pAllowEdit = URD.AllowEdit,
				@pAllowDelete = URD.AllowDelete
			FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 210
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId

		END

	END
	
	SELECT 
	Distinct 
		  LA.LeaveApplicationId
		, LA.UserId
		, UM.FirstName+' '+UM.LastName as UserName
		, Format(Cast(LA.LeaveApplicationDate As Date), 'MM/dd/yyyy') As LeaveApplicationDate
		, LA.CategoryMasterId
		, CM.CategoryName as CategoryName
		, Format(Cast(LA.LeaveFromDate As Date), 'MM/dd/yyyy') as LeaveFromDate
		, Format(Cast(LA.LeaveToDate As Date), 'MM/dd/yyyy') as LeaveToDate
		, LA.IsHalfDayLeave
		, LA.LeaveReason
		, LA.ReportingToUserId
		, UM1.FirstName+' '+UM1.LastName as ReportingToUserName
		, FORMAT (LA.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
		, LA.LeaveApprovalStatus
		, (Case When LA.LeaveApprovalStatus=1 Then 'Raised' When LA.LeaveApprovalStatus=2 Then 'Approved' When LA.LeaveApprovalStatus=3 Then 'Rejected' end) as LeaveApprovalStatusName
		, Format(LA.LeaveApprovalDateTime, 'dd/MM/yyyy hh:mm:ss tt') As LeaveApprovalDateTime
		, Isnull(LA.LeaveApprovalRemarks,'') as LeaveApprovalRemarks
		, (Case When LA.IsHalfDayLeave=1 then 0.5 Else DATEDIFF(day,LeaveFromDate,LeaveToDate) end) as TotalLeaveDays
		, LA.DocumentNo
		,ISNULL(CM1.CompanyName,'') AS CompanyName
		,ISNULL(BM.BranchName,'') AS BranchName
		,ISNULL(DV.DivisionName,'') AS DivisionName
		,CAST(@pAllowEdit as BIT) AllowEdit
		,CAST(@pAllowDelete as BIT) AllowDelete
		,'' AS Status
		, LA.CompanyMasterId
		, LA.BranchMasterId
		, LA.DivisionMasterId
		,ISNULL(DMD.DropdownValue,'') AS LeaveTypeName
		,ISNULL(LA.DDMLeaveTypeId,'') AS DDMLeaveTypeId
	FROM tblLeaveApplication LA WITH (NOLOCK)
	INNER JOIN tblUsers UM WITH (NOLOCK) 
	ON UM.UserId = LA.UserId
	AND LA.LeaveApplicationId = @pLeaveApplicationId
	AND (@pUserId = 0 OR LA.UserId=@pUserId)
	AND LA.IsActive=1
	INNER JOIN tblCategoryMaster CM 
	ON CM.CategoryMasterId = LA.CategoryMasterId
	INNER JOIN tblUsers UM1 WITH (NOLOCK) 
	ON LA.ReportingToUserId=UM1.UserId
	LEFT JOIN tblDivisionMaster DV  With (Nolock) 
	ON LA.DivisionMasterId=DV.DivisionMasterId
	LEFT JOIN tblCompanyMaster CM1  With (Nolock) 
	ON LA.CompanyMasterId=CM1.CompanyMasterId
	LEFT JOIN tblBranchMaster BM  With (Nolock) 
	ON LA.BranchMasterId=BM.BranchMasterId
	LEFT JOIN DropdownMasterDetails DMD With (Nolock)				
	ON DMD.DropdownMasterId = @leaveTypeDropdownMasterId
	AND DMD.DropdownKeyId = LA.DDMLeaveTypeId
	ORDER BY LA.LeaveApplicationId DESC

END
GO

-- --- dbo.spLeaveApplicationEntry_ListAll.sql ---
CREATE OR ALTER PROCEDURE [dbo].[spLeaveApplicationEntry_ListAll]  
(
	@pLeaveApplicationId int = 0,  
	@pUserId INT = 1,
	@pLeaveApprovalStatus SMALLINT = 0,
	@pStartDate Date = null,
	@pEndDate Date = null,
	@pParameterString varchar(1000) = ''
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	DECLARE @pAllowDelete bit = 0,
	@pAllowEdit bit = 0

	IF ( @pUserId > 0)
	BEGIN

		IF EXISTS (SELECT 1 FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 210
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId
		)
		BEGIN

			SELECT 
				@pAllowEdit = URD.AllowEdit,
				@pAllowDelete = URD.AllowDelete
			FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 210
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId

		END

	END

	SELECT DISTINCT 
		  LA.LeaveApplicationId
		, LA.UserId
		, UM.FirstName+' '+UM.LastName as UserName
		, Format(Cast(LA.LeaveApplicationDate As Date), 'MM/dd/yyyy') As LeaveApplicationDate
		, LA.CategoryMasterId
		, CM.CategoryName as CategoryName
		, Format(Cast(LA.LeaveFromDate As Date), 'MM/dd/yyyy') as LeaveFromDate
		, Format(Cast(LA.LeaveToDate As Date), 'MM/dd/yyyy') as LeaveToDate
		, LA.LeaveApprovalStatus
		, (Case When LA.LeaveApprovalStatus=1 Then 'Raised' When LA.LeaveApprovalStatus=2 Then 'Approved' When LA.LeaveApprovalStatus=3 Then 'Rejected' end) as LeaveApprovalStatusName
		, (Case When LA.IsHalfDayLeave = 1 then 0.5 Else DATEDIFF(day,LeaveFromDate,LeaveToDate) end) as TotalLeaveDays
		, LA.DocumentNo
		, ISNULL(BM.BranchName, '') AS BranchName
		, CAST(@pAllowEdit as BIT) AllowEdit
		, CAST(@pAllowDelete as BIT) AllowDelete
		, '' AS Status
		,LA.DDMLeaveTypeId
		,CM1.CategoryName as LeaveTypeName
	FROM tblLeaveApplication LA WITH (NOLOCK)
	INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = LA.UserId
	AND (@pLeaveApplicationId = 0 OR LA.LeaveApplicationId = @pLeaveApplicationId)
	AND (@pUserId = 0 OR LA.UserId=@pUserId)
	AND (@pLeaveApprovalStatus = 0 OR LA.LeaveApprovalStatus = @pLeaveApprovalStatus)
	AND CONVERT(date, Convert(varchar(10), LA.LeaveApplicationDate, 120) ) >=@pStartDate and CONVERT(date, Convert(varchar(10), LA.LeaveApplicationDate, 120) )<=@pEndDate 
	AND LA.IsActive=1
	INNER JOIN tblCategoryMaster CM ON CM.CategoryMasterId = LA.CategoryMasterId
	INNER JOIN tblUsers UM1 WITH (NOLOCK) ON LA.ReportingToUserId=UM1.UserId	
	INNER JOIN tblCategoryMaster CM1 ON CM1.CategoryMasterId = LA.DDMLeaveTypeId
	LEFT JOIN tblBranchMaster BM  With (Nolock) 
	ON LA.BranchMasterId=BM.BranchMasterId
	ORDER BY LA.LeaveApplicationId DESC

END
GO

-- --- dbo.spQuotationEntry_ListAll.sql ---
CREATE OR ALTER PROCEDURE [dbo].[spQuotationEntry_ListAll]  
(  
	@pQuotationId int = 0 output,  
	@pUserId INT = 0,
	@pAccountMasterId numeric (18,0) = 0,
	@pStartDate Date = NULL,
	@pEndDate Date = NULL,
	@pParameterString varchar(1000) = ''
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	SET NOCOUNT ON;  
	
	DECLARE @pAllowDelete bit = 0,
	@pAllowEdit bit = 0

	IF ( @pUserId > 0)
	BEGIN

		IF EXISTS (SELECT 1 FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 213
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId
		)
		BEGIN

			SELECT 
				@pAllowEdit = URD.AllowEdit,
				@pAllowDelete = URD.AllowDelete
			FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 213
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId

		END

	END

	SET @pEndDate = DATEADD(Day,1,@pEndDate)

	SELECT 
		O.QuotationId
		, Format(Cast(O.QuotationDate As Date), 'dd/MM/yyyy') As QuotationDate
		, O.AccountMasterId
		, AM.AccountName 
		, AM.CityId
		, CT.CityName+', '+SM.StateName+', '+CM.CountryName as CityName
		, CTM.CategoryName
		, OD.Amount as QuotationAmount
		, O.StatusId as QuotationStatusId
		, (case When O.StatusId=0 Then 'Raised' When  O.StatusId=1 then 'Pending' When  O.StatusId=2 Then 'Completed' Else 'Other' end) as QuotationStatusName
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, FORMAT (O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
		,O.BranchMasterId
		,ISNULL(BM.BranchName,'') AS BranchName
		,O.DocumentNo
		,CAST(@pAllowEdit as BIT) AllowEdit
		,CAST(@pAllowDelete as BIT) AllowDelete
		,'' AS Status
	FROM tblQuotation O WITH (NOLOCK)
	INNER JOIN 
	(
		SELECT 
			QuotationId,
			Sum(Amount) as Amount 
		From tblQuotationDetails 
		WHERE IsActive=1 
		Group by QuotationId
	) AS OD 
	ON O.QuotationId = OD.QuotationId
	AND (@pQuotationId = 0 OR O.QuotationId = @pQuotationId)
	AND (@pUserId = 0 OR O.CreateBy = @pUserId)
	AND (@pAccountMasterId = 0 OR O.AccountMasterId = @pAccountMasterId)
	AND (@pStartDate is null OR Convert(date,O.QuotationDate) Between @pStartDate AND @pEndDate )
	AND O.IsActive=1
	AND O.AuthorisedBy1Status = 1
	AND O.AuthorisedBy2Status = 1
	INNER JOIN tblAccountMaster AM 
	ON O.AccountMasterId=AM.AccountMasterId
	INNER JOIN tblUsers UM WITH (NOLOCK) 
	ON UM.UserId = O.CreateBy
	INNER JOIN tblCityMaster CT WITH (NOLOCK) 
	ON CT.CityId = AM.CityId
	INNER JOIN tblStateMaster SM WITH (NOLOCK) 
	ON CT.StateID = SM.StateID
	INNER JOIN tblCountryMaster CM WITH (NOLOCK) 
	ON SM.CountryID = CM.CountryID
	INNER JOIN tblCategoryMaster CTM 
	ON O.CategoryMasterId = CTM.CategoryMasterId
	LEFT JOIN tblBranchMaster BM  With (Nolock) 
	ON O.BranchMasterId=BM.BranchMasterId	
	ORDER BY O.QuotationId DESC

END
GO

-- --- dbo.spQuotationList_Get.sql ---
-- exec spQuotationList_Get 30723
CREATE OR ALTER PROCEDURE spQuotationList_Get
(
	-- Add the parameters for the stored procedure here  
	@pQuotationId INT = 0 OUTPUT,
	@pUserId INT = 0,
	@pAccountMasterId NUMERIC(18,0) = 0,
	@pStartDate DATE = NULL,
	@pEndDate DATE = NULL,
	@pParameterString VARCHAR(1000) = '',
	@pIsFromApproval int = 0
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	SET @pEndDate = DATEADD(Day,1,@pEndDate)

	DECLARE @pAllowDelete bit = 0,
	@pAllowEdit bit = 0

	IF ( @pUserId > 0)
	BEGIN

		IF EXISTS (SELECT 1 FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 213
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId
		)
		BEGIN

			SELECT 
				@pAllowEdit = URD.AllowEdit,
				@pAllowDelete = URD.AllowDelete
			FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UR.UserRoleId = UM.RoleId
			AND UM.UserId = @pUserId
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = UR.UserRoleId
			AND URD.FormId = 213
			INNER JOIN MenuMaster MM
			ON MM.FormId = URD.FormId

		END

	END

	DECLARE @isAllowAdd BIT = 0

	SET @isAllowAdd = isnull((select top 1 AllowAdd 
                    from tblUsers UM
                    inner join UserRoleDetails URD
                    on URD.UserRoleId = UM.RoleId
                    and UM.UserId = @pUserId
                    and URD.FormId = 214
                    inner join MenuMaster MM
                    on MM.FormId = URD.FormId
                  ), 0)

	IF (@pIsFromApproval = 0)
	BEGIN

		SELECT
			O.QuotationId
			,FORMAT(CAST(O.QuotationDate AS DATE), 'dd/MM/yyyy') AS QuotationDate
			,O.AccountMasterId
			,AM.AccountName
			,AM.CityId
			,CT.CityName + ', ' + SM.StateName + ', ' + CM.CountryName AS CityName
			,O.CategoryMasterId
			,CTM.CategoryName
			,O.QuotationMode
			,CTM1.CategoryName AS QuotationModeName
			,OD.Amount AS QuotationAmount
			,O.Remarks
			,O.FilePath
			,O.StatusId AS QuotationStatusId
			,(CASE WHEN O.StatusId = 0 THEN 'Raised' WHEN O.StatusId = 1 THEN 'Pending' WHEN O.StatusId = 2 THEN 'Completed' ELSE 'Other' END) AS QuotationStatusName
			,(UM.FirstName + ' ' + UM.LastName) AS UserName
			,FORMAT(O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') AS CreateDateTime
			,O.DistributorAccountMasterId
			,AM1.AccountName AS DistributorAccountName
			,O.CompanyMasterId
			,O.BranchMasterId
			,O.DivisionMasterId
			,O.ModeOfCommunication
			,O.FilePath2
			,O.FilePath3
			,O.FilePath4
			,ISNULL(CM1.CompanyName,'') AS CompanyName
			,ISNULL(BM.BranchName,'') AS BranchName
			,ISNULL(DV.DivisionName,'') AS DivisionName
			,O.DocumentNo
			,CAST(@pAllowEdit AS BIT) AllowEdit
			,CAST(@pAllowDelete AS BIT) AllowDelete
			,'' AS Status
			,OD.Quantity AS TotalQuantity
			,OD.ProductCount
			,'' AS StatusColor
			, CASE 
				WHEN OD.Quantity <> OD.PendingQuantity THEN 1
				ELSE ( CASE WHEN ((O.AuthorisedBy1UserId = @pUserId AND O.AuthorisedBy1Status = 0 )
		OR (O.AuthorisedBy2UserId = @pUserId AND O.AuthorisedBy2Status = 0 AND O.AuthorisedBy1Status = 1 )) THEN 0 ELSE 1 END)
				END AS IsConverted
			,@isAllowAdd AS IsQuotationAdd
		FROM tblQuotation O WITH (NOLOCK)
		INNER JOIN
		(
			SELECT
				QuotationId,
				SUM(Amount) AS Amount,
				SUM(Quantity) AS Quantity,
				COUNT(*) AS ProductCount,
				SUM(PendingQuantity) AS PendingQuantity
			FROM tblQuotationDetails 
			WHERE IsActive = 1
			Group by QuotationId
		) AS OD
		ON O.QuotationId = OD.QuotationId
		AND (@pQuotationId = 0 OR O.QuotationId = @pQuotationId)
		AND (@pUserId = 0 OR O.CreateBy = @pUserId)
		AND (@pAccountMasterId = 0 OR O.AccountMasterId = @pAccountMasterId)
		AND (@pStartDate IS NULL OR CONVERT(DATE,O.QuotationDate) BETWEEN @pStartDate AND @pEndDate )
		AND O.IsActive = 1	
		INNER JOIN tblAccountMaster AM
		ON O.AccountMasterId = AM.AccountMasterId
		INNER JOIN tblUsers UM WITH(NOLOCK)
		ON UM.UserId = O.CreateBy
		INNER JOIN tblCityMaster CT WITH(NOLOCK)
		ON CT.CityId = AM.CityId
		INNER JOIN tblStateMaster SM WITH(NOLOCK)
		ON CT.StateID = SM.StateID
		INNER JOIN tblCountryMaster CM WITH(NOLOCK)
		ON SM.CountryID = CM.CountryID
		INNER JOIN tblCategoryMaster CTM
		ON O.CategoryMasterId = CTM.CategoryMasterId
		LEFT JOIN tblCategoryMaster CTM1
		ON O.QuotationMode = CTM1.CategoryMasterId
		LEFT JOIN tblAccountMaster AM1
		ON O.DistributorAccountMasterId = AM1.AccountMasterId
		LEFT JOIN tblDivisionMaster DV WITH(NOLOCK)
		ON O.DivisionMasterId = DV.DivisionMasterId
		LEFT JOIN tblCompanyMaster CM1 WITH(NOLOCK)
		ON O.CompanyMasterId = CM1.CompanyMasterId
		LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
		ON O.BranchMasterId = BM.BranchMasterId
		ORDER BY O.QuotationId DESC

	END
	ELSE
	BEGIN

		SELECT
			O.QuotationId
			,FORMAT(CAST(O.QuotationDate AS DATE), 'dd/MM/yyyy') AS QuotationDate
			,O.AccountMasterId
			,AM.AccountName
			,AM.CityId
			,CT.CityName + ', ' + SM.StateName + ', ' + CM.CountryName AS CityName
			,O.CategoryMasterId
			,CTM.CategoryName
			,O.QuotationMode
			,CTM1.CategoryName AS QuotationModeName
			,OD.Amount AS QuotationAmount
			,O.Remarks
			,O.FilePath
			,O.StatusId AS QuotationStatusId
			,(CASE WHEN O.StatusId = 0 THEN 'Raised' WHEN O.StatusId = 1 THEN 'Pending' WHEN O.StatusId = 2 THEN 'Completed' ELSE 'Other' END) AS QuotationStatusName
			,(UM.FirstName + ' ' + UM.LastName) AS UserName
			,FORMAT(O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') AS CreateDateTime
			,O.DistributorAccountMasterId
			,AM1.AccountName AS DistributorAccountName
			,O.CompanyMasterId
			,O.BranchMasterId
			,O.DivisionMasterId
			,O.ModeOfCommunication
			,O.FilePath2
			,O.FilePath3
			,O.FilePath4
			,ISNULL(CM1.CompanyName,'') AS CompanyName
			,ISNULL(BM.BranchName,'') AS BranchName
			,ISNULL(DV.DivisionName,'') AS DivisionName
			,O.DocumentNo
			,CAST(@pAllowEdit AS BIT) AllowEdit
			,CAST(@pAllowDelete AS BIT) AllowDelete
			,'' AS Status
			,OD.Quantity AS TotalQuantity
			,OD.ProductCount
			,'' AS StatusColor
			, CASE 
				WHEN OD.Quantity <> OD.PendingQuantity THEN 1
				ELSE ( CASE WHEN ((O.AuthorisedBy1UserId = @pUserId AND O.AuthorisedBy1Status = 0 )
		OR (O.AuthorisedBy2UserId = @pUserId AND O.AuthorisedBy2Status = 0 AND O.AuthorisedBy1Status = 1 )) THEN 0 ELSE 1 END)
				END AS IsConverted
			,@isAllowAdd AS IsQuotationAdd
		FROM tblQuotation O WITH (NOLOCK)
		INNER JOIN
		(
			SELECT
				QuotationId,
				SUM(Amount) AS Amount,
				SUM(Quantity) AS Quantity,
				COUNT(*) AS ProductCount,
				SUM(PendingQuantity) AS PendingQuantity
			FROM tblQuotationDetails 
			WHERE IsActive = 1
			Group by QuotationId
		) AS OD
		ON O.QuotationId = OD.QuotationId
		AND (@pQuotationId = 0 OR O.QuotationId = @pQuotationId)
		AND (@pUserId = 0 OR O.CreateBy = @pUserId)
		AND (@pAccountMasterId = 0 OR O.AccountMasterId = @pAccountMasterId)
		AND (@pStartDate IS NULL OR CONVERT(DATE,O.QuotationDate) BETWEEN @pStartDate AND @pEndDate )
		AND ((O.AuthorisedBy1UserId = @pUserId AND O.AuthorisedBy1Status = 0 )
		OR (O.AuthorisedBy2UserId = @pUserId AND O.AuthorisedBy2Status = 0 AND O.AuthorisedBy1Status = 1 ))
		AND O.IsActive = 1	
		INNER JOIN tblAccountMaster AM
		ON O.AccountMasterId = AM.AccountMasterId
		INNER JOIN tblUsers UM WITH(NOLOCK)
		ON UM.UserId = O.CreateBy
		INNER JOIN tblCityMaster CT WITH(NOLOCK)
		ON CT.CityId = AM.CityId
		INNER JOIN tblStateMaster SM WITH(NOLOCK)
		ON CT.StateID = SM.StateID
		INNER JOIN tblCountryMaster CM WITH(NOLOCK)
		ON SM.CountryID = CM.CountryID
		INNER JOIN tblCategoryMaster CTM
		ON O.CategoryMasterId = CTM.CategoryMasterId
		LEFT JOIN tblCategoryMaster CTM1
		ON O.QuotationMode = CTM1.CategoryMasterId
		LEFT JOIN tblAccountMaster AM1
		ON O.DistributorAccountMasterId = AM1.AccountMasterId
		LEFT JOIN tblDivisionMaster DV WITH(NOLOCK)
		ON O.DivisionMasterId = DV.DivisionMasterId
		LEFT JOIN tblCompanyMaster CM1 WITH(NOLOCK)
		ON O.CompanyMasterId = CM1.CompanyMasterId
		LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
		ON O.BranchMasterId = BM.BranchMasterId
		ORDER BY O.QuotationId DESC


	END
END
GO


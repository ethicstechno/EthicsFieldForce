IF OBJECT_ID('dbo.spAppSettings_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAppSettings_InsertUpdate];
GO

CREATE PROCEDURE spAppSettings_InsertUpdate
(
    @pSettingId NUMERIC(18,0),
    @pColorLogo VARCHAR(200),
    @pWhiteLogo VARCHAR(200),
    @pFeviconIcon VARCHAR(200),
    @pAppName VARCHAR(100),
    @pAddress VARCHAR(200),
    @pContactEmail VARCHAR(50),
    @pContactNo VARCHAR(15),
    @pGSTNo VARCHAR(20),
    @pLocationUpdateInterval TINYINT,
    @pTripLocationUpdateInterval TINYINT,
    @pIsActive BIT,
    @pUserId NUMERIC(18,0),
    @pExpenseBackDateDifference TINYINT,
    @pAboutUs NVARCHAR(max) = NULL,
    @pTermsAndConditions NVARCHAR(max) = NULL,
    @pPrivacyPolicy NVARCHAR(max) = NULL,
	@pAutoPunchOutFlag BIT,
	@pAutoPunchOutTime TIME,
	@pReturnValue NUMERIC (18,0) OUTPUT	
)

AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pReturnValue = 0

    IF @pSettingId IS NULL OR @pSettingId = 0
    BEGIN
        
        IF EXISTS (SELECT 1 FROM AppSettings WITH (NOLOCK))
        BEGIN
            RAISERROR('Only one entry allowed in settings', 16, 1);
            RETURN;  
        END
    END
		
	IF ISNULL(@pSettingId,0) = 0
	BEGIN	

		INSERT INTO [dbo].[AppSettings]
		(		   
            ColorLogo,
            WhiteLogo,
            FeviconIcon,
            AppName,
            Address,
            ContactEmail,
            ContactNo,
            GSTNo,
            LocationUpdateInterval,
            TripLocationUpdateInterval,
            IsActive,
            CommandId,
            CreateBy,
            CreateDateTime,
            ExpenseBackDateDifference,
			AutoPunchOutFlag,
			AutoPunchOutTime 
		)
		VALUES
		(			
            @pColorLogo,
            @pWhiteLogo,
            @pFeviconIcon,
            @pAppName,
            @pAddress,
            @pContactEmail,
            @pContactNo,
            @pGSTNo,
            @pLocationUpdateInterval,
            @pTripLocationUpdateInterval,
            1,
            1,
            @pUserId,
            GETDATE(),
            @pExpenseBackDateDifference,
			@pAutoPunchOutFlag,
			@pAutoPunchOutTime
		)

		SET @pSettingId = SCOPE_IDENTITY()
		SET @pReturnValue = @pSettingId

	END
	ELSE
	BEGIN
	  UPDATE AppSettings
        SET 
            ColorLogo = @pColorLogo,
            WhiteLogo = @pWhiteLogo,
            FeviconIcon = @pFeviconIcon,
            AppName = @pAppName,
            Address = @pAddress,
            ContactEmail = @pContactEmail,
            ContactNo = @pContactNo,
            GSTNo = @pGSTNo,
            LocationUpdateInterval = @pLocationUpdateInterval,
            TripLocationUpdateInterval = @pTripLocationUpdateInterval,
            ExpenseBackDateDifference = @pExpenseBackDateDifference,
            IsActive = 1,
            CommandId = 2,
            UpdateBy = @pUserId,
            UpdateDateTime = GETDATE(),
			AutoPunchOutFlag = @pAutoPunchOutFlag,
			AutoPunchOutTime = @pAutoPunchOutTime
        WHERE SettingId = @pSettingId;

		SET @pReturnValue = @pSettingId

	END

	IF EXISTS(SELECT 1 FROM  tblDynamicPageMaster WHERE DynamicPageName = 'About Us')
	BEGIN 
		 UPDATE tblDynamicPageMaster
		SET DynamicPageContent = @pAboutUs,
		CommandID=2,
		UpdateBy= @pUserId,
		UpdateDateTime = GETDATE()
        WHERE  DynamicPageName = 'About Us'
		--and DynamicPageID = 1; -- About Us

	END
	ELSE
	BEGIN
			INSERT INTO tblDynamicPageMaster (DynamicPageName,DynamicPageContent,IsActive,IsDeleted,CommandID,CreateBy,CreateDateTime,UpdateBy,UpdateDateTime,DeleteBy,DeleteDateTime)
            VALUES ('About Us', @pAboutUs,1,0,1,@pUserId,GETDATE(),0,'',0,'');
	END

	IF EXISTS(SELECT 1 FROM  tblDynamicPageMaster WHERE DynamicPageName = 'Terms & Conditions')
	BEGIN 
		 UPDATE tblDynamicPageMaster
		SET DynamicPageContent = @pTermsAndConditions,
		CommandID=2,
		UpdateBy= @pUserId,
		UpdateDateTime = GETDATE()
        WHERE  DynamicPageName = 'Terms & Conditions'
		--and DynamicPageID = 1; -- About Us

	END
	ELSE
	BEGIN
			INSERT INTO tblDynamicPageMaster (DynamicPageName,DynamicPageContent,IsActive,IsDeleted,CommandID,CreateBy,CreateDateTime,UpdateBy,UpdateDateTime,DeleteBy,DeleteDateTime)
            VALUES ('Terms & Conditions', @pTermsAndConditions,1,0,1,@pUserId,GETDATE(),0,'',0,'');
	END

	IF EXISTS(SELECT 1 FROM  tblDynamicPageMaster WHERE DynamicPageName = 'Privacy & Policy')
	BEGIN 
		 UPDATE tblDynamicPageMaster
		SET DynamicPageContent = @pPrivacyPolicy,
		CommandID=2,
		UpdateBy= @pUserId,
		UpdateDateTime = GETDATE()
        WHERE  DynamicPageName = 'Privacy & Policy'
		--and DynamicPageID = 1; -- About Us

	END
	ELSE
	BEGIN
			INSERT INTO tblDynamicPageMaster (DynamicPageName,DynamicPageContent,IsActive,IsDeleted,CommandID,CreateBy,CreateDateTime,UpdateBy,UpdateDateTime,DeleteBy,DeleteDateTime)
            VALUES ('Privacy & Policy', @pPrivacyPolicy,1,0,1,@pUserId,GETDATE(),0,'',0,'');
	END

	RETURN @pReturnValue

END
GO

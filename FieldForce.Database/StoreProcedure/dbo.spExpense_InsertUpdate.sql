IF OBJECT_ID('dbo.spExpense_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spExpense_InsertUpdate];
GO

CREATE PROCEDURE spExpense_InsertUpdate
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
	,@pSourceFormId bigint = 207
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
			, SourceFormId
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
			, @pSourceFormId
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

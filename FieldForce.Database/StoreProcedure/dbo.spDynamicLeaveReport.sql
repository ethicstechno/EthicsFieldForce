IF OBJECT_ID('dbo.spDynamicLeaveReport', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDynamicLeaveReport];
GO

CREATE PROCEDURE [dbo].[spDynamicLeaveReport] 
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

	CREATE TABLE #TempTeamUser
	(
		UserId int
		,ReportingToId int
		,DesignationName varchar (50)
		,Level int
	)

	INSERT INTO #TempTeamUser ( UserId, ReportingToId, DesignationName, Level)
	Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId
	
	DECLARE @Position INT = 0,
		@Piece NVARCHAR(MAX) = '', 
		@StartIndex INT = 0,
		@NEWcriteria varchar(max)= '', 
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
		ELSE IF (RTRIM(LTRIM(@Piece)) != '')
		BEGIN

			SET @NEWcriteria = @NEWcriteria + ' AND ' + RTRIM(LTRIM(@Piece))

		END

		SET @StartIndex = @StartIndex + 1;

	END 
	
	DECLARE @SQLQuery VARCHAR(MAX) = ''
	
	DECLARE @leaveTypeDropdownMasterId numeric(18, 0) = 0

	SET @leaveTypeDropdownMasterId= ISNULL(( SELECT DropdownMasterId
								FROM DropDownMaster 
								WHERE DropdownName = 'LeaveType'), 0)

	Set @SQLQuery='
		SELECT 
			upper(UM.FirstName+'' ''+UM.LastName) as UserName
			,Convert(varchar(10),EM.LeaveApplicationDate,103) as LeaveApplicationDate
			,CTM.CategoryName as LeaveType
			,Convert(varchar(10),EM.LeaveFromDate,103) as LeaveFromDate
			,Convert(varchar(10),EM.LeaveToDate,103) as LeaveToDate
			,(Case When EM.IsHalfDayLeave=1 Then 0.5 else DATEDIFF(Day,EM.LeaveFromDate,EM.LeaveToDate)+1 end) as LeaveDays
			,EM.LeaveReason
			,EM.LeaveApprovalRemarks
			,upper(UM1.FirstName+'' ''+UM1.LastName) as ReportingToUserName
			,(Case When EM.LeaveApprovalStatus=1 Then ''Applied'' When EM.LeaveApprovalStatus=2 Then ''Approved'' When EM.LeaveApprovalStatus=3 Then ''Rejected'' end) as LeaveStatus
			,EM.LeaveApprovalRemarks
			,ISNULL(DMD.DropdownValue,'') AS LeaveTypeName
			,ISNULL(LA.DDMLeaveTypeId,'') AS DDMLeaveTypeId,
			'''' As ParameterString
		FROM tblLeaveApplication EM
		LEFT JOIN tblUsers UM 
		ON EM.UserId=UM.UserId
		LEFT JOIN tblUsers UM1 
		ON EM.ReportingToUserId=UM1.UserId
		LEFT JOIN tblCategoryMaster CTM 
		ON EM.CategoryMasterId=CTM.CategoryMasterId 
		LEFT JOIN DropdownMasterDetails DMD With (Nolock)				
		ON DMD.DropdownMasterId = ' + CONVERT(VARCHAR(20), @leaveTypeDropdownMasterId) + '
		AND DMD.DropdownKeyId = EM.DDMLeaveTypeId
		WHERE 1 = 1 '  

	IF( @NEWcriteria <> '')
	BEGIN

		SET @SQLQuery = @SQLQuery + @NEWcriteria

	END

	IF( @pUserId > 0)
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND EM.UserId IN (SELECT UserId FROM #TempTeamUser) '

	END

		
	SET @SQLQuery = @SQLQuery +' ORDER BY upper(UM.FirstName+'' ''+UM.LastName),EM.LeaveApplicationDate';

	print (@SQLQuery)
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

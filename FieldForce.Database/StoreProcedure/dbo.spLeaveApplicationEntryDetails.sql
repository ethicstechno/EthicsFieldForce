IF OBJECT_ID('dbo.spLeaveApplicationEntryDetails', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spLeaveApplicationEntryDetails];
GO

CREATE PROCEDURE spLeaveApplicationEntryDetails  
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

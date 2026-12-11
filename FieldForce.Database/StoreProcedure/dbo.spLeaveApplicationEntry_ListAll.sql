IF OBJECT_ID('dbo.spLeaveApplicationEntry_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spLeaveApplicationEntry_ListAll];
GO

CREATE PROCEDURE [dbo].[spLeaveApplicationEntry_ListAll]  
(
	@pLeaveApplicationId int = 0,  
	@pUserId INT = 1,
	@pLeaveApprovalStatus SMALLINT = 0,
	@pStartDate Date = null,
	@pEndDate Date = null,
	@pParameterString varchar(1000) = '',
	@pSourceFormId BIGINT = 0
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
	LEFT JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = LA.UserId
	LEFT JOIN tblCategoryMaster CM ON CM.CategoryMasterId = LA.CategoryMasterId
	LEFT JOIN tblUsers UM1 WITH (NOLOCK) ON LA.ReportingToUserId=UM1.UserId	
	LEFT JOIN tblCategoryMaster CM1 ON CM1.CategoryMasterId = LA.DDMLeaveTypeId
	LEFT JOIN tblBranchMaster BM  With (Nolock) 
	ON LA.BranchMasterId=BM.BranchMasterId
	WHERE (@pLeaveApplicationId = 0 OR LA.LeaveApplicationId = @pLeaveApplicationId)
	AND (@pUserId = 0 OR LA.UserId=@pUserId)
	AND (@pLeaveApprovalStatus = 0 OR LA.LeaveApprovalStatus = @pLeaveApprovalStatus)
	AND (@pStartDate IS NULL OR CONVERT(date, Convert(varchar(10), LA.LeaveApplicationDate, 120)) >= @pStartDate)
	AND (@pEndDate IS NULL OR CONVERT(date, Convert(varchar(10), LA.LeaveApplicationDate, 120)) <= @pEndDate)
	AND LA.IsActive=1
	AND (@pSourceFormId = 0 OR LA.SourceFormId = @pSourceFormId)
	ORDER BY LA.LeaveApplicationId DESC

END
GO

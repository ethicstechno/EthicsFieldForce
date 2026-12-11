IF OBJECT_ID('dbo.spExpenseEntryDetails', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spExpenseEntryDetails];
GO

CREATE PROCEDURE [dbo].[spExpenseEntryDetails]
(
	-- Add the parameters for the stored procedure here  
	@pExpenseId int = 0,  
	@pUserId INT = 0,	
	@pParameterString VARCHAR(1000) = '',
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
		, ISNULL(CCM.CityCategoryId, 0) AS CityCategoryId
		, EM.VehicleTypeId
		, EM.EligibleAmount
		, EM.MapKm
		, EM.ExpenseAmount
		, EM.ActualKm
		, EM.Remarks
		, EM.DocumentPath
		, ISNULL(ETM.ExpenseStatusName, '') AS ExpenseStatusName
		, Format(Cast(EM.ExpenseDate As Date), 'dd/MM/yyyy') As ExpenseDate
		, Case WHEN EM.IsExpenseApproved = 1 THEN 'Approved' ELSE 'In Progress' END As ExpenseFinalApprovedStatus
		, Case WHEN EM.IsExpenseRejected = 1 THEN 'Rejected' ELSE 'In Progress' END As ExpenseFinalRejectedStatus
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, FORMAT (EM.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
		, Format(ExpenseApprovedByFirstDateTime, 'dd/MM/yyyy hh:mm:ss tt') As ExpenseApprovedDateFirst
		, ISNULL(ETPM.ExpenseTypeName, '') AS ExpenseTypeName
		, ISNULL(VTM.VehicleTypeName, '') AS VehicleTypeName
		, ISNULL(CMM.ControlModeName, '') AS ControlModeName
		, ISNULL(CM.CityName, '') AS CityName
		, ISNULL(CCM.CityCategoryName, '') AS CityCategoryName
		, (Case When ISNULL(CMM.ControlModeName, '')='Fixed Per KM' then ISNULL(EM.AttendanceID,0) else 0 end) As AttendanceId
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
	LEFT JOIN tblExpenseStatusMaster ETM WITH (NOLOCK) 
		ON ETM.ExpenseStatusID = EM.StatusId
	LEFT JOIN tblCityMaster CM WITH (NOLOCK)
		ON CM.CityID = EM.CityID
	LEFT JOIN tblCityCategoryMaster CCM WITH (NOLOCK)
		ON CCM.CityCategoryId = CM.CityCategoryId
	LEFT JOIN tblExpenseTypeMaster ETPM WITH (NOLOCK)
		ON ETPM.ExpenseTypeId = EM.ExpenseTypeId
	LEFT JOIN tblControlModeMaster CMM WITH (NOLOCK)
		ON CMM.ControlModeId = EM.ControlModeId
	LEFT JOIN tblVehicleTypeMaster VTM WITH (NOLOCK)
		ON VTM.VehicleTypeId = EM.VehicleTypeId
	LEFT JOIN tblDivisionMaster DV WITH (Nolock) 
		ON EM.DivisionMasterId=DV.DivisionMasterId
	LEFT JOIN tblCompanyMaster CM1 WITH (Nolock) 
		ON EM.CompanyMasterId=CM1.CompanyMasterId
	LEFT JOIN tblBranchMaster BM WITH (Nolock) 
		ON EM.BranchMasterId=BM.BranchMasterId
	LEFT JOIN tblCategoryMaster CM3 WITH (Nolock) 
		ON EM.CategoryMasterId = CM3.CategoryMasterId
	WHERE EM.ExpenseId = @pExpenseId
	  AND (@pUserId = 0 OR EM.UserId = @pUserId)
	  AND ISNULL(EM.IsDeleted, 0) = 0
	ORDER BY ExpenseId DESC
		
END
GO

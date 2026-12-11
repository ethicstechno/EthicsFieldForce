IF OBJECT_ID('dbo.spExpenseEntry_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spExpenseEntry_ListAll];
GO

CREATE PROCEDURE spExpenseEntry_ListAll
(
	-- Add the parameters for the stored procedure here  
	@pExpenseId INT = 0,
	@pUserId INT = 0,
	@pStatusId INT = 0,
	@pStartDate DATE = NULL,
	@pEndDate DATE = NULL,
	@pParameterString VARCHAR(1000) = '',
	@pSourceFormId BIGINT = 0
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
		LEFT JOIN tblUsers UM WITH(NOLOCK)
		ON UM.UserId = EM.UserId
		LEFT JOIN tblExpenseStatusMaster ETM WITH (NOLOCK)
		ON ETM.ExpenseStatusID = EM.StatusId
		LEFT JOIN tblCityMaster CM WITH (NOLOCK)
		ON CM.CityID = EM.CityID
		LEFT JOIN tblCityCategoryMaster CCM WITH (NOLOCK)
		ON CCM.CityCategoryId = CM.CityCategoryId
		LEFT JOIN tblExpenseTypeMaster ETPM WITH (NOLOCK)
		ON ETPM.ExpenseTypeId = EM.ExpenseTypeId
		LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
		ON EM.BranchMasterId = BM.BranchMasterId
		WHERE (@pExpenseId = 0 OR EM.ExpenseId = @pExpenseId)
		AND (@pUserId = 0 OR EM.UserId = @pUserId)
		AND (@pStatusId = 0 OR EM.StatusId = @pStatusId)
		AND (@pStartDate IS NULL OR CONVERT(DATE,EM.ExpenseDate) BETWEEN @pStartDate AND @pEndDate)
		AND ISNULL(EM.IsDeleted, 0) = 0
		AND (@pSourceFormId = 0 OR EM.SourceFormId = @pSourceFormId)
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
		LEFT JOIN tblUsers UM WITH(NOLOCK)
		ON UM.UserId = EM.UserId
		LEFT JOIN tblExpenseStatusMaster ETM WITH(NOLOCK)
		ON ETM.ExpenseStatusID = EM.StatusId
		LEFT JOIN tblCityMaster CM WITH(NOLOCK)
		ON CM.CityID = EM.CityID
		LEFT JOIN tblCityCategoryMaster CCM WITH(NOLOCK)
		ON CCM.CityCategoryId = CM.CityCategoryId
		LEFT JOIN tblExpenseTypeMaster ETPM WITH(NOLOCK)
		ON ETPM.ExpenseTypeId = EM.ExpenseTypeId
		LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
		ON EM.BranchMasterId = BM.BranchMasterId
		WHERE (@pExpenseId = 0 OR EM.ExpenseId = @pExpenseId)
		AND (@pUserId = 0 OR EM.UserId = @pUserId)
		AND (@pStatusId = 0 OR EM.StatusId = @pStatusId)
		AND CONVERT(DATE, EM.ExpenseDate) >= @pStartDate
		AND CONVERT(DATE, EM.ExpenseDate) < @pEndDate
		AND ISNULL(EM.IsDeleted, 0) = 0
		AND (@pSourceFormId = 0 OR EM.SourceFormId = @pSourceFormId)
		ORDER BY ExpenseId DESC

	END

END
GO

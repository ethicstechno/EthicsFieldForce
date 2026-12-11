IF OBJECT_ID('dbo.spVisitReportDetails', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spVisitReportDetails];
GO

CREATE PROCEDURE [dbo].[spVisitReportDetails]
(
	@pVisitId INT = 0,
	@pUserId int = 0,	
	@pParameterString varchar(1000) = '',
	@pSourceFormId BIGINT = 0
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	DECLARE  @stageDropdownMasterId numeric(18, 0) = 0
		, @visitTypeDropdownMasterId numeric(18, 0) = 0

	SET @stageDropdownMasterId= isnull(( SELECT DropdownMasterId
				FROM DropDownMaster 
				WHERE DropdownName = 'Stage'), 0)

	SET @visitTypeDropdownMasterId= isnull(( SELECT DropdownMasterId
				FROM DropDownMaster 
				WHERE DropdownName = 'VisitType'), 0)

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
		
	DECLARE @iRoleId SMALLINT
	SELECT @iRoleId = RoleID FROM tblUsers WHERE UserID = @pUserId
		
	SELECT 		
		VI.*
			, Isnull(AM.AccountName,'') as AccountName, CTM1.CategoryName
			, CT.CityName+', '+SM.StateName+', '+CM.CountryName as CityName
			, CTM.CategoryName as AccountCategoryName
			, AM.CreateBy as UserId
			, Format(Cast(VI.CreateDateTime As Date), 'dd/MM/yyyy') As VisitDate
			, CONVERT(VARCHAR(10), CAST(VI.CreateDateTime AS TIME), 0) As VisitTime
			, Format(Cast(VI.NextVisitDateTime As Date), 'dd/MM/yyyy') As NextVisitDate
			, CONVERT(VARCHAR(10), CAST(VI.NextVisitDateTime AS TIME), 0) As NextVisitTime
			,ISNULL(CM1.CompanyName,'') AS CompanyName
			,ISNULL(BM.BranchName,'') AS BranchName
			,ISNULL(DV.DivisionName,'') AS DivisionName
			,ISNULL(DMD.DropdownValue,'') AS DMDStageName
			,ISNULL(DMD1.DropdownValue,'') AS DMDVisitTypeName
			,ISNULL(VI.ArchitectName,'') AS ArchitectName -- Add Brijesh Vaddoriya (01/04/2026)
	FROM tblVisit VI 
	LEFT JOIN tblAccountMaster AM 
	ON VI.AccountMasterId = AM.AccountMasterId
	LEFT JOIN tblCityMaster CT WITH (NOLOCK) 
	ON CT.CityId = AM.CityId
	LEFT JOIN tblStateMaster SM WITH (NOLOCK) 
	ON CT.StateID = SM.StateID
	LEFT JOIN tblCountryMaster CM WITH (NOLOCK) 
	ON SM.CountryID = CM.CountryID
	LEFT JOIN tblCategoryMaster CTM  With (Nolock) 
	ON AM.CategoryMasterId=CTM.CategoryMasterId
	LEFT JOIN tblCategoryMaster CTM1  With (Nolock) 
	ON VI.CategoryMasterId=CTM1.CategoryMasterId	
	Left Join tblDivisionMaster DV  With (Nolock) on VI.DivisionMasterId=DV.DivisionMasterId
	Left Join tblCompanyMaster CM1  With (Nolock) on VI.CompanyMasterId=CM1.CompanyMasterId
	Left Join tblBranchMaster BM  With (Nolock) on VI.BranchMasterId=BM.BranchMasterId
	Left Join DropdownMasterDetails DMD With (Nolock)				
	ON DMD.DropdownMasterId = @stageDropdownMasterId 
	AND DMD.DropdownKeyId = VI.DDMStageId
	Left Join DropdownMasterDetails DMD1 With (Nolock)	
	ON DMD1.DropdownMasterId = @visitTypeDropdownMasterId 
	AND DMD1.DropdownKeyId = VI.DDMVisitTypeId
	WHERE   VI.VisitId = @pVisitId
	ORDER BY VI.VisitId DESC

END
GO

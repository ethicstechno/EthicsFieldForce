IF OBJECT_ID('dbo.spInquiryEntryList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spInquiryEntryList_Get];
GO

CREATE PROCEDURE [dbo].[spInquiryEntryList_Get] 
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

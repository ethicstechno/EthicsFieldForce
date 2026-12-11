IF OBJECT_ID('dbo.spQuotationEntry_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spQuotationEntry_ListAll];
GO

CREATE PROCEDURE [dbo].[spQuotationEntry_ListAll]  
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

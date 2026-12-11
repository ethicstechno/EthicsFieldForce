IF OBJECT_ID('dbo.spInquiryList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spInquiryList_Get];
GO

-- exec spInquiryList_Get 30723
CREATE PROCEDURE [dbo].[spInquiryList_Get]
(
	-- Add the parameters for the stored procedure here  
	@pInquiryId INT = 0 OUTPUT,
	@pUserId INT = 0,
	@pAccountMasterId NUMERIC (18,0) = 0,
	@pStartDate DATE = NULL,
	@pEndDate DATE = NULL,
	@pParameterString VARCHAR(1000) = '',
	@pSourceFormId BIGINT = 0
)
AS
BEGIN

	SET NOCOUNT ON;

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pEndDate = DATEADD(DAY,1,@pEndDate)

	DECLARE @isAllowAdd BIT = 0

	SET @isAllowAdd = isnull((select top 1 AllowAdd 
                    from tblUsers UM
                    inner join UserRoleDetails URD
                    on URD.UserRoleId = UM.RoleId
                    and UM.UserId = @pUserId
                    and URD.FormId = 213
                    inner join MenuMaster MM
                    on MM.FormId = URD.FormId
                  ), 0)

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

	SELECT
		O.InquiryId
		,FORMAT(CAST(O.InquiryDate AS DATE), 'dd/MM/yyyy') AS InquiryDate
		,O.AccountMasterId
		,AM.AccountName 
		,AM.CityId
		,CT.CityName + ', ' + SM.StateName + ', ' + CM.CountryName AS CityName
		,O.CategoryMasterId
		,CTM.CategoryName
		,O.InquiryMode
		,ISNULL(CTM1.CategoryName, '') AS InquiryModeName
		,OD.Amount AS InquiryAmount
		,O.Remarks
		,O.FilePath
		,O.StatusId AS InquiryStatusId
		,(CASE WHEN O.StatusId = 0 THEN 'Raised' WHEN O.StatusId = 1 THEN 'Pending' WHEN O.StatusId = 2 THEN 'Completed' ELSE 'Other' END) AS InquiryStatusName
		,(UM.FirstName + ' ' + UM.LastName) AS UserName
		,FORMAT (O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') AS CreateDateTime
		,O.DistributorAccountMasterId
		,AM1.AccountName AS DistributorAccountName
		,O.CompanyMasterId
		,O.BranchMasterId
		,O.DivisionMasterId
		,O.ModeOfCommunication
		,O.FilePath2
		,O.FilePath3
		,O.FilePath4
		,ISNULL(CM1.CompanyName, '') AS CompanyName
		,ISNULL(BM.BranchName, '') AS BranchName
		,ISNULL(DV.DivisionName, '') AS DivisionName
		,O.DocumentNo
		,CAST(@pAllowEdit AS BIT) AllowEdit
		,CAST(@pAllowDelete AS BIT) AllowDelete
		,'' AS Status       
		,OD.Quantity AS TotalQuantity
		,OD.ProductCount
		, '' AS StatusColor
		, CASE 
            WHEN OD.Quantity <> OD.PendingQuantity THEN 1
            ELSE 0
        END AS IsConverted
        ,@isAllowAdd AS IsQuotationAdd
	FROM tblInquiry O WITH (NOLOCK)
	INNER JOIN (
				SELECT
					InquiryId,
					SUM(Amount) AS Amount,
					SUM(Quantity) AS Quantity,
					COUNT(*) AS ProductCount,
					SUM(PendingQuantity) AS PendingQuantity
				FROM tblInquiryDetails 
				WHERE IsActive = 1 
				GROUP BY InquiryId
	) AS OD
	ON O.InquiryId = OD.InquiryId
	AND (@pInquiryId = 0 OR O.InquiryId = @pInquiryId)
	AND (@pUserId = 0 OR O.CreateBy = @pUserId)
	AND (@pAccountMasterId = 0 OR O.AccountMasterId = @pAccountMasterId)
	AND (@pStartDate IS NULL OR CONVERT(DATE,O.InquiryDate) BETWEEN @pStartDate AND @pEndDate )
	AND O.IsActive = 1
	AND (@pSourceFormId = 0 OR O.SourceFormId = @pSourceFormId)
	INNER JOIN tblAccountMaster AM 
	on O.AccountMasterId = AM.AccountMasterId
	INNER JOIN tblUsers UM WITH(NOLOCK)
	ON UM.UserId = O.CreateBy
	INNER JOIN tblCityMaster CT WITH(NOLOCK)
	ON CT.CityId = AM.CityId
	INNER JOIN tblStateMaster SM WITH(NOLOCK)
	ON CT.StateID = SM.StateID
	INNER JOIN tblCountryMaster CM WITH(NOLOCK)
	ON SM.CountryID = CM.CountryID
	INNER JOIN tblCategoryMaster CTM
	ON O.CategoryMasterId = CTM.CategoryMasterId
	LEFT JOIN tblCategoryMaster CTM1
	ON O.InquiryMode = CTM1.CategoryMasterId
	LEFT JOIN tblAccountMaster AM1
	ON O.DistributorAccountMasterId = AM1.AccountMasterId
	LEFT JOIN tblDivisionMaster DV WITH(NOLOCK)
	ON O.DivisionMasterId = DV.DivisionMasterId
	LEFT JOIN tblCompanyMaster CM1 WITH(NOLOCK)
	ON O.CompanyMasterId = CM1.CompanyMasterId
	LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
	ON O.BranchMasterId = BM.BranchMasterId
	ORDER BY O.InquiryId DESC

END
GO

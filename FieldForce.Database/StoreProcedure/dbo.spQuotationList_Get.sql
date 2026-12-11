IF OBJECT_ID('dbo.spQuotationList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spQuotationList_Get];
GO

-- exec spQuotationList_Get 30723
CREATE PROCEDURE spQuotationList_Get
(
	-- Add the parameters for the stored procedure here  
	@pQuotationId INT = 0 OUTPUT,
	@pUserId INT = 0,
	@pAccountMasterId NUMERIC(18,0) = 0,
	@pStartDate DATE = NULL,
	@pEndDate DATE = NULL,
	@pParameterString VARCHAR(1000) = '',
	@pIsFromApproval int = 0,
	@pSourceFormId BIGINT = 0
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;

	SET @pEndDate = DATEADD(Day,1,@pEndDate)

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

	DECLARE @isAllowAdd BIT = 0

	SET @isAllowAdd = isnull((select top 1 AllowAdd 
                    from tblUsers UM
                    inner join UserRoleDetails URD
                    on URD.UserRoleId = UM.RoleId
                    and UM.UserId = @pUserId
                    and URD.FormId = 214
                    inner join MenuMaster MM
                    on MM.FormId = URD.FormId
                  ), 0)

	IF (@pIsFromApproval = 0)
	BEGIN

		SELECT
			O.QuotationId
			,FORMAT(CAST(O.QuotationDate AS DATE), 'dd/MM/yyyy') AS QuotationDate
			,O.AccountMasterId
			,AM.AccountName
			,AM.CityId
			,CT.CityName + ', ' + SM.StateName + ', ' + CM.CountryName AS CityName
			,O.CategoryMasterId
			,CTM.CategoryName
			,O.QuotationMode
			,CTM1.CategoryName AS QuotationModeName
			,OD.Amount AS QuotationAmount
			,O.Remarks
			,O.FilePath
			,O.StatusId AS QuotationStatusId
			,(CASE WHEN O.StatusId = 0 THEN 'Raised' WHEN O.StatusId = 1 THEN 'Pending' WHEN O.StatusId = 2 THEN 'Completed' ELSE 'Other' END) AS QuotationStatusName
			,(UM.FirstName + ' ' + UM.LastName) AS UserName
			,FORMAT(O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') AS CreateDateTime
			,O.DistributorAccountMasterId
			,AM1.AccountName AS DistributorAccountName
			,O.CompanyMasterId
			,O.BranchMasterId
			,O.DivisionMasterId
			,O.ModeOfCommunication
			,O.FilePath2
			,O.FilePath3
			,O.FilePath4
			,ISNULL(CM1.CompanyName,'') AS CompanyName
			,ISNULL(BM.BranchName,'') AS BranchName
			,ISNULL(DV.DivisionName,'') AS DivisionName
			,O.DocumentNo
			,CAST(@pAllowEdit AS BIT) AllowEdit
			,CAST(@pAllowDelete AS BIT) AllowDelete
			,'' AS Status
			,OD.Quantity AS TotalQuantity
			,OD.ProductCount
			,'' AS StatusColor
			, CASE 
				WHEN OD.Quantity <> OD.PendingQuantity THEN 1
				ELSE ( CASE WHEN ((O.AuthorisedBy1UserId = @pUserId AND O.AuthorisedBy1Status = 0 )
		OR (O.AuthorisedBy2UserId = @pUserId AND O.AuthorisedBy2Status = 0 AND O.AuthorisedBy1Status = 1 )) THEN 0 ELSE 1 END)
				END AS IsConverted
			,@isAllowAdd AS IsQuotationAdd
		FROM tblQuotation O WITH (NOLOCK)
		INNER JOIN
		(
			SELECT
				QuotationId,
				SUM(Amount) AS Amount,
				SUM(Quantity) AS Quantity,
				COUNT(*) AS ProductCount,
				SUM(PendingQuantity) AS PendingQuantity
			FROM tblQuotationDetails 
			WHERE IsActive = 1
			Group by QuotationId
		) AS OD
		ON O.QuotationId = OD.QuotationId
		AND (@pQuotationId = 0 OR O.QuotationId = @pQuotationId)
		AND (@pUserId = 0 OR O.CreateBy = @pUserId)
		AND (@pAccountMasterId = 0 OR O.AccountMasterId = @pAccountMasterId)
		AND (@pStartDate IS NULL OR CONVERT(DATE,O.QuotationDate) BETWEEN @pStartDate AND @pEndDate )
		AND O.IsActive = 1
		AND (@pSourceFormId = 0 OR O.SourceFormId = @pSourceFormId)
		INNER JOIN tblAccountMaster AM
		ON O.AccountMasterId = AM.AccountMasterId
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
		ON O.QuotationMode = CTM1.CategoryMasterId
		LEFT JOIN tblAccountMaster AM1
		ON O.DistributorAccountMasterId = AM1.AccountMasterId
		LEFT JOIN tblDivisionMaster DV WITH(NOLOCK)
		ON O.DivisionMasterId = DV.DivisionMasterId
		LEFT JOIN tblCompanyMaster CM1 WITH(NOLOCK)
		ON O.CompanyMasterId = CM1.CompanyMasterId
		LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
		ON O.BranchMasterId = BM.BranchMasterId
		ORDER BY O.QuotationId DESC

	END
	ELSE
	BEGIN

		SELECT
			O.QuotationId
			,FORMAT(CAST(O.QuotationDate AS DATE), 'dd/MM/yyyy') AS QuotationDate
			,O.AccountMasterId
			,AM.AccountName
			,AM.CityId
			,CT.CityName + ', ' + SM.StateName + ', ' + CM.CountryName AS CityName
			,O.CategoryMasterId
			,CTM.CategoryName
			,O.QuotationMode
			,CTM1.CategoryName AS QuotationModeName
			,OD.Amount AS QuotationAmount
			,O.Remarks
			,O.FilePath
			,O.StatusId AS QuotationStatusId
			,(CASE WHEN O.StatusId = 0 THEN 'Raised' WHEN O.StatusId = 1 THEN 'Pending' WHEN O.StatusId = 2 THEN 'Completed' ELSE 'Other' END) AS QuotationStatusName
			,(UM.FirstName + ' ' + UM.LastName) AS UserName
			,FORMAT(O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') AS CreateDateTime
			,O.DistributorAccountMasterId
			,AM1.AccountName AS DistributorAccountName
			,O.CompanyMasterId
			,O.BranchMasterId
			,O.DivisionMasterId
			,O.ModeOfCommunication
			,O.FilePath2
			,O.FilePath3
			,O.FilePath4
			,ISNULL(CM1.CompanyName,'') AS CompanyName
			,ISNULL(BM.BranchName,'') AS BranchName
			,ISNULL(DV.DivisionName,'') AS DivisionName
			,O.DocumentNo
			,CAST(@pAllowEdit AS BIT) AllowEdit
			,CAST(@pAllowDelete AS BIT) AllowDelete
			,'' AS Status
			,OD.Quantity AS TotalQuantity
			,OD.ProductCount
			,'' AS StatusColor
			, CASE 
				WHEN OD.Quantity <> OD.PendingQuantity THEN 1
				ELSE ( CASE WHEN ((O.AuthorisedBy1UserId = @pUserId AND O.AuthorisedBy1Status = 0 )
		OR (O.AuthorisedBy2UserId = @pUserId AND O.AuthorisedBy2Status = 0 AND O.AuthorisedBy1Status = 1 )) THEN 0 ELSE 1 END)
				END AS IsConverted
			,@isAllowAdd AS IsQuotationAdd
		FROM tblQuotation O WITH (NOLOCK)
		INNER JOIN
		(
			SELECT
				QuotationId,
				SUM(Amount) AS Amount,
				SUM(Quantity) AS Quantity,
				COUNT(*) AS ProductCount,
				SUM(PendingQuantity) AS PendingQuantity
			FROM tblQuotationDetails 
			WHERE IsActive = 1
			Group by QuotationId
		) AS OD
		ON O.QuotationId = OD.QuotationId
		AND (@pQuotationId = 0 OR O.QuotationId = @pQuotationId)
		AND (@pUserId = 0 OR O.CreateBy = @pUserId)
		AND (@pAccountMasterId = 0 OR O.AccountMasterId = @pAccountMasterId)
		AND (@pStartDate IS NULL OR CONVERT(DATE,O.QuotationDate) BETWEEN @pStartDate AND @pEndDate )
		AND ((O.AuthorisedBy1UserId = @pUserId AND O.AuthorisedBy1Status = 0 )
		OR (O.AuthorisedBy2UserId = @pUserId AND O.AuthorisedBy2Status = 0 AND O.AuthorisedBy1Status = 1 ))
		AND O.IsActive = 1
		AND (@pSourceFormId = 0 OR O.SourceFormId = @pSourceFormId)
		INNER JOIN tblAccountMaster AM
		ON O.AccountMasterId = AM.AccountMasterId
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
		ON O.QuotationMode = CTM1.CategoryMasterId
		LEFT JOIN tblAccountMaster AM1
		ON O.DistributorAccountMasterId = AM1.AccountMasterId
		LEFT JOIN tblDivisionMaster DV WITH(NOLOCK)
		ON O.DivisionMasterId = DV.DivisionMasterId
		LEFT JOIN tblCompanyMaster CM1 WITH(NOLOCK)
		ON O.CompanyMasterId = CM1.CompanyMasterId
		LEFT JOIN tblBranchMaster BM WITH(NOLOCK)
		ON O.BranchMasterId = BM.BranchMasterId
		ORDER BY O.QuotationId DESC


	END
END
GO

/****** Object:  StoredProcedure [dbo].[spOrderList_Get] ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spOrderList_Get')
BEGIN
	DROP PROCEDURE [dbo].[spOrderList_Get]
END
GO

CREATE PROCEDURE [dbo].[spOrderList_Get]
	@pOrderId int = 0 output,
	@pUserId INT = 0,
	@pParameterString VARCHAR(1000) = '',
	@pAccountMasterId numeric(18,0) = 0,
	@pStartDate Date = NULL,
	@pEndDate Date = NULL,
	@pOrderStatus int = 0,
	@pIsFromApproval int = 0,
	@pSourceFormId BIGINT = 0
AS
BEGIN
	SET NOCOUNT ON;
	DECLARE @iError INT
	SELECT @iError = 0

	SET @pEndDate = DATEADD(Day, 1, @pEndDate)

	SELECT
		  O.OrderId
		, Format(Cast(O.OrderDate As Date), 'dd/MM/yyyy') As OrderDate
		, O.AccountMasterId
		, AM.AccountName
		, AM.CityId
		, CT.CityName + ', ' + SM.StateName + ', ' + CM.CountryName as CityName
		, O.CategoryMasterId
		, CTM.CategoryName
		, O.OrderMode
		, ISNULL(CTM1.CategoryName, '') as OrderModeName
		, OD.Amount as OrderAmount
		, O.Remarks
		, O.FilePath
		, O.StatusId as OrderStatusId
		, (case When O.StatusId = 0 Then 'Raised' When O.StatusId = 1 then 'Pending' When O.StatusId = 2 Then 'Completed' Else 'Other' end) as OrderStatusName
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, FORMAT(O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
		, O.DistributorAccountMasterId
		, AM1.AccountName as DistributorAccountName
		, O.DocumentNo
	FROM tblOrder O WITH (NOLOCK)
		LEFT JOIN (Select OrderId, Sum(Amount) as Amount From tblOrderDetails WHERE IsActive = 1 Group by OrderId) as OD on O.OrderId = OD.OrderId
		LEFT JOIN tblAccountMaster AM on O.AccountMasterId = AM.AccountMasterId
		LEFT JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
		LEFT JOIN tblCityMaster CT WITH (NOLOCK) ON CT.CityId = AM.CityId
		LEFT JOIN tblStateMaster SM WITH (NOLOCK) ON CT.StateID = SM.StateID
		LEFT JOIN tblCountryMaster CM WITH (NOLOCK) ON SM.CountryID = CM.CountryID
		LEFT JOIN tblCategoryMaster CTM ON O.CategoryMasterId = CTM.CategoryMasterId
		LEFT JOIN tblCategoryMaster CTM1 ON O.OrderMode = CTM1.CategoryMasterId
		LEFT JOIN tblAccountMaster AM1 on O.DistributorAccountMasterId = AM1.AccountMasterId
	WHERE
		(@pOrderId = 0 OR O.OrderId = @pOrderId)
		AND (@pUserId = 0 OR O.CreateBy = @pUserId)
		AND (@pAccountMasterId = 0 OR O.AccountMasterId = @pAccountMasterId)
		AND (@pStartDate IS NULL OR @pEndDate IS NULL OR Convert(date, O.OrderDate) Between @pStartDate AND @pEndDate)
		AND O.IsActive = 1
		AND (@pSourceFormId = 0 OR O.SourceFormId = @pSourceFormId)
	ORDER BY O.OrderId DESC
END
GO

IF OBJECT_ID('dbo.spOrderListEntry_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spOrderListEntry_Get];
GO

CREATE PROCEDURE [dbo].[spOrderListEntry_Get]  
(
	@pOrderId int = 0 output,  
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
	
	SET @pEndDate = DATEADD(Day,1,@pEndDate)

	DECLARE @allowRights BIT = 0,
	@allowAdd BIT = 0,
	@allowView BIT = 0,
	@allowEdit BIT = 0,
	@allowDelete BIT = 0,
	@allowPrint BIT = 0

	IF EXISTS (SELECT 1 FROM tblUsers US
			INNER JOIN UserRoleDetails URD
			ON URD.UserRoleId = US.RoleId
			AND US.UserId = @pUserId
			AND URD.FormId = 214
		)
	BEGIN

		SELECT
			@allowRights = URD.AllowRights, 
			@allowAdd = URD.AllowAdd, 
			@allowView = URD.AllowView, 
			@allowEdit = URD.AllowEdit, 
			@allowDelete = URD.AllowDelete,
			@allowPrint = URD.AllowPrint
		FROM tblUsers US
		INNER JOIN UserRoleDetails URD
		ON URD.UserRoleId = US.RoleId
		AND US.UserId = @pUserId
		AND URD.FormId = 214

	END

	SELECT 
		  O.OrderId
		, Format(Cast(O.OrderDate As Date), 'dd/MM/yyyy') As OrderDate
		, O.AccountMasterId
		, AM.AccountName 
		, AM.CityId
		, CT.CityName+', '+SM.StateName+', '+CM.CountryName as CityName
		, O.CategoryMasterId
		, CTM.CategoryName
		, OD.Amount as OrderAmount
		, O.StatusId as OrderStatusId
		, (case When O.StatusId=0 Then 'Raised' When  O.StatusId=1 then 'Pending' When  O.StatusId=2 Then 'Completed' Else 'Other' end) as OrderStatusName
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, FORMAT (O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
		, O.BranchMasterId
		, O.ModeOfCommunication		
		, ISNULL(BM.BranchName,'') AS BranchName
		, O.DocumentNo
		, CAST(@allowEdit as BIT) AllowEdit
		, CAST(@allowDelete as BIT) AllowDelete
		, '' AS Status		
	FROM tblOrder O WITH (NOLOCK)
	INNER JOIN (Select OrderId,Sum(Amount) as Amount From tblOrderDetails WHERE IsActive=1 Group by OrderId) as OD on O.OrderId=OD.OrderId
	AND (@pOrderId = 0 OR O.OrderId = @pOrderId)
	AND (@pUserId = 0 OR O.CreateBy = @pUserId)
	AND (@pAccountMasterId = 0 OR O.AccountMasterId = @pAccountMasterId)
	AND (@pStartDate is null OR Convert(date,O.OrderDate) Between @pStartDate AND @pEndDate )
	AND O.IsActive=1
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
	ORDER BY O.OrderId DESC

END
GO

/****** Object:  StoredProcedure [dbo].[spOrder_ListAll]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spOrder_Get')
BEGIN
	DROP PROCEDURE [dbo].[spOrder_Get]
END
GO

CREATE PROCEDURE [dbo].[spOrder_Get]  
	-- Add the parameters for the stored procedure here  
	@pOrderId numeric (18,0)
AS  
BEGIN  
	SET NOCOUNT ON;  
	DECLARE @iError INT
	SELECT @iError = 0
	


		SELECT 
			  O.OrderId
			, Format(Cast(O.OrderDate As Date), 'dd/MM/yyyy') As OrderDate
			, O.AccountMasterId
			, AM.AccountName 
			, O.ContactPersonName
			, AM.CityId
			, CT.CityName+', '+SM.StateName+', '+CM.CountryName as CityName
			, O.CategoryMasterId
			, CTM.CategoryName
			, O.OrderMode
			, CTM1.CategoryName as OrderModeName
			, OD.Amount as OrderAmount
			, O.Remarks
			, O.FilePath
			, O.StatusId as OrderStatusId
			, (case When O.StatusId=0 Then 'Raised' When  O.StatusId=1 then 'Pending' When  O.StatusId=2 Then 'Completed' Else 'Other' end) as OrderStatusName
			, (UM.FirstName + ' ' + UM.LastName) As UserName
			, FORMAT (O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
			, O.DistributorAccountMasterId
			, AM1.AccountName as DistributorAccountName
		FROM tblOrder O WITH (NOLOCK)
			Inner Join (Select OrderId,Sum(Amount) as Amount From tblOrderDetails Group by OrderId) as OD on O.OrderId=OD.OrderId
			INNER JOIN tblAccountMaster AM on O.AccountMasterId=AM.AccountMasterId
			INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
			INNER JOIN tblCityMaster CT WITH (NOLOCK) ON CT.CityId = AM.CityId
			INNER JOIN tblStateMaster SM WITH (NOLOCK) ON CT.StateID = SM.StateID
			INNER JOIN tblCountryMaster CM WITH (NOLOCK) ON SM.CountryID = CM.CountryID
			INNER JOIN tblCategoryMaster CTM ON O.CategoryMasterId = CTM.CategoryMasterId
			INNER JOIN tblCategoryMaster CTM1 ON O.OrderMode = CTM1.CategoryMasterId
			LEFT JOIN tblAccountMaster AM1 on O.DistributorAccountMasterId=AM1.AccountMasterId
		WHERE 
			O.OrderId=@pOrderId 
		AND O.IsActive=1

		ORDER BY O.OrderId DESC

		--Print ('---2---')
	
END
	

GO

IF OBJECT_ID('dbo.spVisitReport_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spVisitReport_ListAll];
GO

CREATE PROCEDURE spVisitReport_ListAll
(
	@pVisitId INT = 0,
	@pUserId int = 0,
	@pVisitTypeId int = 0,
	@pStartDate Date = NULL,
	@pEndDate Date = NULL,
	@pParameterString varchar(1000) = '',
	@pSourceFormId BIGINT = 0
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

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
			
	IF  (@pStartDate = '1/1/0001' AND @pEndDate = '1/1/0001') OR (@pStartDate IS NULL AND @pEndDate IS NULL)
	BEGIN
				
		SELECT 
			Format(Cast(VI.CreateDateTime As Date), 'dd/MM/yyyy') As VisitDate,
			CONVERT(VARCHAR(10), CAST(VI.CreateDateTime AS TIME), 0) As VisitTime,
			ISNULL(CTM1.CategoryName, '' ) AS CategoryName,
			ISNULL(CTM.CategoryName, '') AS AccountCategoryName,			
			VI.MapKM,	
			ISNULL(AM.AccountName,'') AS AccountName,	
			ISNULL(CT.CityName+', '+SM.StateName+', '+CM.CountryName, '') as CityName,
			VI.DocumentNo,
			VI.ContactPersonName,
			VI.VisitId,			
			VI.TripId,
			VI.PreviousVisitId,	
			ISNULL(AM.CreateBy, 0) as UserId,
			VI.AccountMasterId
		FROM tblVisit VI 
		LEFT JOIN tblAccountMaster AM 
		ON VI.AccountMasterId=AM.AccountMasterId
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
		WHERE   ((@pVisitId = 0 OR VI.VisitId = @pVisitId)
		AND (@pVisitTypeId = 0 OR VI.CategoryMasterId = @pVisitTypeId)
		AND (@pUserId = 0 OR VI.CreateBy = @pUserId)
		AND (@pSourceFormId = 0 OR VI.SourceFormId = @pSourceFormId)
		AND Month(VI.CreateDateTime) = Month(GetDate()) and Year(VI.CreateDateTime) = Year(GetDate()))
		Order by VI.VisitId Desc
				
	END
	ELSE
	BEGIN
			
		SELECT 
			Format(Cast(VI.CreateDateTime As Date), 'dd/MM/yyyy') As VisitDate,
			CONVERT(VARCHAR(10), CAST(VI.CreateDateTime AS TIME), 0) As VisitTime,
			ISNULL(CTM1.CategoryName, '' ) AS CategoryName,
			ISNULL(CTM.CategoryName, '') AS AccountCategoryName,			
			VI.MapKM,	
			ISNULL(AM.AccountName,'') AS AccountName,	
			ISNULL(CT.CityName+', '+SM.StateName+', '+CM.CountryName, '') as CityName,
			VI.DocumentNo,
			VI.ContactPersonName,
			VI.VisitId,			
			VI.TripId,
			VI.PreviousVisitId,	
			ISNULL(AM.CreateBy, 0) as UserId,
			VI.AccountMasterId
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
		WHERE   (@pVisitId = 0 OR VI.VisitId = @pVisitId)
		AND (@pVisitTypeId = 0 OR VI.CategoryMasterId = @pVisitTypeId)
		AND Convert(Date,VI.CreateDateTime)>= @pStartDate and Convert(Date,VI.CreateDateTime)<=@pEndDate
		AND (@pUserId = 0 OR VI.CreateBy = @pUserId)
		AND (@pSourceFormId = 0 OR VI.SourceFormId = @pSourceFormId)
		ORDER BY VI.VisitId DESC

	END	

END
GO

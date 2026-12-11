IF OBJECT_ID('dbo.spExpense_CityMasterList', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spExpense_CityMasterList];
GO

-- Created By : Satya S (25/Apr/2022)    
-- Modified by :    
-- Drop procedure spCityMaster_ListAll    
    
/*    
Declare @iError int    
EXEC @iError = spCityMaster_ListAll 0
Select @iError AS Error    
    
Select * from tblCityMaster    
*/    
    
CREATE PROCEDURE [dbo].[spExpense_CityMasterList]    
	@pUserId int,
	@pExpenseDate date,
	@pIsActive  SMALLINT = 1
	--, @pParameterString VARCHAR(1000) = ''

AS    
BEGIN    
 -- SET NOCOUNT ON added to prevent extra result sets from    
 -- interfering with SELECT Cityments.   
 
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;    
	SELECT CTM.CityID, CTM.CityName, CTM.IsActive, CTM.StateZoneId, CTM.CityCategoryId
		, SM.StateName,SM.StateID
		, ZM.ZoneName, CCM.CityCategoryName
		, CASE WHEN CTM.IsActive = 1 THEN 'Active' Else 'In Active' END DataStatus
	FROM tblCityMaster CTM with (nolock)    
	INNER JOIN tblStateMaster SM ON SM.StateID = CTM.StateID
	AND (@pIsActive = -1 OR CTM.IsActive = @pIsActive)
	AND CTM.IsDeleted = 0 
	AND CTM.CityID in (
						Select HQCityId From tblUsers Where UserId=@pUserId
						Union All
						Select CityId From tblVisit Where CreateBy=@pUserId and Convert(date,CreateDateTime)=@pExpenseDate
						)
	INNER JOIN tblZoneMaster ZM WITH (NOLOCK) ON ZM.ZoneId = CTM.StateZoneID
	INNER JOIN tblCityCategoryMaster CCM WITH (NOLOCK) ON CCM.CityCategoryId = CTM.CityCategoryId	
	ORDER BY CTM.CityName ASC    

END
GO

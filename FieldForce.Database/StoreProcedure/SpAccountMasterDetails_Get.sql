/****** Object:  StoredProcedure [dbo].[spAccountMaster_ListAll]    Script Date: 07-09-2024 11:54:53 ******/
IF EXISTS (SELECT 1 FROM SYS.OBJECTS WHERE TYPE = 'P' AND NAME='spAccountMasterDetails_Get')
BEGIN

	DROP PROCEDURE spAccountMasterDetails_Get

END
GO
SET ANSI_NULLS, QUOTED_IDENTIFIER ON
GO


-- Created By : Binal Barot (08/Aug/2015)
-- Modified by :
-- Drop procedure spAccountMasterDetails_Get

/*
DECLARE @iErr int
EXEC @iErr = spAccountMasterDetails_Get 9,-1
select @iErr

select * from tblUsers
--update tblusers set countryid = 1
Select * From UserRoles
*/
-- exec spAccountMasterDetails_Get 43266
CREATE PROCEDURE [dbo].[spAccountMasterDetails_Get]
	@pAccountMasterId numeric (18,0)
-- with encryption    
AS  
BEGIN  

	BEGIN TRY
	
		SET NOCOUNT ON

		DECLARE @regionDropdownMasterId numeric(18, 0) = 0
			, @industryTypeDropdownMasterId numeric(18, 0) = 0
			, @referenceSourceDropdownMasterId numeric(18, 0) = 0
	
		SET @regionDropdownMasterId= isnull(( SELECT DropdownMasterId
										FROM DropDownMaster 
										WHERE DropdownName = 'Region'), 0)

		SET @industryTypeDropdownMasterId= isnull(( SELECT DropdownMasterId
										FROM DropDownMaster 
										WHERE DropdownName = 'IndustryType'), 0)

		SET @referenceSourceDropdownMasterId= isnull(( SELECT DropdownMasterId
										FROM DropDownMaster 
										WHERE DropdownName = 'ReferenceSource'), 0)


		DECLARE @iError INT
			, @dCurrDateTime datetime
			
		SELECT @iError = 0		
			, @dCurrDateTime = GETDATE()
		

		SELECT AM.*
			, Isnull(AM1.AccountName,'') as ParentAccountName
			, Isnull(UM.FirstName,'')+' '+Isnull(UM.LastName,'') as HandledByUserName
			, CT.CityName+', '+SM.StateName+', '+CM.CountryName as CityName
			, CTM.CategoryName
			, AM.CreateBy as UserId
			,ISNULL(DMD.DropdownValue,'') AS RegionName
			,ISNULL(DMD1.DropdownValue,'') AS IndustryTypeName
			,ISNULL(DMD4.DropdownValue,'') AS ReferenceSourceName
		FROM tblAccountMaster AM 
			Left Join tblAccountMaster AM1 on AM.ParentAccountMasterId=AM1.AccountMasterId
			Left Join tblUsers UM on AM.HandledByUserId=UM.UserId
			Left JOIN tblCityMaster CT WITH (NOLOCK) ON CT.CityId = AM.CityId
			Left JOIN tblStateMaster SM WITH (NOLOCK) ON CT.StateID = SM.StateID
			Left JOIN tblCountryMaster CM WITH (NOLOCK) ON SM.CountryID = CM.CountryID
			Left Join tblCategoryMaster CTM  With (Nolock) on AM.CategoryMasterId=CTM.CategoryMasterId
			Left Join DropdownMasterDetails DMD With (Nolock)				
			ON DMD.DropdownMasterId = @regionDropdownMasterId				
			AND DMD.DropdownKeyId = AM.DDMRegionId 
			LEFT JOIN DropdownMasterDetails DMD1 With (Nolock)				
			ON DMD1.DropdownMasterId = @industryTypeDropdownMasterId				
			AND DMD1.DropdownKeyId = AM.DDMIndustryTypeId 
			LEFT JOIN DropdownMasterDetails DMD4 With (Nolock)				
			ON DMD4.DropdownMasterId = @referenceSourceDropdownMasterId				
			AND DMD4.DropdownKeyId = AM.DDMReferenceSourceId			
			WHERE   
			(@pAccountMasterId = 0 OR AM.AccountMasterId = @pAccountMasterId) 
			Order by AM.AccountName

		--Drop Table #TempTeamUser
		
	END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		--IF @@TRANCOUNT > 1
		--BEGIN			
			--ROLLBACK TRANSACTION
		--END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;	
	
END




GO

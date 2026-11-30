/****** Object:  StoredProcedure [dbo].[spVisitAccountMasterGet]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM SYS.OBJECTS WHERE TYPE = 'P' AND NAME='spAccountMasterList_Get')
BEGIN

	DROP PROCEDURE spAccountMasterList_Get

END
GO

--exec spAccountMasterList_Get 43266,0,''
CREATE PROCEDURE [dbo].[spAccountMasterList_Get]
	@pAccountMasterId numeric (18,0)
   ,@pUserId numeric (18,0)
   ,@pParameterString varchar (1000) --PartyDealer:Party,Visit:Party,Order:Party,Order:Distributor
-- with encryption    
AS  
BEGIN  

	BEGIN TRY
	
		
		SET NOCOUNT ON


		DECLARE @iError INT
			, @dCurrDateTime datetime
			, @regionDropdownMasterId numeric(18, 0) = 0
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

			
		SELECT @iError = 0		
			, @dCurrDateTime = GETDATE()
		
		IF @pUserId > 0 
		BEGIN
			IF NOT EXISTS (SELECT 1 FROM tblUsers WITH (NOLOCK) WHERE UserID = @pUserId)
			BEGIN
				RAISERROR('Invalid/Inactive User',16,1);
			END
		END
		

		Create Table #TempTeamUser
		(
		 UserId int
		,ReportingToId int
		,DesignationName varchar (50)
		,Level int
		)
		
		Insert into #TempTeamUser
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId


		SELECT 
			 AM.AccountMasterId
			,AM.CategoryMasterId
			,CTM.CategoryName
			,upper(AM.AccountName) as AccountName
			,AM.CityId
			,CT.CityName+', '+SM.StateName+', '+CM.CountryName as CityName
			,AM.ContactPersonName
			,AM.PhoneNo
			,lower(AM.Email) as Email
			,AM.Latitude
			,AM.Longitude
			,AM.Location
			,1 as ReportSetupId
			,'Outstanding Report' as ReportName
			,'api/Report/GetReportData' as APIName
			,'spReport_Outstanding' as StoreProcedureName
			,'Party Wise' as ReportGroupBy
			,'None' as Filter
			,'SI.PartyAccountMasterId='+Convert(varchar(20),Isnull(AM.ERPAccountMasterId,0)) as ParameterString
			,AM.DDMRegionId
			,AM.DDMIndustryTypeId
			,AM.DDMReferenceSourceId
			,ISNULL(DMD.DropdownValue,'') AS RegionName
			,ISNULL(DMD1.DropdownValue,'') AS IndustryTypeName
			,ISNULL(DMD4.DropdownValue,'') AS ReferenceSourceName
			,ISNULL(AM.FilePath1,'') AS FilePath1
			,ISNULL(AM.FilePath2,'') AS FilePath2
			,ISNULL(AM.FilePath3,'') AS FilePath3
			,ISNULL(AM.FilePath4,'') AS FilePath4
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
			--Isnull(AM.Latitude,0)<>0 and Isnull(AM.Longitude,0)<>0 and
			(@pAccountMasterId = 0 OR AM.AccountMasterId = @pAccountMasterId) AND 
			(@pUserId = 0 OR UM.UserId in (Select UserId From #TempTeamUser)) 
			Order by AM.AccountName
	
			Drop Table #TempTeamUser
		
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

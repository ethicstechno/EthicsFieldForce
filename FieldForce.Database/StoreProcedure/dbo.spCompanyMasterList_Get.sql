IF OBJECT_ID('dbo.spCompanyMasterList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCompanyMasterList_Get];
GO

CREATE PROCEDURE [dbo].[spCompanyMasterList_Get]
(
	@pCompanyMasterId numeric (18,0) = 0
   ,@pUserId numeric (18,0) = 0
   ,@pParameterString varchar (1000) = ''
)    
AS  
BEGIN  

	BEGIN TRY

		SET NOCOUNT ON

		DECLARE @iError INT
			, @dCurrDateTime datetime			
		
		SELECT @iError = 0, @dCurrDateTime = GETDATE()

		Declare @FormIdWhere varchar (100) 
		SET @FormIdWhere = ( SELECT ISNULL(MAX(Parameter),'') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%FormId=%')

		Declare @CompanyMasterIdWhere varchar (100) 
		SET @CompanyMasterIdWhere = ( SELECT ISNULL(MAX(Parameter),'') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%CompanyMasterId=%')

		Declare @CompanyMasterId numeric (18,0)
		Set @CompanyMasterId=(case when @CompanyMasterIdWhere='' Then 0 Else Convert(numeric(18,0),Replace(@CompanyMasterIdWhere,'CompanyMasterId=','')) end)

		Declare @UserMasterId varchar(Max)
		Declare @UserRestrictionFlag bit 

		Select 
			 @UserMasterId=UM.UserMasterId
			,@UserRestrictionFlag=(Case when ConsiderRestrictionDataAsAllowed=1 then 1 else 0 end)
		From tblUsers U
		Inner Join Munim001..UserMaster UM on U.ERPEmployeeId=UM.AccountMasterId and U.UserId=@pUserId
				
		Declare @CompanyRestrictionWhere varchar(max)
		set @CompanyRestrictionWhere=(case when @UserRestrictionFlag=1 then 
		'CompanyMasterId in (Select Isnull(Max(MasterId),0) from Munim001..RestrictionMaster where FormId=26 and RestrictFormId=22 and RestrictedObjectId in ('+@UserMasterId+') Group by MasterId)' else
		'CompanyMasterId not in (Select Isnull(Max(MasterId),0) from Munim001..RestrictionMaster where FormId=26 and RestrictFormId=22 and RestrictedObjectId in ('+@UserMasterId+') Group by MasterId)' end)


		Declare @SQLQuery varchar (max)

		Create Table #TempMasterList
		(
		MasterId numeric (18,0)
		)
		Set @SQLQuery='
		Insert Into #TempMasterList
		Select 
			CompanyMasterId as MasterId 
		From tblCompanyMaster
		Where 
		'+@CompanyRestrictionWhere+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		Declare @IsRestrictionApply bit
		Select @IsRestrictionApply=Isnull(Max(1),0) From #TempMasterList
		
		SELECT 
			CM.CompanyMasterId,			
			CM.CompanyName,
			CM.IsActive
		FROM tblCompanyMaster CM
		LEFT JOIN tblCityMaster CTM
		ON CTM.CityID = CM.CityMasterId
		WHERE 
		CM.IsActive=1 and
		(@pCompanyMasterId = 0 OR CM.CompanyMasterId = @pCompanyMasterId) and
		(CM.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0)
		ORDER BY CM.CompanyName
	
	END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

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

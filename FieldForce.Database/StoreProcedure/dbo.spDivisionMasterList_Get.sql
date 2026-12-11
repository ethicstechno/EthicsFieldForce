IF OBJECT_ID('dbo.spDivisionMasterList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDivisionMasterList_Get];
GO

CREATE PROCEDURE [dbo].[spDivisionMasterList_Get]
(
	@pDivisionMasterId numeric (18,0) = 0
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

		Declare @DivisionMasterIdWhere varchar (100) 
		SET @DivisionMasterIdWhere = ( SELECT ISNULL(MAX(Parameter),'') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%DivisionMasterId=%')

		Declare @DivisionMasterId numeric (18,0)
		Set @DivisionMasterId=(case when @DivisionMasterIdWhere='' Then 0 Else Convert(numeric(18,0),Replace(@DivisionMasterIdWhere,'DivisionMasterId=','')) end)

		Declare @UserMasterId varchar(Max)
		Declare @UserRestrictionFlag bit
		
		Select 
			 @UserMasterId=UM.UserMasterId
			,@UserRestrictionFlag=(Case when ConsiderRestrictionDataAsAllowed=1 then 1 else 0 end)
		From tblUsers U
		Inner Join Munim001..UserMaster UM on U.ERPEmployeeId=UM.AccountMasterId and U.UserId=@pUserId
				
		Declare @DivisionRestrictionWhere varchar(max)
		set @DivisionRestrictionWhere=(case when @UserRestrictionFlag=1 then 
		'DivisionMasterId in (Select Isnull(Max(MasterId),0) from Munim001..RestrictionMaster where FormId=26 and RestrictFormId=21 and RestrictedObjectId in ('+@UserMasterId+') Group by MasterId)' else
		'DivisionMasterId not in (Select Isnull(Max(MasterId),0) from Munim001..RestrictionMaster where FormId=26 and RestrictFormId=21 and RestrictedObjectId in ('+@UserMasterId+') Group by MasterId)' end)

		Declare @SQLQuery varchar (max)

		Create Table #TempMasterList
		(
		MasterId numeric (18,0)
		)
		Set @SQLQuery='
		Insert Into #TempMasterList
		Select 
			DivisionMasterId as MasterId
		From tblDivisionMaster
		Where 
		'+@DivisionRestrictionWhere+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)

		Declare @IsRestrictionApply bit
		Select @IsRestrictionApply=Isnull(Max(1),0) From #TempMasterList
		
		SELECT 
			DM.DivisionMasterId,
			DM.DivisionName,
			DM.IsActive			
		FROM tblDivisionMaster DM		
		WHERE 
		DM.IsActive=1 and
		(@pDivisionMasterId = 0 OR DM.DivisionMasterId = @pDivisionMasterId) and
		(DM.DivisionMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0)
		ORDER BY DM.DivisionName
	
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

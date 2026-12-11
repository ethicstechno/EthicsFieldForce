IF OBJECT_ID('dbo.spBranchMasterList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spBranchMasterList_Get];
GO

CREATE PROCEDURE [dbo].[spBranchMasterList_Get]
(
	@pBranchMasterId numeric (18,0) = 0
   ,@pUserId numeric (18,0) = 1
   ,@pParameterString varchar (1000) = '3'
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

		Declare @BranchMasterIdWhere varchar (100) 
		Set @BranchMasterIdWhere=(case when @FormIdWhere='FormId=205' or @FormIdWhere='FormId=212' or @FormIdWhere='FormId=207' then 'and BranchMasterId in (5,10,474,530)' else '' end)

		Declare @UserMasterId varchar(Max)
		Declare @UserRestrictionFlag bit 

		Select 
			 @UserMasterId=UM.UserMasterId
			,@UserRestrictionFlag=(Case when ConsiderRestrictionDataAsAllowed=1 then 1 else 0 end)
		From tblUsers U
		Inner Join Munim001..UserMaster UM on U.ERPEmployeeId=UM.AccountMasterId and U.UserId=@pUserId
				
		Declare @BranchRestrictionWhere varchar(max)
		set @BranchRestrictionWhere=(case when @UserRestrictionFlag=1 then 
		'BranchMasterId in (Select Isnull(Max(MasterId),0) from Munim001..RestrictionMaster where FormId=26 and RestrictFormId=14 and RestrictedObjectId in ('+@UserMasterId+') Group by MasterId)' else
		'BranchMasterId not in (Select Isnull(Max(MasterId),0) from Munim001..RestrictionMaster where FormId=26 and RestrictFormId=14 and RestrictedObjectId in ('+@UserMasterId+') Group by MasterId)' end)

		Declare @SQLQuery varchar (max)

		Create Table #TempMasterList
		(
		MasterId numeric (18,0)
		)
		Set @SQLQuery='
		Insert Into #TempMasterList
		Select 
			BranchMasterId as MasterId
		From tblBranchMaster 
		Where 
		'+@BranchRestrictionWhere+'
		'+@BranchMasterIdWhere+''

		Print (@SQLQuery)
		Exec  (@SQLQuery)
		
		Declare @IsRestrictionApply bit
		Select @IsRestrictionApply=Isnull(Max(1),0) From #TempMasterList

		SELECT 
			BM.BranchMasterId,
			BM.BranchName,
			BM.IsActive			
		FROM tblBranchMaster BM		
		WHERE 
		BM.IsActive=1 and
		(@pBranchMasterId = 0 OR BM.BranchMasterId = @pBranchMasterId) and
		(@CompanyMasterId = 0 Or BM.CompanyMasterId = @CompanyMasterId) and
		(BM.BranchMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0)
		ORDER BY BM.BranchName
	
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

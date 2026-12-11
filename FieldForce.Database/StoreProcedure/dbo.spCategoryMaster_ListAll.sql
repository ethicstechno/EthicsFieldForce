IF OBJECT_ID('dbo.spCategoryMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCategoryMaster_ListAll];
GO

CREATE PROCEDURE spCategoryMaster_ListAll  
(
	@pCategoryMasterID BIGINT,	
	@pUserId NUMERIC(18, 0) = 0,
	@pParameterString VARCHAR(1000) = ''
)
AS    
BEGIN  
	
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;    
	
	DECLARE @formId VARCHAR (100) = ''
	SET @formId = ( SELECT ISNULL(MAX(Parameter), 'FormId=0') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'FormId=%')

	IF ISNULL(@formId, '') = ''
	BEGIN
		
		SET @formId = '0'

	END

	SET @formId = Replace(@formId, 'FormId=', '')

	
	DECLARE @FormIdWhere varchar (100) 
	SET @FormIdWhere = ( SELECT ISNULL(MAX(Parameter),'') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%FormId=%')

	Print (@FormIdWhere)

	Declare @CompanyMasterIdWhere varchar (100) 
	SET @CompanyMasterIdWhere = ( SELECT ISNULL(MAX(Parameter),'') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%CompanyMasterId=%')

	Declare @CategoryMasterIdWhere varchar (100) 
	SET @CategoryMasterIdWhere = ( SELECT ISNULL(MAX(Parameter),'') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%CategoryMasterId=%')

	Declare @CategoryMasterId numeric (18,0)
	Set @CategoryMasterId=(case when @CategoryMasterIdWhere='' Then 0 Else Convert(numeric(18,0),Replace(@CategoryMasterIdWhere,'CategoryMasterId=','')) end)

	Declare @UserMasterId varchar(Max)
	Declare @UserRestrictionFlag bit
		
	Select 
		 @UserMasterId=UM.UserMasterId
		,@UserRestrictionFlag=(Case when ConsiderRestrictionDataAsAllowed=1 then 1 else 0 end)
	From tblUsers U
	Inner Join Munim001..UserMaster UM on U.ERPEmployeeId=UM.AccountMasterId and U.UserId=@pUserId
				
	Declare @CategoryRestrictionWhere varchar(max)
	set @CategoryRestrictionWhere=(case when @UserRestrictionFlag=1 then 
	'CategoryMasterId in (Select Isnull(Max(MasterId),0) from Munim001..RestrictionMaster where FormId=26 and RestrictFormId=24 and RestrictedObjectId in ('+@UserMasterId+') Group by MasterId)' else
	'CategoryMasterId not in (Select Isnull(Max(MasterId),0) from Munim001..RestrictionMaster where FormId=26 and RestrictFormId=24 and RestrictedObjectId in ('+@UserMasterId+') Group by MasterId)' end)

	Declare @ApplicableFormName varchar (1000)
	Set @ApplicableFormName=(Case When (@FormIdWhere='FormId=204' or @FormIdWhere='FormId=205') and @CompanyMasterIdWhere Not Like 'Company%' then 'and ApplicableFormName=''PartyDealer/Prospect''' else '' end)


	Declare @SQLQuery varchar (max)

	Create Table #TempMasterList
	(
	MasterId numeric (18,0)
	)
	Set @SQLQuery='
	Insert Into #TempMasterList
	Select 
		CategoryMasterId as MasterId
	From tblCategoryMaster
	Where 
	'+@CategoryRestrictionWhere+''

	Print (@SQLQuery)
	Exec  (@SQLQuery)

	Declare @IsRestrictionApply bit
	Select @IsRestrictionApply=Isnull(Max(1),0) From #TempMasterList
	
	
	Set @SQLQuery='
	SELECT 
		CategoryMasterId,
		CategoryName, 
		IsActive, 
		( CASE WHEN IsActive = 1 THEN ''Active'' ELSE ''In Active'' END ) AS DataStatus
	FROM tblCategoryMaster WITH (NOLOCK)    
	WHERE 
	IsActive=1
	AND ('+Convert(varchar(20),@pCategoryMasterID)+' = 0 OR CategoryMasterId = '+Convert(varchar(20),@pCategoryMasterID)+')
	AND ( CONVERT(numeric(18,0),  '+Convert(varchar(20),@formId)+') = 0 OR CONVERT(numeric(18,0),  '+Convert(varchar(20),@formId)+') = FormId)
	AND (CategoryMasterId in (Select MasterId From #TempMasterList) or '+Convert(varchar(20),@IsRestrictionApply)+'=0)
	'+@ApplicableFormName+'' 
	
	--Print (@SQLQuery)
	Exec  (@SQLQuery)

END
GO

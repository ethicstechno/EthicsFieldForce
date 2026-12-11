IF OBJECT_ID('dbo.spPartyDealerSearchList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spPartyDealerSearchList_Get];
GO

CREATE PROCEDURE spPartyDealerSearchList_Get
(
	@pAccountMasterId NUMERIC(18,0) = 0
   ,@pUserId NUMERIC(18,0) = 0
   ,@pParameterString VARCHAR(1000) = '' --PartyDealer:Party,Visit:Party,Order:Party,Order:Distributor
   ,@pPageNo NUMERIC(18,0) = 0
-- with encryption    
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
  
	SET NOCOUNT ON

	IF @pUserId > 0 
	BEGIN

		IF NOT EXISTS (SELECT 1 FROM tblUsers WITH (NOLOCK) WHERE UserID = @pUserId)
		BEGIN

			RAISERROR('Invalid/Inactive User',16,1);

		END

	END
	
	Declare @CompanyMasterId numeric (18,0) 
	SET @CompanyMasterId = ( SELECT Convert(numeric(18,0),ISNULL(Replace(MAX(Parameter),'CompanyMasterId=',''),0)) FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%CompanyMasterId=%')

		
	Declare @AccountCompanyRestrictionWhere varchar(max)
	set @AccountCompanyRestrictionWhere=
	(' AND AM.ERPAccountMasterId NOT IN (SELECT RestrictedObjectId FROM Munim001..RestrictionMaster WHERE FormId = 3 and RestrictFormId = 22 AND MasterId IN (' + CONVERT(VARCHAR(21), @CompanyMasterId) + '))')

	
	DECLARE @UserRegion VARCHAR (1000) = ''

	--Select @UserRegion=isnull(AM.UDF_Region_6, '') 
	--From tblUsers U
	--Inner Join Munim001..AccountMasterUDF AM on U.ERPEmployeeId=AM.AccountMasterId
	--Where U.UserId=@pUserId

	Declare @AccountNameWhere varchar (100) 
	SET @AccountNameWhere = ( SELECT ISNULL(MAX(Parameter),'') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'AccountName%')

	Print (@AccountNameWhere) 
	Set @AccountNameWhere=(case when @AccountNameWhere='' Then 'AccountName+'' - ''+Isnull(City.CityName,'''') Like ''%''' Else (Replace(@AccountNameWhere,'AccountName','AccountName+'' - ''+Isnull(City.CityName,'''')')) end)

	Declare @FieldNameWhere varchar (100) 
	SET @FieldNameWhere = ( SELECT ISNULL(MAX(Parameter),'') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'FieldName%')
	Set @FieldNameWhere=(case when @FieldNameWhere='' Then '' Else (@FieldNameWhere) end)

	Declare @FormIdWhere varchar (100) 
	SET @FormIdWhere = ( SELECT ISNULL(MAX(Parameter),'') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'FormId%')
	Set @FormIdWhere=(case when @FormIdWhere='' Then '' Else (@FormIdWhere) end)

	
	Declare @ApplicableFormName varchar (1000)
	Set @ApplicableFormName=(Case When (@FieldNameWhere='FieldName=Order/Party' or @FieldNameWhere='FieldName=Order/Distributor' or @FieldNameWhere='FieldName=Order/Consignee') and @FormIdWhere='FormId=214'  then 'and CTM.ApplicableFormName=''PartyDealer/Customer''' else '' end)

	DECLARE @startNo numeric(18, 0) = 0,
	@endNo numeric(18, 0) = 0,
	@multiplyFigure numeric(18, 0) = 20

	IF ( @pPageNo > 0 )
	BEGIN

		SET @startNo = (((@pPageNo - 1) * @multiplyFigure) + 1)
		SET @endNo = (@pPageNo * @multiplyFigure)

	END

	Declare @SQLQuery varchar (Max)
	Set @SQLQuery='
	SELECT 
		AccountMasterId,
		AccountName,
		ContactPersonName
	FROM
	(
		SELECT 
			ROW_NUMBER() OVER (ORDER BY AccountName) AS Row,
			AM.AccountMasterId,
			UPPER(AM.AccountName)+(Case when City.CityName<>'''' Then '' - ''+City.CityName else '''' end) AS AccountName,
			AM.ContactPersonName
		FROM tblAccountMaster AM 
		INNER JOIN tblCategoryMaster CTM  With (Nolock) 
		ON AM.CategoryMasterId=CTM.CategoryMasterId	
		AND ('+Convert(varchar(20),@pAccountMasterId)+' = 0 OR AM.AccountMasterId = '+Convert(varchar(20),@pAccountMasterId)+')  
		AND AM.IsActive = 1 	
		INNER JOIN DropdownMasterDetails DMD ON AM.DDMRegionId=DMD.DropdownKeyId AND DMD.DropdownMasterId=7
		LEFT JOIN tblCityMaster City ON AM.CityId=City.CityId
		WHERE  '
		IF @UserRegion <> ''
		BEGIN

			Set @SQLQuery= @SQLQuery + ''''+@UserRegion+''' like ''%''+DMD.DropdownValue+''%'' and'

		END
		Set @SQLQuery= @SQLQuery + '
		'+@AccountNameWhere+'
		'+@ApplicableFormName+'
		'+@AccountCompanyRestrictionWhere+'

	) AS Rslt
	WHERE ('+Convert(varchar(20),@pPageNo)+' = 0 OR Rslt.Row BETWEEN '+Convert(varchar(20),@startNo)+' AND '+Convert(varchar(20),@endNo)+')
	ORDER BY Rslt.AccountName'

	Print (@SQLQuery)
	Exec (@SQLQuery)
	
	IF OBJECT_ID('tempdb.dbo.#TempTeamUser','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempTeamUser

	END
	
END
GO

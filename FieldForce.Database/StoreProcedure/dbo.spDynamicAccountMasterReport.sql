IF OBJECT_ID('dbo.spDynamicAccountMasterReport', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDynamicAccountMasterReport];
GO

CREATE PROCEDURE [dbo].[spDynamicAccountMasterReport]  
(
	@pParameterString varchar(max)= N'',
	@pUserId decimal = 0
)  
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	SET NOCOUNT ON;  
   
    CREATE TABLE #ASHT_CriteriaDetails
	(
		AutoId INT IDENTITY(1, 1),
		Value NVARCHAR(MAX)
	)

	INSERT INTO #ASHT_CriteriaDetails
	EXEC SplitStringByDelimiter @pParameterString, 'AND';

	Declare @UserRoleName varchar (100)
	Select @UserRoleName=UR.UserRoleName From tblUsers U
	Inner Join dbo.UserRole UR on U.RoleId=UR.UserRoleId
	Where U.UserId=@pUserId

	Create Table #TempTeamUser
	(
	 UserId int
	,ReportingToId int
	,DesignationName varchar (50)
	,Level int
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID


	End


	DECLARE @Position INT = 0,
		@Piece NVARCHAR(MAX) = '', 
		@StartIndex INT = 0,
		@NEWcriteria VARCHAR(MAX)= '', 
		@TYPE  VARCHAR(50) = ''

	SET @StartIndex = 1;
	
	SELECT @Position = COUNT(1) FROM #ASHT_CriteriaDetails
		
	WHILE @Position >= @StartIndex
	BEGIN

		SELECT @Piece = Value  FROM #ASHT_CriteriaDetails WHERE AutoId = @StartIndex
	 
		IF( RTRIM(LTRIM(@Piece)) = 'ReportType = 1' or RTRIM(LTRIM(@Piece)) = 'ReportType = 2' or RTRIM(LTRIM(@Piece)) = 'ReportType = 3' or RTRIM(LTRIM(@Piece)) = 'ReportType = 4')
		BEGIN

			SET @TYPE = RTRIM(LTRIM(@Piece));

		END 

		ELSE IF (RTRIM(LTRIM(@Piece)) != '')
		BEGIN

			SET @NEWcriteria = @NEWcriteria + ' AND ' + RTRIM(LTRIM(@Piece))

		END

		SET @StartIndex = @StartIndex + 1;

	END 

	DECLARE @SQLQuery VARCHAR(MAX) = ''

	Set @SQLQuery='
		SELECT 
			 CTM.CategoryName [Category]
			,AM.AccountName [Party Name__________]
			,AM.Address as [Address____________________________]
			,upper(Isnull(City.CityName,'''')+'', ''+Isnull(SM.StateName,'''')+'', ''+Isnull(CON.CountryName,'''')) as CityName
			,AM.PhoneNo
			,lower(AM.Email) as Email
			,AM.ContactPersonName
			,AM.ContactPersonPhoneNo
			,lower(AM.ContactPersonEmail) as ContactPersonEmail
			,AM.Location as [GoogleLocation_______________]
			,UPPER(UM.FirstName+'' ''+UM.LastName) as HandledByUser
			,AM.ERPAccountMasterId
		From tblAccountMaster AM
		Left Join tblUsers UM on AM.HandledByUserId=UM.UserId
		left join tblCategoryMaster CTM on AM.CategoryMasterId=CTM.CategoryMasterId
		Left Join tblCityMaster City on AM.CityId=City.CityID
		Left Join tblStateMaster SM on City.StateID=SM.StateID
		Left Join tblCountryMaster CON on SM.CountryID=CON.CountryID
		WHERE 1 = 1' 

	IF( @NEWcriteria <> '')
	BEGIN

		SET @SQLQuery = @SQLQuery + @NEWcriteria

	END

	IF( @pUserId > 0)
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND UM.UserId IN (SELECT UserId FROM #TempTeamUser) '

	END


	EXEC (@SQLQuery)

	IF OBJECT_ID('tempdb.dbo.#ASHT_CriteriaDetails','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #ASHT_CriteriaDetails

	END

	IF OBJECT_ID('tempdb.dbo.#TempTeamUser','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempTeamUser

	END
	
END
GO

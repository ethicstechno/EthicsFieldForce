IF OBJECT_ID('dbo.spDynamicTourPlanReport', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDynamicTourPlanReport];
GO

CREATE PROCEDURE spDynamicTourPlanReport 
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
		EXEC SplitStringByDelimiter @pParameterString, ' AND ';
	
		Create Table #TempTeamUser
		(
		 UserId int
		,ReportingToId int
		,DesignationName varchar (50)
		,Level int
		)

		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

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
	
	Set @SQLQuery='	SELECT 
			 UPPER(UM.FirstName+'' ''+UM.LastName) as UserName
			,Convert(varchar(10),TP.PlanDate,103) as PlanDate
			,upper(Isnull(City.CityName,'''')+'', ''+Isnull(SM.StateName,'''')+'', ''+Isnull(CON.CountryName,'''')) as CityName
			,Isnull(AM.AccountName,'''') as PartyName
			,Isnull(TP.Purpose,'''') as Purpose
			,isnull(TP.Remarks,'''') as Remarks
			, TP.DocumentNo
		From tblTourPlan TP
		Left Join tblUsers UM on TP.UserId=UM.UserId
		left join tblAccountMaster AM on TP.AccountMasterId=AM.AccountMasterId
		Left Join tblCityMaster City on TP.CityId=City.CityID
		Left Join tblStateMaster SM on City.StateID=SM.StateID
		Left Join tblCountryMaster CON on SM.CountryID=CON.CountryID
		WHERE 1 = 1'

	IF( @NEWcriteria <> '')
	BEGIN

		SET @SQLQuery = @SQLQuery + @NEWcriteria

	END

	--IF( @pUserId > 0)
	--BEGIN

	--	SET @SQLQuery = @SQLQuery +' AND UM.UserId IN (SELECT UserId FROM #TempTeamUser) '

	--END

	SET @SQLQuery = @SQLQuery +' ORDER BY upper(UM.FirstName+'' ''+UM.LastName),TP.PlanDate';

	print (@SQLQuery)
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

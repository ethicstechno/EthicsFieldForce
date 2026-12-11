IF OBJECT_ID('dbo.spDynamicVisitReport', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDynamicVisitReport];
GO

CREATE PROCEDURE [dbo].[spDynamicVisitReport]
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
	      ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS [Sr. No.]
		, (UM.FirstName + '' '' + UM.LastName)  As [User Name]
		, Format(Cast(V.CreateDateTime As Date), ''dd/MM/yyyy'') As [Visit Date]
		, CONVERT(VARCHAR(10), CAST(V.CreateDateTime AS TIME), 0) As [Visit Time]
		, CTM.CategoryName as [Visit Type]
		, Isnull(AM1.AccountName,TM.FromPlace)+'', ''+Isnull(AM1.Address,'''')+'', ''+Isnull(City1.CityName,'''') as [From Place____________________]
		, Isnull(AM.AccountName,TM.EndTripLocation)+'', ''+Isnull(AM.Address,'''')+'', ''+Isnull(City.CityName,'''')+Char(10)  as [To Place Address____________________]
		, ''Visit Google Location : ''+V.Location+''   |   ''+''Master Google Location : ''+AM.Location+''   |   Diff KM : ''+
		   Convert(varchar(20),Round(dbo.ETSFC_CalcDistanceKM (Isnull(AM.Latitude,0),Isnull(V.Latitude,0),Isnull(AM.Longitude,0),Isnull(V.Longitude,0)),2)) as [Google Location____________________]
		, V.ContactPersonName as [Visit To Person]
		, V.VisitDetails as [Visit Details____________________]
		, ''<a   href="javascript:void(0)" onclick=" APIUrlFunction(''''''+ V.FilePath + '''''' )">'' + Convert(varchar(20),''Image'') + ''</a>'' as Image
		, Isnull(V.MapKM,0)  as MapKM
		, CONVERT(VARCHAR(10), CAST(V.StartTime AS TIME), 0) As [Start Time]
		, CONVERT(VARCHAR(10), CAST(V.EndTime AS TIME), 0) As [End Time]
	From tblVisit V WITH (NOLOCK)
	INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = V.CreateBy AND  UM.DepartmentId<>1 
	LEFT JOIN tblTripMaster TM on V.TripId=Tm.TripId 
	INNER JOIN tblAccountMaster AM on V.AccountMasterId=AM.AccountMasterId
	INNER JOIN tblCityMaster City on AM.CityId=City.CityID
	INNER JOIN tblCategoryMaster CTM on V.CategoryMasterId=CTM.CategoryMasterId
	LEFT JOIN tblVisit V1 with (Nolock) on V.PreviousVisitId=V1.VisitId
	LEFT JOIN tblAccountMaster AM1 on V1.AccountMasterId=AM1.AccountMasterId
	LEFT JOIN tblCityMaster City1 on AM1.CityId=City1.CityID
	WHERE 1 = 1'	

	IF( @NEWcriteria <> '')
	BEGIN

		SET @SQLQuery = @SQLQuery + @NEWcriteria

	END

	IF( @pUserId > 0)
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND UM.UserId IN (SELECT UserId FROM #TempTeamUser) '

	END

		
	SET @SQLQuery = @SQLQuery +' ORDER BY V.CreateDateTime';

	--Print (@SQLQuery)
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

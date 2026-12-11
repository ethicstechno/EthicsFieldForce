IF OBJECT_ID('dbo.spDynamicTripReport', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDynamicTripReport];
GO

CREATE PROCEDURE [dbo].[spDynamicTripReport]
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
	
	DECLARE @SQLQuery VARCHAR(MAX) = ''
	Set @SQLQuery='
	SELECT 
		  ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS SerialNo
		, UPPER(UM.FirstName + '' '' + UM.LastName)  As UserName
		, Format(Cast(TM.CreateDateTime As Date), ''dd/MM/yyyy'') As TripDate	
		, CONVERT(VARCHAR(10), CAST(TM.CreateDateTime AS TIME), 0) As StartTime
		, TM.FromPlace as [StartLocation__________________________]
		, VTM.VehicleTypeName as [Vehicle]
		, ''<a   href="javascript:void(0)" onclick=" APIUrlFunction(''''''+ TM.StartMeterReadingPhoto + '''''' )">'' + Convert(varchar(20),TM.StartMeterReading) + ''</a>'' as [Start Reading]
		, CONVERT(VARCHAR(10), CAST(TM.TripCompletionDateTime AS TIME), 0) As EndTime
		, ISNULL(TM.EndTripLocation,'''') As [EndLocation__________________________]
		, ''<a   href="javascript:void(0)" onclick=" APIUrlFunction(''''''+ TM.EndMeterReadingPhoto + '''''' )">'' + Convert(varchar(20),TM.EndMeterReading) + ''</a>'' as [End Reading]
		, TM.ActualKm as [Reading KM]
		, Round(Isnull(TM.TotalTripKm,0)+Isnull(V.TotalTripKm,0),2)  as [Map KM]
		, Convert(Varchar(20),Isnull(V.VisitCount,0)) as [Visit Count]
		, TM.Remarks as [Remarks_______________]
		, 1 AS allowprint
		,''TripReport.rpt'' AS reportname
		,6 AS RedirectFormId
		,1 AS DocumentId
		,1 AS MapRoute
		, Format(Cast(TM.CreateDateTime As Date), ''dd/MM/yyyy'') As Date
	    ,UM.UserId
	FROM tblTripMaster TM WITH (NOLOCK)
	INNER JOIN tblVehicleTypeMaster VTM WITH (NOLOCK) ON VTM.VehicleTypeId = TM.VehicleTypeId
	INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = TM.UserId
	LEFT JOIN (Select 
				V.TripId
				,Sum(Isnull(V.MapKM,0)) as TotalTripKm
				,Sum(Case When Isnull(V.VisitId,0)>0 Then 1 Else 0 end) as VisitCount
				From tblVisit V WITH (NOLOCK) 
				Group by 
				V.TripId
				) as V	ON V.TripId = TM.TripId
	WHERE 1 = 1' + @NEWcriteria ;


	IF(@TYPE = 'ReportType = 2')
	 BEGIN

		 SET @SQLQuery = @SQLQuery +' AND ISNULL(TM.IsTripCompleted,0) = 1';

	 END


		
	IF(@TYPE = 'ReportType = 3')
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND ISNULL(TM.IsTripCompleted,0)=0';

	END

	--print (@SQLQuery)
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

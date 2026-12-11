IF OBJECT_ID('dbo.spDynamicAttendanceReport', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDynamicAttendanceReport];
GO

CREATE PROCEDURE [dbo].[spDynamicAttendanceReport]
(
	@pParameterString varchar(max)=N'',
	@pUserId decimal = 0
)  
AS    
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	SET NOCOUNT ON;  

	DECLARE @pStartDate Date = NULL,
			@pEndDate Date = NULL

	--Set @pParameterString=@pParameterString+(Case when @pUserId>0 then ' AND UM.UserId = '+Convert(varchar(20),@pUserId) end)
	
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
		@NEWcriteria varchar(MAX)= '', 
		@TYPE  varchar(50) = ''

	SET @StartIndex = 1;
	
	SELECT @Position = COUNT(1) FROM #ASHT_CriteriaDetails
		
	WHILE @Position >= @StartIndex
	BEGIN

		SELECT @Piece = Value  FROM #ASHT_CriteriaDetails WHERE AutoId = @StartIndex

		IF( RTRIM(LTRIM(@Piece)) = 'ReportType = 1' or RTRIM(LTRIM(@Piece)) = 'ReportType = 2' or RTRIM(LTRIM(@Piece)) = 'ReportType = 3' or RTRIM(LTRIM(@Piece)) = 'ReportType = 4')
		BEGIN

			SET @TYPE = RTRIM(LTRIM(@Piece));
			

		END 

		IF( RTRIM(LTRIM(@Piece)) Like 'Convert(date,UA.PunchInDateTime) >=%')
		BEGIN

			SET @pStartDate = Replace(Right(@Piece,12),'''','')
			
		END 

		IF(RTRIM(LTRIM(@Piece)) Like 'Convert(date,UA.PunchInDateTime) <=%')
		BEGIN

			SET @pEndDate =  Replace(Right(@Piece,12),'''','')

		END 

		ELSE IF (RTRIM(LTRIM(@Piece)) != '' AND RTRIM(LTRIM(@Piece)) not like 'ReportType =%') 
		BEGIN

			SET @NEWcriteria = @NEWcriteria + ' AND ' + RTRIM(LTRIM(@Piece))

		END



		SET @StartIndex = @StartIndex + 1;

	END 
	
	
	CREATE TABLE #Calendar
	(
 		AutoId INT IDENTITY(1,1)
		,CalendarDate DATE
		,DAYNAME VARCHAR (20)
	)

	DECLARE @sdate DATE = @pStartDate
	,@edate DATE = @pEndDate;

	WITH dates_CTE (DATE) AS (
		SELECT @sdate 
	UNION ALL
		SELECT DATEADD(day, 1, date)
		FROM dates_CTE
		WHERE DATE < @edate
	)

	INSERT INTO #Calendar
	SELECT DATE,DATENAME(dw,date) as DAYNAME from dates_CTE;


	Create Table #TempVisitHours
	(
		 UserId numeric (18,0)
		,VisitDate date
		,VisitHours numeric (18,2)
		,VisitMinuts numeric (18,2)
	)
	Insert Into #TempVisitHours
	Select
		 SF.CreateBy as UserId
		,Convert(date,SF.CreateDateTime) as VisitDate
		,sum(Isnull(DATEDIFF(MINUTE,SF.StartTime,SF.EndTime),0))/60 as VisitHours 
		,sum(Isnull(DATEDIFF(MINUTE,SF.StartTime,SF.EndTime),0))%60 as VisitMinuts
	from tblVisit SF 
	Inner Join #Calendar C on Convert(date,SF.CreateDateTime)=C.CalendarDate 
	Group by
		 SF.CreateBy
		,Convert(date,SF.CreateDateTime)

	DECLARE @SQLQuery VARCHAR(MAX) = ''

	SET @SQLQuery='
			SELECT 
			  ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS SerialNo
			, UPPER(UM.FirstName + '' '' + UM.LastName) As UserName
			, Format(Cast(UM.CalendarDate As Date), ''dd/MM/yyyy'') As Date
			, CONVERT(VARCHAR(10), CAST(UA.PunchInDateTime AS TIME), 0) as PunchInTime
			, CONVERT(VARCHAR(10), CAST( UA.PunchOutDateTime AS TIME), 0) as PunchOutTime
			,  (Case When UM.DayName=''Sunday'' Then ''W'' 
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)>=8 then ''P''
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)>=4 and Isnull(TVH.VisitHours,0)<8 then ''H''
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)<4  then ''A''
					Else Isnull(UA.AttendanceStatus,''A'') End) as Status
			, COUNT((TM.TripId)) As [Trips Count]
			, SUM(Isnull(TM.VisitCount,0)) As [Visit Count]
			, Sum(Isnull(TM.TotalTripKm,0)) As [Map Km]
			, Sum(Isnull(TM.ActualKm,0)) As [Reading Km]
			, Isnull(TVH.VisitHours,0) As [Visit Hours]
		From ( Select 
					 C.CalendarDate
					,C.DayName
					,U.UserId
					,U.FirstName
					,U.LastName
					,U.CompanyMobileNo
					,U.PersonalMobileNo
					,U.ZoneId 
				From #Calendar C
			   Inner Join tblUsers U on C.AutoId*-1<>U.UserId
			 ) UM
		LEFT JOIN tblUserAttendance UA WITH (NOLOCK) on UM.UserId=UA.UserId and UM.CalendarDate=Convert(Date,UA.PunchInDateTime)
		LEFT JOIN (Select 
				    TM.AttendanceId
				   ,TM.TripId
				   ,Round(TM.TotalTripKm+Sum(Isnull(V.MapKM,0)),2) as TotalTripKm
				   ,TM.ActualKm
				   ,Sum(Case When Isnull(V.VisitId,0)>0 Then 1 Else 0 end) as VisitCount
				   From tblTripMaster TM WITH (NOLOCK) 
				   LEFT JOIN tblVisit V WITH (NOLOCK) on TM.TripId=V.TripId
				   Group by 
				    TM.AttendanceId
				   ,TM.TripId
				   ,TM.TotalTripKm
				   ,TM.ActualKm
				   ) as TM	ON UA.AttendanceId = TM.AttendanceId
		LEFT JOIN tblZoneMaster ZM With (Nolock) on UM.ZoneId=ZM.ZoneID	  
		Left Join #TempVisitHours TVH on UM.UserId=TVH.UserId and UM.CalendarDate=TVH.VisitDate
		WHERE 1 = 1 ' 

	IF( @NEWcriteria <> '')
	BEGIN

		SET @SQLQuery = @SQLQuery + @NEWcriteria

	END

	IF(@TYPE = 'ReportType = 2')
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND Isnull(UA.AttendanceStatus,''A'')=''P''';

	END


	IF(@TYPE = 'ReportType = 3')
	BEGIN

		SET @SQLQuery = @SQLQuery +' AND Isnull(UA.AttendanceStatus,''A'')=''A''';

	END

	SET @SQLQuery = @SQLQuery + 'Group By 
		  UM.UserId
		, UM.CalendarDate
		, Isnull(UA.AttendanceId,0)
		, (Case When Isnull(UA.AttendanceId,0)=0 and UM.DayName=''Sunday'' Then ''W'' Else Isnull(UA.AttendanceStatus,''A'') End)
		, (UM.FirstName + '' '' + UM.LastName)
		, UM.CompanyMobileNo
		, ZM.ZoneName
		, UA.PunchInLocation
		, UA.PunchOutLocation
		, UA.PunchInDateTime
		, UA.PunchOutDateTime
		, UM.CalendarDate
		, (Case When UM.DayName=''Sunday'' Then ''W'' 
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)>=8 then ''P''
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)>=4 and Isnull(TVH.VisitHours,0)<8 then ''H''
					When UM.DayName<>''Sunday'' and Isnull(TVH.VisitHours,0)<4  then ''A''
					Else Isnull(UA.AttendanceStatus,''A'') End)
		,TVH.VisitHours
		'

	SET @SQLQuery = @SQLQuery +' ORDER BY (UM.FirstName + '' '' + UM.LastName), Cast(UM.CalendarDate As Date) ';

	--PRINT (@SQLQuery)
	EXEC  (@SQLQuery)


	
	IF OBJECT_ID('tempdb.dbo.#ASHT_CriteriaDetails','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #ASHT_CriteriaDetails

	END

	 IF OBJECT_ID('tempdb.dbo.#TempTeamUser','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempTeamUser

	END

	IF OBJECT_ID('tempdb.dbo.#Calendar','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #Calendar

	END

	IF OBJECT_ID('tempdb.dbo.#ASHT_CriteriaDetails','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #ASHT_CriteriaDetails

	END
	
END
GO

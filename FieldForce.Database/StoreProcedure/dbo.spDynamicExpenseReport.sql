IF OBJECT_ID('dbo.spDynamicExpenseReport', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDynamicExpenseReport];
GO

CREATE Proc [dbo].[spDynamicExpenseReport] 
(
	@pParameterString varchar(max)= '',
	@pUserId decimal = 0
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	SET NOCOUNT ON;
	 
    Declare @SQLQuery varchar (Max)

	CREATE TABLE #ASHT_CriteriaDetails
	(
		AutoId INT IDENTITY(1, 1),
		Value NVARCHAR(MAX)
	)

	INSERT INTO #ASHT_CriteriaDetails
	EXEC SplitStringByDelimiter @pParameterString, 'AND';

	DECLARE @Position INT, @Piece NVARCHAR(MAX), @StartIndex INT, @NEWcriteria varchar(max)= '', @TYPE  varchar(50);

	SET @StartIndex = 1;
	select @Position =Count(1) FROM #ASHT_CriteriaDetails
		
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

	SET @SQLQuery='SELECT 
			  ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS SerialNo 
			, Format(Cast(EM.ExpenseDate As Date), ''dd/MM/yyyy'') As ExpenseDate
			, UPPER(UM.FirstName + '''' + UM.LastName) As UserName
			, ETPM.ExpenseTypeName as [Expense Type]
			, VTM.VehicleTypeName as [Vehicle]
			, CMM.ControlModeName as [Control Mode]
			, (Case When Isnull(UA.AttendanceId,0)=0 and datename(dw,UA.PunchInDateTime)=''Sunday'' Then ''W'' Else Isnull(UA.AttendanceStatus,''A'') End) as Status
			, Isnull(V.VisitCount,0) as [Visit Count]
			, EM.MapKm as [Map KM]
			, EM.ActualKm [Reading KM]
			, EM.EligibleAmount [Eligible Amount]
			, ''<a   href="javascript:void(0)" onclick=" APIUrlFunction(''''''+ EM.DocumentPath + '''''' )">'' + Convert(varchar(20),EM.ExpenseAmount) + ''</a>'' as [Expense Amount]
			, Isnull(EM.ApprovedAmount,0) as [Approved Amount]
			, EM.Remarks
			, (Case When Isnull(ExpenseApprovedByFirstStatusId,0)=0 then ''Pending'' When Isnull(ExpenseApprovedByFirstStatusId,0)=1 and Isnull(ExpenseApprovedBySecondStatusId,0)=0 then ''Head Approved'' When (Isnull(ExpenseApprovedByFirstStatusId,0)=2 or Isnull(ExpenseApprovedBySecondStatusId,0)=2) Then ''Reject'' When (Isnull(ExpenseApprovedByFirstStatusId,0)=1 and Isnull(ExpenseApprovedBySecondStatusId,0)=1) then ''Approved'' else '''' end) as [Approval Status]
			,1 as DrillDown
		FROM tblExpense EM WITH (NOLOCK)
		INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = EM.UserId
		INNER JOIN tblExpenseStatusMaster ETM WITH (NOLOCK) ON ETM.ExpenseStatusID = EM.StatusId
		INNER JOIN tblCityMaster CM ON CM.CityID = UM.CityID
		INNER JOIN tblCityCategoryMaster CCM ON CCM.CityCategoryId = CM.CityCategoryId
		INNER JOIN tblExpenseTypeMaster ETPM ON ETPM.ExpenseTypeId = EM.ExpenseTypeId
		INNER JOIN tblControlModeMaster CMM ON CMM.ControlModeId = EM.ControlModeId
		INNER JOIN tblVehicleTypeMaster VTM ON VTM.VehicleTypeId = EM.VehicleTypeId
		LEFT JOIN tblUserAttendance UA ON EM.UserId=UA.UserId and Convert(date,UA.PunchInDateTime) = Convert(date,EM.ExpenseDate) 
		LEFT JOIN (Select 
				V.CreateBy as UserId
				,Convert(date,V.CreateDateTime) as VisitDate
				,Sum(Case When Isnull(V.VisitId,0)>0 Then 1 Else 0 end) as VisitCount
				From tblVisit V WITH (NOLOCK) 
				Group by 
				    V.CreateBy
				,Convert(date,V.CreateDateTime)
			) as V	ON V.UserId = EM.UserId and V.VisitDate=EM.ExpenseDate
		WHERE 1= 1' + @NEWcriteria ;

	 IF(@TYPE = 'ReportType = 2')
	 BEGIN

		SET @SQLQuery = @SQLQuery +' AND EM.IsExpenseApproved Is null and EM.IsExpenseRejected Is null';

	 END

	 IF(@TYPE = 'ReportType = 3')
	 BEGIN

		SET @SQLQuery = @SQLQuery +' AND EM.IsExpenseApproved = 1';

	 END

	 IF(@TYPE = 'ReportType = 4')
	 BEGIN

		SET @SQLQuery = @SQLQuery +' AND EM.IsExpenseRejected = 1 ';

	 END

	 SET @SQLQuery = @SQLQuery +' ORDER BY ExpenseId DESC';

	 print(@SQLQuery)
	 EXEC (@SQLQuery)
	
	IF OBJECT_ID('tempdb.dbo.#ASHT_CriteriaDetails','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #ASHT_CriteriaDetails

	END
	
END
GO

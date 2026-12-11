IF OBJECT_ID('dbo.SpDashboardDetailsGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[SpDashboardDetailsGet];
GO

CREATE Proc [dbo].[SpDashboardDetailsGet]
(
 @pUserId numeric (18,0)
,@pFromDate date='1990-01-01'
,@pToDate Date='1990-01-01'
,@pReportGroupBy varchar (100)
,@pParameterString varchar (Max)
,@pFilter varchar (100)
,@pFilterParameterString varchar (100)
,@TitleName varchar (100)
)
As
Begin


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
	

Declare @Type int=2
Declare @TotalUsersCount numeric (18,0)
Select @TotalUsersCount=Count(UserId) From tblUsers Where IsActive=1

--Declare  @TitleName varchar (100)='Total Users'

IF @TitleName='Total Users'
Begin

	Select 
		  ROW_NUMBER() OVER (Order By (Select 1)) As [Sr. No.] 
		, (UM.FirstName + ' ' + UM.LastName) As [User Name]
		 ,UM.UserId
		, UCG.UserCategoryGradeName as [User Grade]
		, UM.CompanyMobileNo as [Mobile No]
		, Convert(varchar(5),Min(UA.PunchInDateTime),108) as [In Time]
		, Convert(varchar(5),Max(UA.PunchOutDateTime),108) as [Out Time]
		, ISNULL(UA.AttendanceStatus,'A') As [Status]
		, (Select Count(1) From tblVisit V Where V.CreateBy=UM.UserId and Convert(Date,V.CreateDateTime)=Convert(Date,GetDate())) as [Visit Count]
		, Max(UM.LastLoginDateTime) as [Last Login DateTime]
		,1 AS allowprint
		,'TripReport.rpt' AS reportname
		,6.0 AS RedirectFormId
		,1 AS DocumentId
		,1 AS MapRoute
		--,Format(Cast(UM.CreateDateTime As Date), 'dd/MM/yyyy') As Date		
	From tblUsers UM WITH (NOLOCK)
	LEFT JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId AND Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
	LEFT JOIN tblUserCategoryGrades UCG on UM.UserCategoryGradeId=UCG.UserCategoryGradeId
	Where (Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date) or UA.AttendanceId Is null) and UM.IsActive=1  
	and UM.UserId in (Select UserId From #TempTeamUser)
	Group by 
 	  UCG.UserCategoryGradeName
	, (UM.FirstName + ' ' + UM.LastName)
    , UM.CompanyMobileNo
	, ISNULL(UA.AttendanceStatus,'A')
	, UM.LastName
	, UM.UserId
	  Order by 
	 (UM.FirstName + ' ' + UM.LastName) 
	, UM.CompanyMobileNo
	, UM.UserId

End
Else IF @TitleName='Present Users'
Begin
	
	Select 
		 ROW_NUMBER() OVER (Order By (Select 1)) As [Sr. No.] 
		, (UM.FirstName + ' ' + UM.LastName) As [User Name]
		, UCG.UserCategoryGradeName as [User Grade]
		, UM.CompanyMobileNo as [Mobile No]
		, Convert(varchar(5),Min(UA.PunchInDateTime),108) as [In Time]
		, Convert(varchar(5),Max(UA.PunchOutDateTime),108) as [Out Time]
		, ISNULL(UA.AttendanceStatus,'A') As [Status]
		, (Select Count(1) From tblVisit V Where V.CreateBy=UM.UserId and Convert(Date,V.CreateDateTime)=Convert(Date,GetDate())) as [Visit Count]
	From tblUsers UM WITH (NOLOCK)
	INNER JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId and Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
	LEFT JOIN tblUserCategoryGrades UCG on UM.UserCategoryGradeId=UCG.UserCategoryGradeId
	Where UA.AttendanceId>0 and Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date) and UM.IsActive=1 and UM.UserId in (Select UserId From #TempTeamUser)
	Group by
	  UCG.UserCategoryGradeName
	, (UM.FirstName + ' ' + UM.LastName) 
	, UM.CompanyMobileNo
	, ISNULL(UA.AttendanceStatus,'A') 
	, UM.UserId
End
Else IF @TitleName='Absent Users'
Begin
	
	Select  
	      ROW_NUMBER() OVER (Order By (Select 1)) As [Sr. No.] 
		, (UM.FirstName + ' ' + UM.LastName) As [User Name]
		, UCG.UserCategoryGradeName as [User Grade]
		, UM.CompanyMobileNo as [Mobile No]
		, (Case When Isnull(LA.LeaveApplicationId,0)>0 Then 'L' Else 'A' end) As [Status]
	From tblUsers UM WITH (NOLOCK)
	Left Join tblLeaveApplication LA WITH (NOLOCK) ON LA.UserId = UM.UserId and UM.IsActive=1 and LA.LeaveApprovalStatus=1 and LA.LeaveFromDate<= CAST(GetDate() As Date) and LA.LeaveToDate>= CAST(GetDate() As Date)
	LEFT JOIN tblUserCategoryGrades UCG on UM.UserCategoryGradeId=UCG.UserCategoryGradeId
	LEFT JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId AND Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
	Where UA.PunchInDateTime is null and UM.IsActive=1 and UM.UserId in (Select UserId From #TempTeamUser)
	Order by
	  (UM.FirstName + ' ' + UM.LastName) 
	, UM.CompanyMobileNo
	, ISNULL(UA.AttendanceStatus,'A') 
	, UM.UserId
 

End
Else IF @TitleName='Todays Visit'
Begin
	
	Select 
		  ROW_NUMBER() OVER (Order By ZM.ZoneName,(UM.FirstName + ' ' + UM.LastName) ,V.VisitId) As SerialNo 
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, Isnull(AM1.AccountName,TM.FromPlace)+', '+Isnull(AM1.Address,'')+', '+Isnull(City1.CityName,'') as FromPlace
		, Isnull(AM.AccountName,TM.ToPlace)+', '+Isnull(AM.Address,'')+', '+Isnull(City.CityName,'') as ToPlace
		, V.Location as ToGoogleLocation
		--, Isnull(AM.AccountName,TM.EndTripLocation)+', '+Isnull(AM.Address,'')+', '+Isnull(City.CityName,'')+Char(10)+' | Goolge Location : '+V.Location as EndTripLocation
		--, SUBSTRING(TM.FromPlace, 0, charindex(',', FromPlace, 0)) As FromPlace
		--, SUBSTRING(TM.ToPlace, 0, charindex(',', ToPlace, 0)) As ToPlace
		, Isnull(V.MAPKM,TM.TotalTripKm) as TotalKM
		, V.CreateDateTime as VisitDateTime
		, V.StartTime
		, V.EndTime
		--, TM.ActualKm
		--, ZM.ZoneName
	From tblVisit V WITH (NOLOCK)
	INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = V.CreateBy  AND Cast(V.CreateDateTime As Date)=CAST(GetDate() As Date) 
	INNER JOIN tblTripMaster TM on V.TripId=Tm.TripId AND Cast(TM.CreateDateTime As Date)=CAST(GetDate() As Date) 
	INNER JOIN tblAccountMaster AM on V.AccountMasterId=AM.AccountMasterId
	INNER JOIN tblCityMaster City on AM.CityId=City.CityID
	LEFT JOIN tblVisit V1 with (Nolock) on V.PreviousVisitId=V1.VisitId
	LEFT JOIN tblAccountMaster AM1 on V1.AccountMasterId=AM1.AccountMasterId
	LEFT JOIN tblCityMaster City1 on AM1.CityId=City1.CityID
	LEFT JOIN tblZoneMaster ZM on UM.ZoneId=ZM.ZoneID
	Where Convert(date,V.CreateDateTime)=Convert(Date,Getdate()) and V.CreateBy in (Select UserId From #TempTeamUser)
	Order by 
	  ZM.ZoneName
	,(UM.FirstName + ' ' + UM.LastName) 
	,V.VisitId
 


End
			

End
GO

IF OBJECT_ID('dbo.SpDashboardSummaryGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[SpDashboardSummaryGet];
GO

CREATE Proc [dbo].[SpDashboardSummaryGet]
(
 @pUserId numeric (18,0)
,@pFilterParameterString varchar (max)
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
	

Declare @Type int=1
Declare @TotalUsersCount numeric (18,0)
Select @TotalUsersCount=Count(UserId) From tblUsers Where IsActive=1

IF @TitleName='Total Users'
Begin

		Select 
			'Total Users' AS Label1, 
			 Count(UserId) As Value1,
			 Convert(numeric(18,2),Count(UserId)/@TotalUsersCount*100) as Result
		From tblUsers Where IsActive=1 and UserId  in (Select UserId From #TempTeamUser)

End
Else IF @TitleName='Present Users'
Begin
	
			
		Select 
			'Present Users' AS Label1, 
			Count(UM.UserId) As Value1,
			Convert(numeric(18,2),Count(UM.UserId)/@TotalUsersCount*100) as Result
		From tblUsers UM WITH (NOLOCK)
		LEFT JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId
			AND Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
		WHERE UA.AttendanceStatus = 'P' and UM.IsActive=1 and UM.UserId  in (Select UserId From #TempTeamUser)


End
Else IF @TitleName='Absent Users'
Begin
	

		Select 
			'Absent Users' AS Label1, 
			Count(UM.UserId) As Value1,
			Convert(numeric(18,2),Count(UM.UserId)/@TotalUsersCount*100) as Result
		From tblUsers UM WITH (NOLOCK)
		LEFT JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId
			AND Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
		WHERE UA.AttendanceStatus IS NULL and UM.IsActive=1 and UM.UserId  in (Select UserId From #TempTeamUser)



End
Else IF @TitleName='Todays Visit'
Begin
	

		Select 
			'Todays Visit' AS Label1, 
			Count(UM.UserId) As Value1,
			Convert(numeric(18,2),Count(UM.UserId)/@TotalUsersCount*100) as Result
		From tblVisit V WITH (NOLOCK)
		INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = V.CreateBy AND Cast(V.CreateDateTime As Date)=CAST(GetDate() As Date) 
		WHERE UM.IsActive=1 and Convert(date,V.CreateDateTime)=Convert(Date,Getdate()) and V.CreateBy in (Select UserId From #TempTeamUser)



End
			

End
GO

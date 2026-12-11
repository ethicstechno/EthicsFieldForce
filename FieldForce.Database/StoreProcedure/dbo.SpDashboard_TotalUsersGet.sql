IF OBJECT_ID('dbo.SpDashboard_TotalUsersGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[SpDashboard_TotalUsersGet];
GO

CREATE Proc [dbo].[SpDashboard_TotalUsersGet]
(
 @pUserId numeric (18,0)=0
,@pFromDate date=''
,@pToDate Date=''
,@pReportGroupBy varchar (100)=''
,@pParameterString varchar (Max)=''
,@pFilter varchar (100)=''
)
As
Begin


Declare @TotalUsersCount numeric (18,0)
Select @TotalUsersCount=Count(UserId) From tblUsers Where IsActive=1


Select 
	 Upper(UM.FirstName+' '+UM.LastName) as UserName
	,UM.CompanyMobileNo as MobileNo
	,Isnull(UA.AttendanceStatus,'A') as AttendanceStatus 
	,'' as TableName
	,0 as ReferenceId
	,'' as Column1
	,'' as Column2
	,'' as Value1
	,'' as Value2
	,'' as ReportGroupBy
	,'' as BackReportGroupBy
	,'' as ParameterString	
	,'' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,'' as Filter
	,0 as PopUpScreenFlag
From tblUsers UM
LEFT JOIN tblUserAttendance UA WITH (NOLOCK) ON UA.UserId = UM.UserId
	AND Cast(UA.PunchInDateTime As Date) = CAST(GetDate() As Date)
		
Where UM.IsActive=1
			

End
GO

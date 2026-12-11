IF OBJECT_ID('dbo.spERP_CollectionTargetDataTransfer', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spERP_CollectionTargetDataTransfer];
GO

CREATE Proc [dbo].[spERP_CollectionTargetDataTransfer]
as
Begin
	Truncate table FFMSReports..rpt_tblCollectionTarget

	Insert into FFMSReports..rpt_tblCollectionTarget
	exec spERP_Collection_vs_Target 




	
	Delete from FFMSReports..rpt_tblUserDashboardData Where ReportSetupId=28

Create Table #TempTeamUser
(
UserId int
,ReportingToId int
,DesignationName varchar (50)
,Level int
)

	Create Table #TempUserMaster
	(
	ERPEmployeeId numeric (18,0)
	)

	Create Table #UserList
	(
	 AutoId int identity (1,1)
	,UserId int 
	)
	Insert into #UserList
	Select UserId From tblUsers Where DepartmentId<>1 

	Declare @StartId int=1
	Declare @EndId int =(Select Count(1) From #UserList)

	Declare @UserId int

	While @StartId<=@EndId
	Begin

	Select @UserId=UserId From #UserList where AutoId=@StartId

	Truncate table #TempTeamUser
	
	Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
	Exec ETSSP_GetTopToBottomHierarchyWiseUserList @UserId

	Truncate table #TempUserMaster

	Insert into #TempUserMaster 
	Select ERPEmployeeId From tblUsers AM 
	Where 
	AM.UserId in (Select UserId From #TempTeamUser)

Insert into FFMSReports..rpt_tblUserDashboardData
Select 
@UserId as UserId
,28 as ReportSetupId 
,N'Total Target										:   ₹ '+ isnull(convert(varchar(20),Convert(int,Round(sum(T.TargetAmt),0))),0)+
N'		Due Target		:   ₹ '+ isnull(convert(varchar(20),Convert(int,Round(sum(T.overdueamt),0))),0)
 as TitleLine1

,N'Total Collection		:   ₹ '+ isnull(convert(varchar(20),Convert(int,Round(sum(t.CollectionAmt),0))),0) as TitleLine2

,N'Pending Target			:   ₹ '+ isnull(convert(varchar(20),Convert(int,Round((sum(t.overdueamt)-sum(t.CollectionAmt)),0))),0)as TitleLine3

,N'Achieve %											:   ₹ '+convert(varchar(20),Convert(int,Round((case when sum(t.overdueamt)>0 and sum(t.CollectionAmt)>0 then (sum(t.CollectionAmt)/sum(t.overdueamt))*100 else 0 end ),0))) + '   % 'as TitleLine4

 from 

(		select sum(oo.TargetAmt)TargetAmt,0 as CollectionAmt,0 as overdueamt,oo.ExecutiveId From FFMSReports..rpt_tblCollectionTarget OO 
		Inner Join tblUsers AM on  OO.ExecutiveId=am.ERPEmployeeId
		where TableName='target' and convert(date,DATEADD(mm, DATEDIFF(m,0,GETDATE()),0))>oo.DocumentDate 
		group by oo.ExecutiveId
		union all
		select 0 as TargetAmt,sum(oo.CollectionAmt)CollectionAmt,0 as overdueamt,oo.ExecutiveId From FFMSReports..rpt_tblCollectionTarget OO 
		Inner Join tblUsers AM on  OO.ExecutiveId=am.ERPEmployeeId
		where OO.TableName='collection' and month(OO.DocumentDate)=MONTH(GETDATE()) and year(OO.DocumentDate)=year(GETDATE())
		group by oo.ExecutiveId
		union all
		Select  0 as TargetAmt,0 as CollectionAmt, Sum(Case When OO.DueDate<convert(Date,Getdate()) then OO.OSAmount else 0 end) as overdueamt,OO.RepresentativeAccountMasterId From FFMSReports..rpt_tblOutstandingReport OO
		group by OO.RepresentativeAccountMasterId
		Having Sum(OSAmount)<>0)T
		Inner Join #TempUserMaster AM on  T.ExecutiveId=am.ERPEmployeeId
		

Set @StartId=@StartId+1


End	

Drop Table #TempUserMaster
Drop Table #TempTeamUser
Drop Table #UserList

End


---exec spERP_CollectionTargetDataTransfer
GO

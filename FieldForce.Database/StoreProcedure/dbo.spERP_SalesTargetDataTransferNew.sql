IF OBJECT_ID('dbo.spERP_SalesTargetDataTransferNew', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spERP_SalesTargetDataTransferNew];
GO

CREATE Proc [dbo].[spERP_SalesTargetDataTransferNew]
as
Begin
	Truncate table FFMSReports..rpt_tblSalesTargetNew

	Insert into FFMSReports..rpt_tblSalesTargetNew
	exec spERP_Sales_vs_Target 0




	
	Delete from FFMSReports..rpt_tblUserDashboardData Where ReportSetupId=27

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
	Where AM.UserId in (Select UserId From #TempTeamUser)

Insert into FFMSReports..rpt_tblUserDashboardData
Select 
@UserId as UserId
,27 as ReportSetupId 
,N'Total Target								:   '+isnull(convert(varchar(20),Convert(int,Round(Sum(ProjectionQty),0))),0) +
'		 Box' +N'							|   ₹  ' + isnull(convert(varchar(20),Convert(int,Round(Sum(ProjectionAmt),0))),0)  as TitleLine1

,N'Total Sales									 :   '+isnull(convert(varchar(20),Convert(int,Round(Sum(quantity),0))),0) +
'		 Box' +N'							|   ₹  ' + isnull(convert(varchar(20),Convert(int,Round(Sum(ItemAmount),0))),0)as TitleLine2

,N'Pending Target				:   '+isnull(convert(varchar(20),Convert(int,Round((Sum(ProjectionQty)-sum(quantity)),0))),0) +
'		 Box' +N'							|   ₹  ' + isnull(convert(varchar(20),Convert(int,Round((Sum(ProjectionAmt)-sum(ItemAmount)),0))),0)as TitleLine3

,N'Achieve %									 	:   '+convert(varchar(20),Convert(int,Round((case when Sum(ProjectionQty)>0 and Sum(quantity)>0 then (Sum(quantity)/Sum(ProjectionQty))*100 else 0 end ),0)))+
' %		Box' +N'							|   ₹  '+
convert(varchar(20),Convert(int,Round((case when Sum(ProjectionAmt)>0 and Sum(ItemAmount)>0 then (Sum(ItemAmount)/Sum(ProjectionAmt))*100 else 0 end ),0))) + '   % 'as TitleLine4
	From FFMSReports..rpt_tblSalesTargetNew O
	inner Join #TempUserMaster AM on  O.RepresentativeAccountMasterId=am.ERPEmployeeId --or  O.SalesCordinatorId=am.ERPEmployeeId
	where  month(O.FromDate)=MONTH(GETDATE()) and year(O.FromDate)=year(GETDATE())
	--where month(O.FromDate)=07 and year(O.FromDate)=2023
	Having Sum(quantity)<>0 or Sum(ProjectionQty)<>0

	
Set @StartId=@StartId+1


End	

Drop Table #TempUserMaster
Drop Table #TempTeamUser
Drop Table #UserList

End

--exec spERP_SalesTargetDataTransferNew
GO

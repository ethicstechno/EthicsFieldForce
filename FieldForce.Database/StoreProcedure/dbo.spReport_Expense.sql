IF OBJECT_ID('dbo.spReport_Expense', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReport_Expense];
GO

CREATE Proc [dbo].[spReport_Expense]
(
 @pUserId numeric (18,0)
,@pFromDate date
,@pToDate Date
,@pReportGroupBy varchar (100)
,@pParameterString varchar (Max)
,@pFilter varchar (100)
,@pFilterParameterString varchar (Max)
)
As
Begin
		Create Table #TempTeamUser
		(
		 UserId int
		,ReportingToId int
		,DesignationName varchar (50)
		,Level int
		)
	
		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId


		Declare @FilterWhere varchar (Max)
		Set @FilterWhere=(Case When @pFilter='None' Then '' Else '' End)

	Create Table #TempEV
	(
		 TableName varchar (100)
		,CurrentFormId numeric (18,0)
		,UserId numeric (18,0)
		,UserName varchar (100)
		,ExpenseDate date
		,CityName varchar (100)
		,VehicleTypeName varchar (100)
		,ControlModeName varchar (100)
		,ExpenseTypeId numeric (18,0)
		,ExpenseTypeName varchar (100)
		,EligibleAmount numeric (18,2)
		,ExpenseAmount numeric (18,2)
		,ApprovedAmount numeric (18,2)
		,MapKm numeric (18,2)
		,ActualKm numeric (18,2)
	)
	
	Declare @SQLQuery varchar (Max)

	Set @SQLQuery='
	Insert Into #TempEV
	SELECT 
		 ''tblExpense'' as TableName
		,E.ExpenseId as CurrentFormId
		,E.UserId 
		,upper(U.FirstName+'' ''+U.LastName) as UserName
		,Convert(date,E.ExpenseDate) as ExpenseDate
		,City.CityName
		,VTM.VehicleTypeName
		,CMM.ControlModeName
		,E.ExpenseTypeId
		,ETM.ExpenseTypeName
		,E.EligibleAmount
		,E.ExpenseAmount
		,E.ApprovedAmount
		,E.MapKm
		,E.ActualKm
	From tblExpense E
	Inner Join tblExpenseTypeMaster ETM on E.ExpenseTypeId=ETM.ExpenseTypeId
	Inner Join tblCityMaster City on E.CityId=City.CityID
	Inner Join tblVehicleTypeMaster VTM on E.VehicleTypeId=VTM.VehicleTypeId
	Inner Join tblUsers U on E.UserId=U.UserId
	Inner Join tblControlModeMaster CMM on E.ControlModeId=CMM.ControlModeId
	Where 
	E.UserId in (Select UserId From #TempTeamUser) and 
	Convert(date,E.ExpenseDate)>='''+Convert(varchar(20),@pFromDate)+''' and
	Convert(date,E.ExpenseDate)<='''+Convert(varchar(20),@pToDate)+''' 
	'+(Case When len(@pParameterString)>0 Then 'and '+@pParameterString else '' end)+'
	'+(Case When len(@FilterWhere)>0 Then 'and '+@FilterWhere else '' end)+''

	Print (@SQLQuery)
	Exec  (@SQLQuery)


If @pReportGroupBy='Executive Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,OS.UserName as Column1
	,'Eligible Amt: '+Convert(varchar(20),sum(Isnull(OS.EligibleAmount,0)))+' | '+'Approve Amt: '  as Column2
	,Convert(varchar(20),Sum(OS.ExpenseAmount)) as Value1
	,Convert(varchar(20),Sum(Isnull(OS.ApprovedAmount,0))) as Value2
	,'Date Wise' as ReportGroupBy
	,'Executive Wise' as BackReportGroupBy
	,'E.UserId='+Convert(varchar(20),OS.UserId) as ParameterString	
	, '' as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempEV OS
	Group by 
	  OS.UserId
	 ,OS.UserName
	
	
End	
Else If @pReportGroupBy='Date Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,Convert(varchar(10),OS.ExpenseDate,103) as Column1
	,'Eligible Amt: '+Convert(varchar(20),sum(Isnull(OS.EligibleAmount,0)))+' | '+'Approve Amt: '  as Column2
	,Convert(varchar(20),Sum(OS.ExpenseAmount)) as Value1
	,Convert(varchar(20),sum(Isnull(OS.ApprovedAmount,0))) as Value2
	,'Expense Type Wise' as ReportGroupBy
	,'Executive Wise' as BackReportGroupBy
	,'E.UserId='+Convert(varchar(20),OS.UserId)+' and E.ExpenseDate='''+Convert(varchar(20),OS.ExpenseDate)+'''' as ParameterString	
	,'E.UserId='+Convert(varchar(20),OS.UserId) as BackParameterString	
	,1 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempEV OS
	Group by 
	 OS.UserId
	,OS.ExpenseTypeId
	,OS.ExpenseTypeName
	,OS.ExpenseDate
	
	
End	
Else If @pReportGroupBy='Expense Type Wise'	
Begin 
	
	Select 
	 '' as TableName
	,0 as ReferenceId
	,OS.ExpenseTypeName as Column1
	,'Eligible Amt: '+Convert(varchar(20),sum(Isnull(OS.EligibleAmount,0)))+' | '+'Approve Amt: '  as Column2
	,Convert(varchar(20),Sum(OS.ExpenseAmount)) as Value1
	,Convert(varchar(20),Sum(Isnull(OS.ApprovedAmount,0))) as Value2
	,'Expense Type Wise' as ReportGroupBy
	,'Date Wise' as BackReportGroupBy
	,'E.UserId='+Convert(varchar(20),OS.UserId)+' and E.ExpenseTypeId='+Convert(varchar(20),OS.ExpenseTypeId)+' and E.ExpenseDate='''+Convert(varchar(20),OS.ExpenseDate)+'''' as ParameterString	
	,'E.UserId='+Convert(varchar(20),OS.UserId)+' and E.ExpenseDate='''+Convert(varchar(20),OS.ExpenseDate)+'''' as BackParameterString	
	,0 AS DrillDownFlag
	,0 AS ReportViewFlag
	,@pFilter as Filter
	,0 as PopUpScreenFlag
	From #TempEV OS
	Group by 
	  OS.UserId
	 ,OS.ExpenseTypeId
	 ,OS.ExpenseTypeName
	 ,OS.ExpenseDate
	
End	

		
	Drop Table #TempEV
	

End

--Exec spReport_Expense 35,'20230101','20230228','Date Wise','E.UserId=35 and E.ExpenseTypeId=2','None'
GO

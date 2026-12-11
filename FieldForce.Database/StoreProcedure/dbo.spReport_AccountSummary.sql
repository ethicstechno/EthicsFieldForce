IF OBJECT_ID('dbo.spReport_AccountSummary', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spReport_AccountSummary];
GO

CREATE Proc [dbo].[spReport_AccountSummary]
(
 @pUserId numeric (18,0)
,@pFromDate date
,@pToDate Date
,@pReportGroupBy varchar (100)
,@pParameterString varchar (Max)
,@pFilter varchar (100)
)
As
Begin
		Declare @Type varchar (100)
		Set @Type=SUBSTRING(@pParameterString,1,charindex('/',@pParameterString,1))

		Declare @pParameterStringwhere varchar (Max)
		Set @pParameterStringwhere=Replace(Replace(@pParameterString,@Type,''),'SI.Party','V.')

		Set @Type=Replace(@Type,'/','')

		Print (@Type)
		Print (@pParameterStringwhere)

		Create Table #TempTeamUser
		(
		 UserId int
		,ReportingToId int
		,DesignationName varchar (50)
		,Level int
		)
	
		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

		Create Table #TempAccountMaster
		(
		AccountMasterId numeric (18,0)
		)
		Insert into #TempAccountMaster 
		Select ERPAccountMasterId From tblAccountMaster AM
		Where 
		(@pUserId = 0 OR AM.HandledByUserId in (Select UserId From #TempTeamUser))  

		Declare @FilterWhere varchar (Max)
		Set @FilterWhere=(Case When @pFilter='None' Then '' Else '' End)

	Create Table #TempVisit
	(
		 VisitId numeric (18,0)
		,VisitDate datetime
		,CategoryMasterId numeric (18,0)
		,CategoryName varchar (100)
		,AccountMasterId numeric (18,0)
		,AccountName varchar (100)
		,Address varchar (250)
		,CityMasterId numeric (18,0)
		,CityName varchar (100)
		,VisitDetails varchar (1000)
		,NextMeetingDateTime datetime
		,NextMeetingSubject varchar (100)
		,Remarks varchar (250)
		,UserMasterId numeric (18,0)
		,UserName varchar (100)
	)
	

	Declare @SQLQuery varchar (Max)

	Set @SQLQuery='
	Insert into #TempVisit
	Select 
		 V.VisitId
		,V.CreateDateTime as VisitDate
		,V.CategoryMasterId
		,CTM.CategoryName
		,V.AccountMasterId
		,AM.AccountName
		,AM.Address
		,AM.CityId
		,City.CityName+'', ''+SM.StateName as CityName
		,V.VisitDetails
		,V.NextVisitDateTime as NextMeetingDateTime
		,V.NextVisitSubject as NextMeetingSubject
		,V.Remakrs
		,U.UserId as UserMasterId
		,U.FirstName+'' ''+U.LastName as UserName
	From tblVisit V
	Inner Join tblCategoryMaster CTM on V.CategoryMasterId=CTM.CategoryMasterId
	Inner Join tblAccountMaster AM on V.AccountMasterId=AM.AccountMasterId
	Inner Join tblCityMaster City on V.CityId=City.CityID
	Inner Join tblStateMaster SM on City.StateID=SM.StateID
	Inner Join tblUsers U on V.CreateBy=U.UserId
	Where 
	Convert(Date,V.CreateDateTime)<='''+Convert(varchar(20),@pToDate)+''' 
	'+(Case When len(@pParameterStringwhere)>0 Then 'and '+@pParameterStringwhere else '' end)+'
	'+(Case When len(@FilterWhere)>0 Then 'and '+@FilterWhere else '' end)+''
	
	Exec  (@SQLQuery)
	Print (@SQLQuery)


	
	Select 
		 'tblVisit' as TableName
		,OS.VisitId as ReferenceId
		,OS.VisitDetails as Column1
		,OS.Remarks as Column2
		--,'Qty: '+convert(varchar(20),(OS.Quantity),103)+' | Pend Qty: '+convert(varchar(20),OS.PendingQuantity)+' | Expt. Dt:'+Convert(varchar(10),OS.ExpectedDispatchDate,103) as Column2
		,'' as Value1
		,'' as Value2
		,'Item Wise' as ReportGroupBy
		,'Item Wise' as BackReportGroupBy
		,'V.VisitId='+convert(varchar(20),OS.VisitId) as ParameterString	
		,'V.VisitId='+convert(varchar(20),OS.VisitId) as BackParameterString	
		,0 AS DrillDownFlag
		,1 AS ReportViewFlag
		,@pFilter as Filter
		,0 as PopUpScreenFlag
	From #TempVisit OS 
	
		
	Drop Table #TempVisit
	

End

--Exec spReport_AccountSummary_Alaska 108,'20221106','20240407','Document Wise','V.AccountMasterId=43846',''
GO

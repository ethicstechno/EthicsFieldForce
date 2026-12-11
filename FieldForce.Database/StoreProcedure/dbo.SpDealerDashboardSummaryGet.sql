IF OBJECT_ID('dbo.SpDealerDashboardSummaryGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[SpDealerDashboardSummaryGet];
GO

CREATE Proc [dbo].[SpDealerDashboardSummaryGet]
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
	,ERPEmployeeId numeric (18,0)
	)
	
	If @UserRoleName<>'Admin'	
	Begin

		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin
	
		Insert into #TempTeamUser ( UserId,ReportingToId,DesignationName,Level)
		Select 
			 U.UserId
			,U.ReportingToId
			,DSM.DesignationName
			,0 as Level
		From tblUsers U
		Inner Join tblDesignationMaster DSM on U.DesignationId=DSM.DesignationID


	End
		
		Update TU Set TU.ERPEmployeeId=U.ERPEmployeeId
		From #TempTeamUser TU
		Inner Join tblUsers U on TU.UserId=U.UserId

	Declare @UserRestrictionFlag bit 
	Declare @YearId int
	Select @YearId=Max(YearId) From Munim001..CompanyGroupChild where OpeningDate<=Convert(date,GetDate()) and ClosingDate>=Convert(date,GetDate())

	Declare @SQLQuery varchar (max)

	Create Table #TempMasterList
	(
	MasterId numeric (18,0)
	)
	Insert Into #TempMasterList
	Select CompanyMasterId From tblUserFormWiseDefaultSettings where UserId=@pUserId

	Print (@SQLQuery)
	Exec  (@SQLQuery)

	Declare @IsRestrictionApply int
	Select @IsRestrictionApply=Isnull(Max(1),0) From #TempMasterList

Declare @Type int=1
Declare @TotalUsersCount numeric (18,0)
Select @TotalUsersCount=Count(UserId) From tblUsers Where IsActive=1


Declare @ToDay_Count  numeric (18,0)
Declare @ToDay_Amount numeric (18,0)
Declare @ToMonth_Count  numeric (18,0)
Declare @ToMonth_Amount numeric (18,0)
Declare @Total_Count  numeric (18,0)
Declare @Total_Amount numeric (18,0)
Declare @Total_PendingOrderAmount numeric (18,0)		
Declare @TotalOutstanding numeric (18,0)
Declare @OverdueMorethan90Days numeric (18,0)
Declare @OverdueAmount numeric (18,0)
Declare @DueInNext7Days numeric (18,0)
Declare @CreditDays int

IF @TitleName='Outstanding'
Begin

select @CreditDays=Days from Munim001..AccountMasterPaymentTerm where AccountMasterId in (Select ERPEmployeeId From #TempTeamUser) and TransactionStage=5

Select 
	 @TotalOutstanding=Sum(Isnull(UnAdjustedAmount,0)+Isnull(AdvanceAmount,0))
	,@OverdueMorethan90Days=sum(Case When DATEDIFF(Day,ORD.DocumentDate,Getdate())>=Isnull(@CreditDays,0) then UnAdjustedAmount+AdvanceAmount else 0 end)
	,@OverdueAmount=Sum(Case When DATEDIFF(Day,ORD.DocumentDate,Getdate())<Isnull(@CreditDays,0) then UnAdjustedAmount+AdvanceAmount else 0 end)
	,@DueInNext7Days=Sum(Case When DateAdd(Day,Isnull(@CreditDays,0),ORD.DocumentDate)>=Getdate() and DateAdd(Day,Isnull(@CreditDays,0),ORD.DocumentDate)<=DateAdd(Day,7,GetDate()) then UnAdjustedAmount+AdvanceAmount else 0 end)
From MunimDropDownMaster..OutstandingReportData ORD
Where
(abs(UnAdjustedAmount)+abs(AdvanceAmount))<>0 and ORD.CreditOrDebit='D' and
(ORD.CompanyMasterId in (Select MasterId From #TempMasterList) or Isnull(@IsRestrictionApply,0)=0) and
ORD.AccountMasterId in (Select ERPEmployeeId From #TempTeamUser) 


Select 
	'Total Outstanding' as Label1
	,@TotalOutstanding*-1 as Value1
	,'Lessthan '+Convert(varchar(20),Isnull(@CreditDays,0))+' Days' as Label2
	,@OverdueAmount*-1 as Value2
	,'Morethan '+Convert(varchar(20),Isnull(@CreditDays,0))+' Days' as Label3
	,@OverdueMorethan90Days*-1 as Value3
	, 0 AS Result

End
Else IF @TitleName='Order'
Begin


Select 
	 @ToDay_Count=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End),0)
	,@ToDay_Amount=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then Round(SO.GrossAmount*SO.BranchCurrencyRate,0) else 0 End),0)
	,@ToMonth_Count=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then 1 else 0 End),0)
	,@ToMonth_Amount=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then  Round(SO.GrossAmount*SO.BranchCurrencyRate,0) else 0 End) ,0)
	,@Total_Count=Isnull(Sum(1),0)
	,@Total_Amount=Isnull(Sum(Round(SO.GrossAmount*SO.BranchCurrencyRate,0)) ,0)
From Munim001..SalesOrder SO 
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
SO.YearId=@YearId and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)

Select 
	'Total Amount (FTD)' as Label1
	,@ToDay_Amount as Value1
	,'Total Amount (FTM)' as Label2
	,@ToMonth_Amount as Value2
	,'Total Amount (FTY)' as Label3
	,@Total_Amount as Value3
	, 0 AS Result

End
Else IF @TitleName='Invoice'
Begin
	



Select 
	 @ToDay_Count=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End),0)
	,@ToDay_Amount=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then Round(SO.GrossAmount*SO.BranchCurrencyRate,0) else 0 End),0)
	,@ToMonth_Count=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then 1 else 0 End),0)
	,@ToMonth_Amount=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then  Round(SO.GrossAmount*SO.BranchCurrencyRate,0) else 0 End) ,0)
	,@Total_Count=Isnull(Sum(1),0)
	,@Total_Amount=Isnull(Sum(Round(SO.GrossAmount*SO.BranchCurrencyRate,0)) ,0)
From Munim001..SalesInvoice SO 
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
SO.YearId=@YearId and  SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)

Select 
	'Total Amount (FTD)' as Label1
	,@ToDay_Amount as Value1
	,'Total Amount (FTM)' as Label2
	,@ToMonth_Amount as Value2
	,'Total Amount (FTY)' as Label3
	,@Total_Amount as Value3
	, 0 AS Result



End
Else IF @TitleName='Receipt'
Begin
	


Select 
	 @ToDay_Count=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End),0)
	,@ToDay_Amount=Isnull(Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then Round(BRD.Amount*SO.BranchCurrencyRate,0) else 0 End),0)
	,@ToMonth_Count=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then 1 else 0 End),0)
	,@ToMonth_Amount=Isnull(Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then  Round(BRD.Amount*SO.BranchCurrencyRate,0) else 0 End) ,0)
	,@Total_Count=Isnull(Sum(1),0)
	,@Total_Amount=Isnull(Sum(Round(BRD.Amount*SO.BranchCurrencyRate,0)) ,0)
From Munim001..BankReceipt SO 
Inner Join Munim001..BankReceiptDetails BRD on SO.BankReceiptId=BRD.BankReceiptId
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
SO.YearId=@YearId and BRD.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)


Select 
	'Total Amount (FTD)' as Label1
	,@ToDay_Amount as Value1
	,'Total Amount (FTM)' as Label2
	,@ToMonth_Amount as Value2
	,'Total Amount (FTY)' as Label3
	,@Total_Amount as Value3
	, 0 AS Result


End
Else IF @TitleName='Pending Self Approval'
Begin

Select @Total_Count=Sum(SrNo),@Total_Amount=Sum(Amount)
From 
(
Select 
	 (Case When ROW_NUMBER () Over (Partition by SO.OrderId Order by SOD.OrderDetailsId)=1 Then 1 else 0 end) as SrNo
	,Round(SOD.Amount,0) as Amount
From tblOrder SO 
Inner Join tblOrderDetails SOd on SO.OrderId=SOD.OrderId and SO.IsActive=1
Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser) and SO.AuthorisedBy1UserId=@pUserId and ISnull(SO.AuthorisedBy1Status,0)=0
) as SO

Select 
	'Pending Self Approval' as Label1
	,@Total_Count as Value1
	,@Total_Amount as Value2
	, 0 AS Result

End
Else IF @TitleName='Pending Order confirmation'
Begin

Select @Total_Count=Sum(SrNo),@Total_Amount=sum(Amount) From 
(
Select 
	 (Case When ROW_NUMBER () Over (Partition by SO.OrderId Order by SOD.OrderDetailsId)=1 Then 1 else 0 end) as SrNo
	,Round(SOD.Amount,0) as Amount
From tblOrder SO 
Inner Join tblOrderDetails SOD on SO.OrderId=SOD.OrderId and SO.IsActive=1 and SO.AuthorisedBy1Status=1
Inner Join tblAccountMaster AM on SO.AccountMasterId=AM.AccountMasterId
Left Join Munim001..SalesOrder MSO on 'FFMSApp_Id='+Convert(varchar(20),SO.OrderId)=MSO.EntryComputer and MSO.AuthorizationRequired in (0,3)
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
AM.ERPAccountMasterId in (Select ERPEmployeeId From #TempTeamUser) and SO.AuthorisedBy1UserId=@pUserId and ISnull(SO.AuthorisedBy1Status,0)=0
and MSO.SalesOrderId Is null
) as SO

Select 
	'Pending Confirmation' as Label1
	,@Total_Count as Value1
	,@Total_Amount as Value2
	, 0 AS Result

End
Else IF @TitleName='Pending Order'
Begin


Select 
 @Total_Count=sum(Isnull(SrNo,0)),@Total_PendingOrderAmount=sum(Isnull(SO.PendingAmount,0))
From 
(
Select 
	 (Case When ROW_NUMBER () Over (Partition by SO.SalesOrderId Order by SOD.SalesOrderDetailsId)=1 Then 1 else 0 end) as SrNo
	,Round(((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0) as PendingAmount
From Munim001..SalesOrder SO 
Inner Join Munim001..SalesOrderDetails SOD on SO.SalesOrderId=SOD.SalesOrderId and SOD.PendingQuantity>0 and SO.AuthorizationRequired in (0,3)
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
SO.YearId=@YearId and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
) as SO

Select 
	'Pending Order' as Label1
	,@Total_Count as Value1
	,@Total_PendingOrderAmount as Value2
	, 0 AS Result

End
Else IF @TitleName='Pending Delivery Order'
Begin

Select 
 @Total_Count=sum(Isnull(SrNo,0)),@Total_PendingOrderAmount=sum(Isnull(SO.PendingAmount,0))
From 
(
Select 
	 (Case When ROW_NUMBER () Over (Partition by SO.SalesAdviceId Order by SOD.SalesAdviceDetailsId)=1 Then 1 else 0 end) as SrNo
	,Round(((SOD.PendingQuantity*(SOD.ItemAmount/SOD.Quantity))*SO.BranchCurrencyRate),0) as PendingAmount
From Munim001..SalesAdvice SO 
Inner Join Munim001..SalesAdviceDetails SOD on SO.SalesAdviceId=SOD.SalesAdviceId and SOD.PendingQuantity>0
Where 
(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
SO.YearId=@YearId and SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
) as SO

Select 
	'Pending Delivery Order' as Label1
	,@Total_Count as Value1
	,@Total_PendingOrderAmount as Value2
	, 0 AS Result

End
Else if @TitleName='Quarterly Sales'		
Begin

	Select 
		 (Case When month(SO.DocumentDate) in (4,5,6) then 'Qtr-1'
		 When month(SO.DocumentDate) in (7,8,9) then 'Qtr-2'
		 When month(SO.DocumentDate) in (10,11,12) then 'Qtr-3'
		 When month(SO.DocumentDate) in (1,2,3) then 'Qtr-4' end) as label1 
		,SUM(SO.GrossAmount) as value1
		, 0 AS Result
	From Munim001..SalesInvoice SO 
	Where 
	(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
	SO.YearId=@YearId and  SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
	Group by
	 (Case When month(SO.DocumentDate) in (4,5,6) then 'Qtr-1'
		 When month(SO.DocumentDate) in (7,8,9) then 'Qtr-2'
		 When month(SO.DocumentDate) in (10,11,12) then 'Qtr-3'
		 When month(SO.DocumentDate) in (1,2,3) then 'Qtr-4' end) 


End	
Else if @TitleName='Monthly Sales'		
Begin


	Select 
		 Left(Datename(month, Max(SO.DocumentDate)),3)+'-'+Right(Convert(varchar(20), Year(SO.DocumentDate)),2) as label1
		,sum(SO.GrossAmount) as value1
		--,'Month' as label2
		--,'1' as value2
		, 0 AS Result
	From Munim001..SalesInvoice SO 
	Where 
	(SO.CompanyMasterId in (Select MasterId From #TempMasterList) or @IsRestrictionApply=0) and
	SO.YearId=@YearId and  SO.PartyAccountMasterId in (Select ERPEmployeeId From #TempTeamUser)
	Group by
	 month(SO.DocumentDate)
	,Year(SO.DocumentDate)


End	
Else if @TitleName='Outstanding Ageing'		
Begin


	Select 
	(Case When DATEDIFF(Day,ORD.DocumentDate,Getdate())<=30 then '0 to 30 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>30 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=60 then '30 to 60 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>60 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=90 then '60 to 90 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>90 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=120 then '90 to 120 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>120 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=150 then '120 to 150 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>150  then '> 150 Days'
	 else '' end) as label1
	 ,Sum(Isnull(UnAdjustedAmount,0)+Isnull(AdvanceAmount,0))*-1 as value1
	, 0 AS Result
	From MunimDropDownMaster..OutstandingReportData ORD
	Where
	(abs(UnAdjustedAmount)+abs(AdvanceAmount))<>0 and ORD.CreditOrDebit='D' and
	(ORD.CompanyMasterId in (Select MasterId From #TempMasterList) or Isnull(@IsRestrictionApply,0)=0) and
	ORD.AccountMasterId in (Select ERPEmployeeId From #TempTeamUser) 
	Group by
	(Case When DATEDIFF(Day,ORD.DocumentDate,Getdate())<=30 then '0 to 30 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>30 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=60 then '30 to 60 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>60 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=90 then '60 to 90 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>90 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=120 then '90 to 120 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>120 and DATEDIFF(Day,ORD.DocumentDate,Getdate())<=150 then '120 to 150 Days'
		  When DATEDIFF(Day,ORD.DocumentDate,Getdate())>150  then '> 150 Days'
	 else '' end)



End	

End
GO

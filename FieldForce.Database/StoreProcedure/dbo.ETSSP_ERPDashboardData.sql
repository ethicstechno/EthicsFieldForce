IF OBJECT_ID('dbo.ETSSP_ERPDashboardData', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ETSSP_ERPDashboardData];
GO

CREATE Proc ETSSP_ERPDashboardData
As
Begin


Declare @pUserId numeric (18,0)=1		
Declare @UserRegion varchar (1000) = ''
Declare @UserMasterId numeric (18,0)
Declare @UserAccountMasterId numeric (18,0)


Select 
	 @UserRegion=isnull(AM.UDF_Region_6, '')
	,@UserMasterId=Isnull(UM.UserMasterId,0)
	,@UserAccountMasterId=Isnull(UM.AccountMasterId,0)
From tblUsers U
Inner Join Munim001..UserMaster UM on U.ERPEmployeeId=UM.AccountMasterId
Inner Join Munim001..AccountMasterUDF AM on U.ERPEmployeeId=AM.AccountMasterId
Where U.UserId=@pUserId

Declare @YearId int
Select @YearId=Max(YearId) From Munim001..CompanyGroupChild where OpeningDate<=Convert(date,GetDate()) and ClosingDate>=Convert(date,GetDate())



--------Start-------------------Order Summary------------------------------------------------------------------

Declare @ToDay_OrderCount  numeric (18,0)
Declare @ToDay_OrderAmount numeric (18,0)
Declare @ToMonth_OrderCount  numeric (18,0)
Declare @ToMonth_OrderAmount numeric (18,0)
Declare @Total_OrderCount  numeric (18,0)
Declare @Total_OrderAmount numeric (18,0)


Select 
	 @ToDay_OrderCount=Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End) 
	,@ToDay_OrderAmount=Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then Round(SO.GrossAmount*SO.BranchCurrencyRate,0) else 0 End)
	,@ToMonth_OrderCount=Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then 1 else 0 End)
	,@ToMonth_OrderAmount=Sum(Case When Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate()) Then  Round(SO.GrossAmount*SO.BranchCurrencyRate,0) else 0 End)  
	,@Total_OrderCount=Sum(1)
	,@Total_OrderAmount=Sum(Round(SO.GrossAmount*SO.BranchCurrencyRate,0)) 
From Munim001..SalesOrder SO 
Where 
SO.YearId=@YearId and SO.RepresentativeAccountMasterId=@UserAccountMasterId

--------End-------------------Order Summary------------------------------------------------------------------

--------Start-------------------Outstanding Summary------------------------------------------------------------------

Declare @TotalOutstanding numeric (18,0)
Declare @OverdueMorethan90Days numeric (18,0)
Declare @OverdueAmount numeric (18,0)
Declare @DueInNext7Days numeric (18,0)

Select 
	 @TotalOutstanding=Sum(UnAdjustedAmount+AdvanceAmount)
	,@OverdueMorethan90Days=sum(Case When DATEDIFF(Day,ORD.DueDate,Getdate())>90 then UnAdjustedAmount+AdvanceAmount else 0 end)
	,@OverdueAmount=Sum(Case When ORD.DueDate<=GetDate() then UnAdjustedAmount+AdvanceAmount else 0 end)
	,@DueInNext7Days=Sum(Case When ORD.DueDate<=DateAdd(Day,7,GetDate()) then UnAdjustedAmount+AdvanceAmount else 0 end)
From MunimDropDownMaster..OutstandingReportData ORD
Inner Join Munim001..AccountMasterUDF AMU on ORD.AccountMasterId=AMU.AccountMasterId and (abs(UnAdjustedAmount)+abs(AdvanceAmount))<>0 and @UserRegion Like '%'+AMU.UDF_Region_3+'%'

--------End-------------------Outstanding Summary------------------------------------------------------------------


--------Start-------------------Visit & Inquiry Summary------------------------------------------------------------------

Declare @ToDay_VisitCount  numeric (18,0)
Declare @ToMonth_VisitCount numeric (18,0)
Declare @ToDay_InquiryCount  numeric (18,0)
Declare @ToMonth_InquiryCount numeric (18,0)


Select 
	 @ToDay_VisitCount=Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End) 
	,@Tomonth_VisitCount=Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End)
From Munim001..SalesFollowup SO 
Where 
SO.YearId=@YearId and SO.VisitorPersonAccountMasterId=@UserAccountMasterId and  Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate())


Select 
	 @ToDay_VisitCount=Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End) 
	,@Tomonth_VisitCount=Sum(Case When SO.DocumentDate=Convert(date,GetDate()) Then 1 else 0 End)
From Munim001..SalesInquiry SO 
Where 
SO.YearId=@YearId and SO.RepresentativeAccountMasterId=@UserAccountMasterId and  Year(SO.DocumentDate)=Year(GetDate()) and Month(SO.DocumentDate)=Month(GetDate())


--------End-------------------Visit & Inquiry Summary------------------------------------------------------------------



End
GO

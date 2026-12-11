IF OBJECT_ID('dbo.ETSSP_ERPDayReport_Delete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ETSSP_ERPDayReport_Delete];
GO

CREATE Proc [dbo].[ETSSP_ERPDayReport_Delete]
(
 @ExpenseId numeric (18,0)
)
AS
Begin


	Declare @DayReportId numeric (18,0)
	Select 
		@DayReportId=DayReportId 
	From Munim001..DayReport 
	Where 
		EntryComputer='FFMSApp_Id='+Convert(varchar(20),@ExpenseId)
	

	If Isnull(@ExpenseId,0)>0
	Begin


		Delete From Munim001..DayReportCostCenterDetails where DayReportId=@DayReportId
		Delete From Munim001..DayReportFinanceDetails where DayReportId=@DayReportId
		Delete from Munim001..DayReportExpenseDetails where DayReportId=@DayReportId
		Delete from Munim001..DayReportDetails where DayReportId=@DayReportId
		Delete from Munim001..DayReport where  DayReportId=@DayReportId
		

	End



End
GO

IF OBJECT_ID('dbo.ETSSP_ERPSalesOrder_Delete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ETSSP_ERPSalesOrder_Delete];
GO

CREATE Proc [dbo].[ETSSP_ERPSalesOrder_Delete]
(
 @OrderId numeric (18,0)
,@OrderDetailsId numeric (18,0)
)
AS
Begin


	Declare @SalesOrderId numeric (18,0)
	Select 
		@SalesOrderId=SalesOrderId 
	From Munim001..SalesOrder 
	Where 
		EntryComputer='FFMSApp_Id='+Convert(varchar(20),@OrderId)
	
	Declare @SalesOrderDetailsId numeric (18,0)
	Select 
		@SalesOrderDetailsId=SID.SalesOrderDetailsId 
	From Munim001..SalesOrder SI
	Inner Join Munim001..SalesOrderDetails SID on 
		SI.SalesOrderId=SID.SalesOrderId and 
		SI.EntryComputer='FFMSApp_Id='+Convert(varchar(20),@OrderId) and
		SID.SampleId=@OrderDetailsId


	If Isnull(@OrderDetailsId,0)>0
	Begin

		Delete From Munim001..SalesOrderDetailsUDF where SalesOrderDetailsId=@SalesOrderDetailsId
		Delete From Munim001..SalesOrderDetails where SalesOrderDetailsId=@SalesOrderDetailsId

	End

	If Isnull(@OrderDetailsId,0)=0 and Isnull(@OrderId,0)>0
	Begin

		Delete From Munim001..SalesOrderDetailsUDF where SalesOrderId=@SalesOrderId
		Delete From Munim001..SalesOrderDetails where SalesOrderId=@SalesOrderId
		Delete From Munim001..SalesOrderPaymentTerm where SalesOrderId=@SalesOrderId		
		Delete From Munim001..SalesOrderTerms where SalesOrderId=@SalesOrderId
		Delete From Munim001..SalesOrderUDF where SalesOrderId=@SalesOrderId
		Delete From Munim001..SalesOrder where SalesOrderId=@SalesOrderId

	End



End
GO

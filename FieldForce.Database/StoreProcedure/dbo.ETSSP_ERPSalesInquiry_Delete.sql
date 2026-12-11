IF OBJECT_ID('dbo.ETSSP_ERPSalesInquiry_Delete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ETSSP_ERPSalesInquiry_Delete];
GO

Create Proc [dbo].[ETSSP_ERPSalesInquiry_Delete]
(
 @InquiryId numeric (18,0)
,@InquiryDetailsId numeric (18,0)
)
AS
Begin


	Declare @SalesInquiryId numeric (18,0)
	Select 
		@SalesInquiryId=SalesInquiryId 
	From Munim001..SalesInquiry 
	Where 
		EntryComputer='FFMSApp_Id='+Convert(varchar(20),@InquiryId)
	
	Declare @SalesInquiryDetailsId numeric (18,0)
	Select 
		@SalesInquiryDetailsId=SID.SalesInquiryDetailsId 
	From Munim001..SalesInquiry SI
	Inner Join Munim001..SalesInquiryDetails SID on 
		SI.SalesInquiryId=SID.SalesInquiryId and 
		SI.EntryComputer='FFMSApp_Id='+Convert(varchar(20),@InquiryId) and
		SID.APIUniqueId=@InquiryDetailsId


	If Isnull(@InquiryDetailsId,0)>0
	Begin

		Delete From Munim001..SalesInquiryDetailsUDF where SalesInquiryDetailsId=@SalesInquiryDetailsId
		Delete From Munim001..SalesInquiryDetails where SalesInquiryDetailsId=@SalesInquiryDetailsId

	End

	If Isnull(@InquiryDetailsId,0)=0 and Isnull(@InquiryId,0)>0
	Begin

		Delete From Munim001..SalesInquiryDetailsUDF where SalesInquiryId=@SalesInquiryId
		Delete From Munim001..SalesInquiryDetails where SalesInquiryId=@SalesInquiryId
		Delete From Munim001..SalesInquiryUDF where SalesInquiryId=@SalesInquiryId
		Delete From Munim001..SalesInquiryTerms where SalesInquiryId=@SalesInquiryId
		Delete From Munim001..SalesInquiry where SalesInquiryId=@SalesInquiryId

	End



End
GO

IF OBJECT_ID('dbo.spInquiryDetails_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spInquiryDetails_Get];
GO

--exec spInquiryDetails_Get 1
CREATE PROCEDURE [dbo].[spInquiryDetails_Get]  
	-- Add the parameters for the stored procedure here  
	@pInquiryId numeric (18,0) = 0  

AS  
BEGIN  
	SET NOCOUNT ON;  
	DECLARE @iError INT
	SELECT @iError = 0
	
	SELECT 
		  O.InquiryId
		, OD.InquiryDetailsId
		, OD.ProductId
		, P.ItemName AS ProductName
		, OD.Unit
		, OD.Quantity
		, Convert(numeric(18,2),OD.Rate) as Rate
		, OD.Amount
		,OD.VisitStatus
	FROM tblInquiry O WITH (NOLOCK)
		INNER JOIN tblInquiryDetails OD With (nolock) on O.InquiryId=OD.InquiryId
		LEFT JOIN Munim001..ItemMaster P on OD.ProductId=P.ItemMasterId
	WHERE 
		O.InquiryId=@pInquiryId and OD.IsActive=1

		ORDER BY O.InquiryId,OD.InquiryDetailsId 

		--Print ('---2---')
	
END
GO

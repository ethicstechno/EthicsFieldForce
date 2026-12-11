IF OBJECT_ID('dbo.spVisitReportInquiryDetails', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spVisitReportInquiryDetails];
GO

CREATE PROCEDURE spVisitReportInquiryDetails
(
	@pVisitId INT = 0,
	@pUserId int = 0,	
	@pParameterString varchar(1000) = ''
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SELECT 
		VD.VisitDetailsId AS VisitDetailsId,
		VD.VisitId AS VisitId,
		1 AS [Select],
		OrderDetailsId AS DocumentDetailsId,
		OD.OrderId AS DocumentId,
		OrderMode AS DocumentMode,
		O.CategoryMasterId AS CategoryMasterId,
		O.OrderDate AS DocumentDate,
		OD.ProductId AS ProductId,
		OD.Quantity AS Quantity,
		OD.Rate AS Rate,
		OD.Amount AS Amount,
		CM.CategoryName AS CategoryName,
		PD.ItemName AS ProductName,
		O.DocumentNo AS DocumentNo,
		VD.TableName AS TableName		
	FROM tblVisitDetails VD
	INNER JOIN tblOrderDetails OD 
	ON VD.ReferenceId = OD.OrderDetailsId
	AND VD.TableName = 'OrderDetails'
	AND VD.VisitId = @pVisitId
	INNER JOIN tblOrder  O
	ON O.OrderId = OD.OrderId
	AND O.AuthorisedBy1Status = 1
	AND O.AuthorisedBy2Status = 1
	INNER JOIN tblCategoryMaster CM
	ON CM.CategoryMasterId = O.CategoryMasterId
	INNER JOIN Munim001..ItemMaster PD
	ON PD.ItemMasterId = OD.ProductId
	UNION
	SELECT 
		VD.VisitDetailsId AS VisitDetailsId,
		VD.VisitId AS VisitId,
		1 AS [Select],
		InquiryDetailsId AS DocumentDetailsId,
		OD.InquiryId AS DocumentId,
		InquiryMode AS DocumentMode,
		O.CategoryMasterId AS CategoryMasterId,
		O.InquiryDate AS DocumentDate,
		OD.ProductId AS ProductId,
		OD.Quantity AS Quantity,
		OD.Rate AS Rate,
		OD.Amount AS Amount,
		CM.CategoryName AS CategoryName,
		PD.ItemName AS ProductName,
		O.DocumentNo AS DocumentNo,
		VD.TableName AS TableName		
	FROM tblVisitDetails VD
	INNER JOIN tblInquiryDetails OD 
	ON VD.ReferenceId = OD.InquiryDetailsId
	AND VD.TableName = 'tblInquiryDetails'
	AND VD.VisitId = @pVisitId
	INNER JOIN tblInquiry  O
	ON O.InquiryId = OD.InquiryId
	INNER JOIN tblCategoryMaster CM
	ON CM.CategoryMasterId = O.CategoryMasterId
	INNER JOIN Munim001..ItemMaster PD
	ON PD.ItemMasterId = OD.ProductId

END
GO

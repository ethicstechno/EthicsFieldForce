IF OBJECT_ID('dbo.spListofInquiry_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spListofInquiry_Get];
GO

CREATE PROCEDURE  spListofInquiry_Get
(
	@pCategoryMasterId int = 0,
	@pCompanyMasterId numeric (18,0)  = 0,
	@pBranchMasterId numeric (18,0)  = 0,
	@pDivisionMasterId numeric (18,0)  = 0,
	@pAccountMasterId int  = 0,
	@pUserId int  = 0,
	@pParameterString  varchar(1000)  = null
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED


	SELECT 
		CASE WHEN VD.VisitDetailsId IS NULL THEN 0 ELSE 1 END AS [Select],
		OD.InquiryDetailsId AS DocumentDetailsId,
		tblO.InquiryId AS DocumentId,
		tblO.InquiryMode AS DocumentMode,
		tblO.CategoryMasterId,
		tblO.InquiryDate AS DocumentDate,
		OD.ProductId,
		OD.Quantity,
		OD.Rate,
		OD.Amount,
		ISNULL(CTM.CategoryName, '') AS CategoryName,
		ISNULL(TP.ItemName, '') AS ProductName,
		tblO.DocumentNo,
		'InquiryDetails' AS TableName
	FROM tblInquiryDetails OD
	INNER JOIN tblInquiry tblO
	ON OD.InquiryId = tblO.InquiryId 
	AND OD.IsActive = 1 
	AND tblO.IsActive = 1 
	AND tblO.InquiryId IS NOT NULL
	--AND (@pCategoryMasterId = 0 OR tblO.CategoryMasterId = @pCategoryMasterId)
	AND (@pAccountMasterId = 0 OR tblO.AccountMasterId = @pAccountMasterId)
	--AND (@pUserId = 0 OR tblO.CreateBy = @pUserId)
	LEFT JOIN tblCategoryMaster CTM  With (Nolock) 
	ON tblO.CategoryMasterId=CTM.CategoryMasterId
	LEFT JOIN Munim001..ItemMaster TP  With (Nolock) 
	ON OD.ProductId=TP.ItemMasterId
	LEFT JOIN tblVisitDetails VD 
	ON VD.ReferenceId = OD.InquiryDetailsId 
	AND VD.TableName = 'InquiryDetails'
		  
END
GO

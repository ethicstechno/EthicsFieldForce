IF OBJECT_ID('dbo.spInquiryEntryDetails_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spInquiryEntryDetails_Get];
GO

CREATE PROCEDURE spInquiryEntryDetails_Get  
(
	@pInquiryId numeric (18,0),
	@pUserId INT = 0,
	@pParameterString varchar(1000) = ''
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;  
	
	SELECT 
		O.InquiryId
		, Format(Cast(O.InquiryDate As Date), 'dd/MM/yyyy') As InquiryDate
		, O.AccountMasterId
		, AM.AccountName 
		, O.ContactPersonName
		, AM.CityId
		, CT.CityName+', '+SM.StateName+', '+CM.CountryName as CityName
		, O.CategoryMasterId
		, CTM.CategoryName
		, O.InquiryMode
		, ISNULL(CTM1.CategoryName, '') as InquiryModeName
		, OD.Amount as InquiryAmount
		, O.Remarks
		, O.FilePath
		, O.StatusId as InquiryStatusId
		, (case When O.StatusId=0 Then 'Raised' When  O.StatusId=1 then 'Pending' When  O.StatusId=2 Then 'Completed' Else 'Other' end) as InquiryStatusName
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, FORMAT (O.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
		, O.DistributorAccountMasterId
		, AM1.AccountName as DistributorAccountName
		,O.CompanyMasterId
		,O.BranchMasterId
		,O.DivisionMasterId
		,O.ModeOfCommunication
		,O.FilePath2
		,O.FilePath3
		,O.FilePath4
		,ISNULL(CM1.CompanyName,'') AS CompanyName
		,ISNULL(BM.BranchName,'') AS BranchName
		,ISNULL(DV.DivisionName,'') AS DivisionName	
		,O.DocumentNo
	FROM tblInquiry O WITH (NOLOCK)
	INNER JOIN
	(
		Select 
			InquiryId,
			Sum(Amount) as Amount,
			VisitStatus 
		From tblInquiryDetails 
		Group by InquiryId,VisitStatus
	) AS OD 
	ON O.InquiryId=OD.InquiryId
	INNER JOIN tblAccountMaster AM 
	ON O.AccountMasterId=AM.AccountMasterId
	AND O.InquiryId=@pInquiryId 
	AND O.IsActive=1
	INNER JOIN tblUsers UM WITH (NOLOCK) 
	ON UM.UserId = O.CreateBy
	INNER JOIN tblCityMaster CT WITH (NOLOCK) 
	ON CT.CityId = AM.CityId
	INNER JOIN tblStateMaster SM WITH (NOLOCK) 
	ON CT.StateID = SM.StateID
	INNER JOIN tblCountryMaster CM WITH (NOLOCK) 
	ON SM.CountryID = CM.CountryID
	INNER JOIN tblCategoryMaster CTM 
	ON O.CategoryMasterId = CTM.CategoryMasterId
	LEFT JOIN tblCategoryMaster CTM1 
	ON O.InquiryMode = CTM1.CategoryMasterId
	LEFT JOIN tblAccountMaster AM1 
	ON O.DistributorAccountMasterId=AM1.AccountMasterId			
	LEFT JOIN tblDivisionMaster DV  With (Nolock) 
	ON O.DivisionMasterId=DV.DivisionMasterId
	LEFT JOIN tblCompanyMaster CM1  With (Nolock) 
	ON O.CompanyMasterId=CM1.CompanyMasterId
	LEFT JOIN tblBranchMaster BM  With (Nolock) 
	ON O.BranchMasterId=BM.BranchMasterId	
	ORDER BY O.InquiryId DESC

	SELECT 
		  O.InquiryId
		, OD.InquiryDetailsId
		, OD.ProductId AS ProductId
		, ISNULL(P.ItemName, '') AS ProductName
		, OD.Unit
		, OD.Quantity
		, OD.PendingQuantity
		, Convert(numeric(18,2),OD.Rate) as Rate
		, OD.Amount
		,OD.VisitStatus
	FROM tblInquiry O WITH (NOLOCK)
	INNER JOIN tblInquiryDetails OD With (nolock) 
	ON O.InquiryId=OD.InquiryId
	AND O.InquiryId=@pInquiryId 
	LEFT JOIN Munim001..ItemMaster P 
	ON OD.ProductId=P.ItemMasterId
	ORDER BY O.InquiryId,OD.InquiryDetailsId 

END
GO

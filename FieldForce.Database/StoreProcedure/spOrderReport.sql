
/****** Object:  StoredProcedure [dbo].[spExpenseReport]    Script Date: 07-10-2024 23:44:28 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
  
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spOrderReport')
BEGIN
	DROP PROCEDURE [dbo].[spOrderReport]
END
GO

CREATE Proc [dbo].[spOrderReport]  
	-- Add the parameters for the stored procedure here  
	@pUserId INT = 0,
	@pStartDate Date = NULL,
	@pEndDate Date = NULL,
	@pReportType varchar (100)=''

AS  
BEGIN  
BEGIN TRANSACTION   
	SET NOCOUNT ON;  
	DECLARE @iError INT
	SELECT @iError = 0  
    

	Create Table #TempTeamUser
	(
	 UserId int
	,ReportingToId int
	,DesignationName varchar (50)
	,Level int
	)
	
	If (Select Isnull(MAx(1),0) From tblUsers Where UserId=@pUserId and RoleId=1)>0
	Begin

	Insert into #TempTeamUser
	Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	End
	Else
	Begin

	Insert into #TempTeamUser
	Select U.UserId,U.ReportingToId,DM.DesignationName,1 as Level From tblUsers U
	Inner Join tblDesignationMaster DM on U.DesignationId=DM.DesignationID
	Where U.UserId=@pUserId

	End



If @pReportType='All'
Begin 
	
	
		SELECT Distinct --ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS SerialNo, 
			  O.OrderId
			, O.OrderDate
			, CTM.CategoryName  as OrderCategory
			, CTM1.CategoryName as OrderMode
			, AM.AccountName+' - '+CM.CityName+', '+SM.StateName as PartyName
			, PG.ProductGroupName
			, P.ProductName
			, OD.Quantity
			, OD.Unit
			, OD.Rate
			, OD.Amount
			, O.Remarks
			, Isnull(AM1.AccountName,'') as DistributorName
			, UM.FirstName+' '+UM.LastName as UserName
			FROM tblOrder O WITH (NOLOCK)
			Inner Join tblOrderDetails OD on O.OrderId=OD.OrderId
			INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = O.Createby
			Inner Join tblAccountMaster AM WITH (nolock) on O.AccountMasterId=AM.AccountMasterId
			Inner Join tblProduct P WITH (nolock) on OD.ProductId=P.ProductId
			Inner Join tblProductGroup PG WITH (nolock) on P.ProductGroupId=PG.ProductGroupId
			INNER JOIN tblCityMaster CM ON AM.CityID = CM.CityID
			Inner Join tblStateMaster SM on CM.StateId=SM.StateId
			Left Join tblAccountMaster AM1 on O.DistributorAccountMasterId=AM1.AccountMasterId
			Left Join tblCategoryMaster CTM on O.CategoryMasterId=CTM.CategoryMasterId
			Left Join tblCategoryMaster CTM1 on O.OrderMode=CTM1.CategoryMasterId
			WHERE   
			(@pUserId = 0 OR O.CreateBy in (Select UserId From #TempTeamUser)) and
			O.OrderDate BETWEEN @pStartDate AND @pEndDate
		ORDER BY O.OrderId DESC


END


	Drop Table #TempTeamUser

	SET @iError = @@ERROR  
	IF @iError <> 0  
	BEGIN  
	GOTO ExitSP  
	END  
    
	ExitSP:  
	IF @iError <> 0  
		BEGIN  
			ROLLBACK TRAN  
			RETURN -1  
		END  
	COMMIT TRANSACTION  
		RETURN 0  
	END

---exec spOrderReport @pUserId=N'14',@pStartDate=N'01/01/2023 ',@pEnddate=N' 03/31/2023',@pReportType=N'All'
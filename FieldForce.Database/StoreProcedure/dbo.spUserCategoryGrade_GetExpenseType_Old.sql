IF OBJECT_ID('dbo.spUserCategoryGrade_GetExpenseType_Old', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUserCategoryGrade_GetExpenseType_Old];
GO

-- Created By : Satish Siddhantar (03/Apr/2022)  
-- Modified by :  
-- Drop procedure spUserCategoryGrade_GetExpenseTypes  
  
/*  
Declare @iError int
EXEC @iError = spUserCategoryGrade_GetExpenseType 9,0,0,0,2
SELECT @iError AS Error
Select * From tblUserCategoryGradeDetail  

*/  
  
CREATE PROCEDURE [dbo].[spUserCategoryGrade_GetExpenseType_Old]  
 -- Add the parameters for the stored procedure here  
	@pUserId INT = 0,
	@pExpenseTypeId INT = 0,
	@pControlModeId INT = 0,
	@pVehicleTypeID INT = 0,
	@pCityId INT = 0
AS  
BEGIN  
	SET NOCOUNT ON;  
   
	DECLARE @iError INT
	SELECT @iError = 0  
    
	Select 
	DISTINCT 
		 UCGD.ExpenseTypeId
		,ETM.ExpenseTypeName
		,UCGD.ControlModeId
		,CMM.ControlModeName
		,UCGD.VehicleTypeId
		,VTM.VehicleTypeName
		,Convert(bit,(Case When ExpenseTypeName in ('DA','Petrol Expense (Bike)','Petrol Expense (Car)') Then 0 Else 1 End)) as IsAttachmentRequired
	From tblUsers UM
	INNER JOIN tblUserCategoryGradeDetail UCGD ON UM.UserCategoryGradeId = UM.UserCategoryGradeId
	INNER JOIN tblCityCategoryMaster CCM ON CCM.CityCategoryId = UCGD.CityCategoryId
	INNER JOIN tblCityMaster CM ON CM.CityCategoryId = CCM.CityCategoryId
	INNER JOIN tblUserCategoryGrades UCG ON UCG.UserCategoryGradeId = UCGD.UserCategoryGradeId
	INNER JOIN tblExpenseTypeMaster ETM ON ETM.ExpenseTypeId = UCGD.ExpenseTypeId
	INNER JOIN tblControlModeMaster CMM ON CMM.ControlModeId = UCGD.ControlModeId
	INNER JOIN tblVehicleTypeMaster VTM ON VTM.VehicleTypeId = UCGD.VehicleTypeId
	Where 
		UM.UserId = @pUserId 
		AND (@pExpenseTypeId = 0 OR UCGD.ExpenseTypeId = @pExpenseTypeId)
		AND (@pCityId = 0 OR CM.CityId = @pCityId)
		AND (@pControlModeId = 0 OR UCGD.ControlModeId = @pControlModeId)
		AND (@pVehicleTypeID = 0 OR UCGD.VehicleTypeId = @pVehicleTypeID)

		
	--Select DISTINCT UCGD.ExpenseTypeId, ETM.ExpenseTypeName
	--From tblUsers UM
	--INNER JOIN tblCityMaster CM ON CM.CityID = UM.CityID
	--INNER JOIN tblCityCategoryMaster CCM ON CCM.CityCategoryId = CM.CityCategoryId
	--INNER JOIN tblUserCategoryGradeDetail UCGD ON UM.UserCategoryGradeId = UM.UserCategoryGradeId
	--	AND UCGD.CityCategoryId = CCM.CityCategoryId
	--INNER JOIN tblUserCategoryGrades UCG ON UCG.UserCategoryGradeId = UCGD.UserCategoryGradeId
	--INNER JOIN tblExpenseTypeMaster ETM ON ETM.ExpenseTypeId = UCGD.ExpenseTypeId
	--INNER JOIN tblControlModeMaster CMM ON CMM.ControlModeId = UCGD.ControlModeId
	--INNER JOIN tblVehicleTypeMaster VTM ON VTM.VehicleTypeId = UCGD.VehicleTypeId
	--Where UM.UserId = @pUserId 
	--	AND (@pExpenseTypeId = 0 OR UCGD.ExpenseTypeId = @pExpenseTypeId)
	--	AND (@pControlModeId = 0 OR UCGD.ControlModeId = @pControlModeId)
	--	AND (@pVehicleTypeID = 0 OR UCGD.VehicleTypeId = @pVehicleTypeID)
END
GO

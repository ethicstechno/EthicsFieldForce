IF OBJECT_ID('dbo.spUserCategoryGradeMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUserCategoryGradeMaster_ListAll];
GO

/*********************************************************************
SP Name		: spUserCategoryGradeMaster_ListAll
Created By	: Janvi
Create On	: 2024-12-03
Modified By : 
Modified On : 
Description : spUserCategoryGradeMaster_ListAll
*********************************************************************/ 

CREATE PROCEDURE [dbo].[spUserCategoryGradeMaster_ListAll]    
    @pUserCategoryGradeId INT = 0
AS    
BEGIN   
  IF @pUserCategoryGradeId > 0
    BEGIN

		   SELECT
			UserCategoryGradeId,
			UserCategoryGradeName,
            IsActive
		FROM tblUserCategoryGrades
		WHERE UserCategoryGradeId = @pUserCategoryGradeId  

  
        SELECT DISTINCT 
            ETM.ExpenseTypeId, 
            ETM.ExpenseTypeName,
            CMM.ControlModeName, 
            CMM.ControlModeId,
            VTM.VehicleTypeName, 
            VTM.VehicleTypeId,
            UCGD.Limit, 
            @pUserCategoryGradeId AS UserCategoryGradeId, 
            CCM.CityCategoryName, 
            CCM.CityCategoryId
         FROM tblExpenseTypeMaster ETM WITH (NOLOCK)
        LEFT JOIN tblControlModeMaster CMM 
		ON CMM.ControlModeId = ETM.ControlModeId
		AND CMM.IsDeleted = 0
        LEFT JOIN tblVehicleTypeMaster VTM 
		ON VTM.VehicleTypeId = ETM.VehicleTypeId
		AND VTM.IsDeleted = 0
        LEFT JOIN tblCityCategoryMaster CCM 		
		ON CCM.CityCategoryName <> '1'
		AND CCM.IsDeleted = 0
		LEFT JOIN tblUserCategoryGradeDetail UCGD
		ON UCGD.CityCategoryId = CCM.CityCategoryId
		and UCGD.ExpenseTypeId = ETM.ExpenseTypeId
		and UCGD.ControlModeId = CMM.ControlModeId
		--and UCGD.VehicleTypeId = VTM.VehicleTypeId	      
        and UCGD.UserCategoryGradeId = @pUserCategoryGradeId  
        WHERE ETM.IsDeleted = 0 
        ORDER BY CCM.CityCategoryName ASC
       
    END
    ELSE
    BEGIN
        
		 SELECT
			UserCategoryGradeId,
			UserCategoryGradeName,
			IsActive
		FROM tblUserCategoryGrades
		WHERE UserCategoryGradeId = 0  

        SELECT DISTINCT 
            ETM.ExpenseTypeId, 
            ETM.ExpenseTypeName,
            CMM.ControlModeName, 
            CMM.ControlModeId,
            VTM.VehicleTypeName, 
            VTM.VehicleTypeId,
            0 AS Limit, 
            0 AS UserCategoryGradeId, 
            CCM.CityCategoryName, 
            CCM.CityCategoryId
        FROM tblExpenseTypeMaster ETM WITH (NOLOCK)
        LEFT JOIN tblControlModeMaster CMM 
		ON CMM.ControlModeId = ETM.ControlModeId
		AND CMM.IsDeleted = 0
        LEFT JOIN tblVehicleTypeMaster VTM 
		ON VTM.VehicleTypeId = ETM.VehicleTypeId
		AND VTM.IsDeleted = 0
        LEFT JOIN tblCityCategoryMaster CCM 
		ON CCM.CityCategoryName <> '1'
		AND CCM.IsDeleted = 0 
		WHERE ETM.IsDeleted = 0  
        ORDER BY CCM.CityCategoryName ASC
    END

END
GO

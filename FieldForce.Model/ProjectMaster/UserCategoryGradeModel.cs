using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{    
    public class UserCategoryGrade
    {
        public decimal UserCategoryGradeID { get; set; }
        public string UserCategoryGradeName { get; set; }
        //public decimal CityCategoryId { get; set; }
        //public string CityCategoryName { get; set; }
        //public decimal ExpenseTypeId { get; set; }
        //public string ExpenseTypeName { get; set; }
        //public decimal ControlModeId { get; set; }
        //public string ControlModeName { get; set; }
        //public decimal VehicleTypeId { get; set; }
        //public string VehicleTypeName { get; set; }
        public decimal Limit { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; }
        public string DataStatus { get; set; }
        public List<UserCategoryGradeDetail> UserCategoryGradeDetail { get; set; } = new List<UserCategoryGradeDetail>();
       
    }

    public class UserCategoryGradeDetail
    {
        public decimal UserCategoryGradeDetailID { get; set; }
        public decimal UserCategoryGradeID { get; set; }
        public string UserCategoryGradeName { get; set; }
        public decimal UserId { get; set; }
        public decimal CityCategoryId { get; set; }
        public string CityCategoryName { get; set; }
        public decimal ExpenseTypeId { get; set; }
        public string ExpenseTypeName { get; set; }
        public decimal ControlModeId { get; set; }
        public string ControlModeName { get; set; }
        public decimal VehicleTypeId { get; set; }
        public string VehicleTypeName { get; set; }
        public decimal Limit { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; }
        public string DataStatus { get; set; }
    }


    public class UserCategoryGradeInsertUpdate
    {
        public decimal UserCategoryGradeID { get; set; }
        public string UserCategoryGradeName { get; set; }
        public decimal Limit { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; } = 18;
        public List<UserCategoryGradeDetailInsertUpdate> UserCategoryGradeDetailInsertUpdateDetail { get; set; } = new List<UserCategoryGradeDetailInsertUpdate>();
    }

    public class UserCategoryGradeDetailInsertUpdate
    {
        public decimal UserCategoryGradeDetailID { get; set; }
        public decimal UserCategoryGradeID { get; set; }
        public decimal UserId { get; set; }
        public decimal CityCategoryId { get; set; }
        public decimal ExpenseTypeId { get; set; }       
        public decimal ControlModeId { get; set; }
        public decimal VehicleTypeId { get; set; }
        public decimal Limit { get; set; }
        public bool IsActive { get; set; }
    }
}

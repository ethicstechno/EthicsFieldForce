using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_UserCategoryGrade
    {
        List<UserCategoryGrade> Search(string parameterString, string connectionString);
        DataSet GetById(decimal userCategoryGradeId, string connectionString);
        decimal UserCategoryGradeInsertUpdate(UserCategoryGradeDetailInsertUpdate userCategoryGrade, string userCategoryGradeName, decimal entryUserMasterId, string entryVersion, string connectionString, bool isAddOperation);
        short Delete(decimal userCategoryGradeId, decimal entryUserMasterId, string connectionString);
    }
}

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
        List<UserCategoryGrade> Search(string parameterString, string connectionString, long sourceFormId = 0);
        DataSet GetById(decimal userCategoryGradeId, string connectionString);
        decimal UserCategoryGradeInsertUpdate(UserCategoryGradeDetailInsertUpdate userCategoryGrade, string userCategoryGradeName, decimal entryUserMasterId, string entryVersion, string connectionString, bool isAddOperation, long sourceFormId = 18);
        short Delete(decimal userCategoryGradeId, decimal entryUserMasterId, string connectionString);
    }
}

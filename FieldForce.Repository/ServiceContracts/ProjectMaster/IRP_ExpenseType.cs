using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_ExpenseType
    {
        List<ExpenseType> Search(string parameterString, string connectionString, long sourceFormId = 0);
        ExpenseType GetById(decimal expenseTypeId, string connectionString);
        decimal ExpenseTypeInsertUpdate(ExpenseTypeInsertUpdate expenseType, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal expenseTypeId, decimal entryUserMasterId, string connectionString);
    }
}

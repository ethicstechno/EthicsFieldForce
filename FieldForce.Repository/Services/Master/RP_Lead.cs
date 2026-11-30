using FieldForceWeb.Helper;
using FieldForceWeb.Model.CatalogueDetails;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Repository.ServiceContracts.Master;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Master
{
    public class RP_Lead :IRP_Lead
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Lead()
        {
            context = new SqlDbConnection();
        }

        public RP_Lead(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method
        public long LeadInsertUpdate(LeadInsertUpdate lead, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeadInsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pLeadId", lead.LeadId);
                parameter.AddParam("@pName", lead.Name);
                parameter.AddParam("@pMobileNo", lead.MobileNo);
                parameter.AddParam("@pEmailId", lead.EmailId);
                parameter.AddParam("@pType", lead.Type);
                parameter.AddParam("@pFilePath", lead.FilePath);
                parameter.AddParam("@pNotes", lead.Notes);               
                parameter.AddParam("@pEntryUserMasterId", entryUserMasterId, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    lead.LeadId = Convert.ToInt64(arrayList[0]);
                }
                return lead.LeadId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long LeadDetailsInsertUpdate(LeadDetailsInsertUpdate leadDetails, decimal entryUserMasterId, string connectionString ,SqlDbConnection context)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeadDetailsInsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pLeadDetailsId", leadDetails.LeadDetailsId);
                parameter.AddParam("@pLeadId", leadDetails.LeadId);
                parameter.AddParam("@pProductId", leadDetails.ProductId);
                parameter.AddParam("@pQuantity", leadDetails.Quantity);
                parameter.AddParam("@pUnit", leadDetails.Unit);
                parameter.AddParam("@pRate", leadDetails.Rate);
                parameter.AddParam("@pNotes", leadDetails.LeadDetailsNotes);
                parameter.AddParam("@pEntryUserMasterId", entryUserMasterId, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    leadDetails.LeadDetailsId = Convert.ToInt64(arrayList[0]);
                }
                return leadDetails.LeadDetailsId;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }

            return 0;
        }
        public DataTable LeadListing(long userMasterId , string connectionString)
        {
            try
            {
                DataTable dt = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeadListing";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@userMasterId", userMasterId);
                context.FillDataTable(connectionString, dt, parameter);
                return dt;
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                throw;
            }
        }
        #endregion

    }
}

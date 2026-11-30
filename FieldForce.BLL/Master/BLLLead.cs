using FieldForceWeb.Helper;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Repository.ServiceContracts.Master;
using FieldForceWeb.Repository.Services.Master;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Model.Common;
using System.Data;

namespace FieldForceWeb.BLL.Master
{
    public class BLLLead
    {
        #region Private Variable

        IRP_Lead rp_Lead;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLLead()
        {
            rp_Lead = new RP_Lead();
        }
        public BLLLead(SqlDbConnection context)
        {
            rp_Lead = new RP_Lead(context);
        }

        #endregion

        #region Public Method
        public StatusCode LeadInsertUpdate(LeadInsertUpdate lead, decimal entryUserMasterId)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Lead = new RP_Lead(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                lead.LeadId = rp_Lead.LeadInsertUpdate(lead, entryUserMasterId, connectionString);
                if (lead.LeadId == 0)
                {
                    context.RollbackTransaction();
                    statusCode.Data = lead;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }

                if (lead.LeadDetails != null && lead.LeadDetails.Count > 0)
                {
                    for (int row = 0; row < lead.LeadDetails.Count; row++)
                    {
                        lead.LeadDetails[row].LeadId = lead.LeadId;
                        if (lead.LeadDetails[row].LeadId > 0)
                        {
                            try
                            {
                                LeadDetailsInsertUpdate leadDetails = lead.LeadDetails[row] as LeadDetailsInsertUpdate;
                                if (lead.LeadDetails[row].LeadDetailsId == 0 && lead.LeadDetails[row].LeadId > 0)
                                {
                                    lead.LeadDetails[row].LeadId = lead.LeadDetails[row].LeadId;
                                }
                                lead.LeadDetails[row].LeadDetailsId = rp_Lead.LeadDetailsInsertUpdate(leadDetails, entryUserMasterId, connectionString , context);
                                if (lead.LeadDetails[row].LeadDetailsId == 0)
                                {
                                    context.RollbackTransaction();
                                    statusCode.Data = lead;
                                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                                    statusCode.Message = "Something went wrong. Please contact the administration.";
                                    statusCode.Error.Code = "INQRYR406";
                                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                                    return statusCode;
                                }

                            }
                            catch (Exception ex)
                            {
                                if (!(ex.Message.Contains("S :")))
                                {
                                    context.RollbackTransaction();
                                    statusCode.Data = lead;
                                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                                    statusCode.Error = new Error();
                                    statusCode.Error.GetExceptionError(ex.Message);
                                    ExceptionLog.WriteErrorLog(ex);
                                    return statusCode;
                                }
                            }
                        }                        
                    }
                }
                else
                {
                    context.RollbackTransaction();
                    statusCode.Data = lead;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "At least one piece of information is required.";
                    statusCode.Error.Code = "INQRYR406";
                    statusCode.Error.Message = "At least one piece of information is required.";
                    return statusCode;
                }
                context.CommitTransaction();
                statusCode.Data = lead;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Lead Add/Update Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    context.CommitTransaction();
                    statusCode.Data = lead;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Lead Add/Update Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    statusCode.Data = lead;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }

        public StatusCode LeadListing(long userMasterId)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                DataTable dt = rp_Lead.LeadListing(userMasterId, connectionString);

                if (dt != null && dt.Rows.Count > 0)
                {
                    var leadDict = new Dictionary<long, LeadInsertUpdate>();

                    foreach (DataRow row in dt.Rows)
                    {
                        long leadId = Convert.ToInt64(row["LeadId"]);
                        if (!leadDict.ContainsKey(leadId))
                        {
                            var lead = new LeadInsertUpdate
                            {
                                LeadId = leadId,
                                Name = row["Name"].ToString(),
                                MobileNo = Convert.ToInt64(row["MobileNo"]),
                                EmailId = row["EmailId"].ToString(),
                                Type = Convert.ToInt16(row["Type"]),
                                FilePath = row["FilePath"].ToString(),
                                Notes = row["Notes"].ToString(),                                
                                EntryDate = row["EntryDate"].ToString(),
                                LeadDetails = new List<LeadDetailsInsertUpdate>()
                            };
                            leadDict.Add(leadId, lead);
                        }

                        // If LeadDetailsId is not null, add to LeadDetails list
                        if (row["LeadDetailsId"] != DBNull.Value)
                        {
                            var detail = new LeadDetailsInsertUpdate
                            {
                                LeadDetailsId = Convert.ToInt64(row["LeadDetailsId"]),
                                LeadId = leadId,
                                ProductId = Convert.ToInt64(row["ProductId"]),
                                ProductName = row["ProductName"].ToString(),
                                Quantity = Convert.ToDecimal(row["Quantity"]),
                                Unit = row["Unit"].ToString(),
                                Rate = Convert.ToDecimal(row["Rate"]),
                                Amount = Convert.ToDecimal(row["Amount"]),
                                LeadDetailsNotes = row["LeadDetailsNotes"].ToString()
                            };
                            leadDict[leadId].LeadDetails.Add(detail);
                        }
                    }

                    statusCode.Data = leadDict.Values.ToList();
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Data found successfully";
                    statusCode.Status_cd = "1";
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error
                    {
                        Code = "CATLOG404",
                        Message = "No data found"
                    };
                }

                statusCode.CurrentDateTime = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        #endregion
    }
}

using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Dealer;
using FieldForceWeb.Model.Gallery;
using FieldForceWeb.Repository.ServiceContracts.Dealer;
using FieldForceWeb.Repository.ServiceContracts.Gallery;
using FieldForceWeb.Repository.Services.Dealer;
using FieldForceWeb.Repository.Services.Gallery;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.BLL.Dealer
{
    public class BLLDealerSearch
    {
        #region Private Variable
        IRP_DealerSearch oRP_DealerSearch;
        string connectionString = "";
        #endregion

        #region Constructor
        public BLLDealerSearch()
        {
            oRP_DealerSearch = new RP_DealerSearch();
            connectionString = Helpers.ConnectionString;
        }
        #endregion

        public StatusCode DealerListing(int pageNo, string entryDateTime, string editDateTime)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                DataTable dtDealer = oRP_DealerSearch.DealerListing(pageNo, connectionString, entryDateTime, editDateTime);

                if (dtDealer != null && dtDealer.Rows.Count > 0)
                {
                    List<DealerDetail> dealerList = new List<DealerDetail>();

                    foreach (DataRow row in dtDealer.Rows)
                    {
                        DealerDetail dealer = new DealerDetail
                        {
                            Id = Convert.ToInt64(row["Id"]),
                            DealerName = row["DealerName"].ToString(),
                            ShowroomType = row["ShowroomType"].ToString(),
                            Address = row["Address"].ToString(),
                            City = row["City"].ToString(),
                            State = row["State"].ToString(),
                            Country = row["Country"].ToString(),
                            Pincode = row["Pincode"].ToString(),
                            Email = row["Email"].ToString(),
                            PhoneNumber = row["PhoneNumber"].ToString(),
                            Latitude = row["Latitude"] == DBNull.Value ? null :Convert.ToDecimal(row["Latitude"]),
                            Longitude = row["Longitude"] == DBNull.Value ? null : Convert.ToDecimal(row["Longitude"]),
                            Location = row["Location"].ToString(),
                            EntryDateTime = Helpers.FormatDateTime(row["EntryDatetime"]),
                            EditDateTime = Helpers.FormatDateTime(row["EditDatetime"])
                        };

                        dealerList.Add(dealer);
                    }

                    statusCode.Data = dealerList;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Data found successfully";
                    statusCode.Status_cd = "1";
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error { Code = "DEALER404", Message = "No dealer data found" };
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
    }
}

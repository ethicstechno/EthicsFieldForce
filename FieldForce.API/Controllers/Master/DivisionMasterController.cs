using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Dashboard;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.Master
{   
    public class DivisionMasterController : BaseController
    {
        #region Private Variable

        BLLDashboard bllDashboard;
        BLLAPILoginDetails bllAPILoginDetails;

        #endregion

        #region Constructor
        public DivisionMasterController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllDashboard = new BLLDashboard();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        [HttpPost]
        [Route("api/DivisionMaster/DivisionMasterGet")]
        public List<DivisionMasterList> GetDivisionMaster([FromBody] DivisionMasterGet DivisionMasterList)
        {
            //List<DivisionMasterList> myDivisionMasterList = new List<DivisionMasterList>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();
            //string[] array = new string[4];

            //array[0] = "spDivisionMasterList_Get";
            //array[1] = "@pDivisionMasterId~" + DivisionMasterList.DivisionMasterId;
            //array[2] = "@pUserId~" + DivisionMasterList.UserId;
            //array[3] = "@pParameterString~" + DivisionMasterList.ParameterString;

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            DivisionMasterList oDivisionMasterList = new DivisionMasterList();
            //            oDivisionMasterList.DivisionMasterId = Convert.ToInt64(dtData.Rows[i]["DivisionMasterId"].ToString());
            //            oDivisionMasterList.DivisionName = (dtData.Rows[i]["DivisionName"].ToString());
            //            oDivisionMasterList.IsActive = Convert.ToBoolean(dtData.Rows[i]["IsActive"].ToString());
            //            myDivisionMasterList.Add(oDivisionMasterList);
            //        }
            //    }

            //}
            //return myDivisionMasterList;

            List<DivisionMasterList> myDivisionMasterList = new List<DivisionMasterList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(DivisionMasterList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/DivisionMaster/DivisionMasterGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllDashboard.SearchbyDivision(DivisionMasterList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<DivisionMasterList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<DivisionMasterList>());
        }
    }
}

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
    public class BranchMasterController : BaseController
    {
        #region Private Variable

        BLLDashboard bllDashboard;
        BLLAPILoginDetails bllAPILoginDetails;

        #endregion
        #region Constructor
        public BranchMasterController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllDashboard = new BLLDashboard();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        [HttpPost]
        [Route("api/BranchMaster/BranchMasterGet")]
        public List<BranchMasterList> GetBranchMaster([FromBody] BranchMasterGet BranchMasterList)
        {
            //List<BranchMasterList> myBranchMasterList = new List<BranchMasterList>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();
            //string[] array = new string[4];

            //array[0] = "spBranchMasterList_Get";
            //array[1] = "@pBranchMasterId~" + BranchMasterList.BranchMasterId;
            //array[2] = "@pUserId~" + BranchMasterList.UserId;
            //array[3] = "@pParameterString~" + BranchMasterList.ParameterString;

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            BranchMasterList oBranchMasterList = new BranchMasterList();
            //            oBranchMasterList.BranchMasterId = Convert.ToInt64(dtData.Rows[i]["BranchMasterId"].ToString());
            //            oBranchMasterList.BranchName = (dtData.Rows[i]["BranchName"].ToString());                        
            //            oBranchMasterList.IsActive = Convert.ToBoolean(dtData.Rows[i]["IsActive"].ToString());                       
            //            myBranchMasterList.Add(oBranchMasterList);
            //        }
            //    }

            //}
            //return myBranchMasterList;
            List<BranchMasterList> myBranchMasterList = new List<BranchMasterList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(BranchMasterList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/BranchMaster/BranchMasterGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllDashboard.SearchbyBranch(BranchMasterList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<BranchMasterList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<BranchMasterList>());
        }
    }
}

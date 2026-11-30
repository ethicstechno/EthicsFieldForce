using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class FeedbackController : BaseController
    {
        #region Constructor
        public FeedbackController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
        }
        #endregion

        [HttpPost]
        [Route("api/Feedback/AddFeedback")]
        public UserFeedback AddFeedback([FromBody] UserFeedback feedback)
        {
            if (feedback == null)
            {
                feedback = new UserFeedback();
            }
            if (Convert.ToInt32(feedback.UserId) == 0)
            {
                feedback.Success = false;
                feedback.ReturnMessage = "You are not a valid user";
                return feedback;
            }
            DataAccess da = new DataAccess();
            string[] array = new string[7];

            array[0] = "spFeedbackMaster_Add";
            array[1] = "@pFeedbackID~0";
            array[2] = "@pCustomerName~" + feedback.CustomerName;
            array[3] = "@pMobileNo~" + feedback.MobileNo;
            array[4] = "@pFeedback~" + feedback.Feedback;
            array[5] = "@pIsActive~1";
            array[6] = "@pCreateBy~" + feedback.UserId;


            string result = da.ExcNonQuery(ref array, true);
            if (result.Length > 0)
            {
                if (result.Contains("S :"))
                {
                    feedback.FeedbackID = Convert.ToInt32(array[1]);
                    feedback.Success = true;
                    feedback.ReturnMessage = "Data Processed Succesfully.";
                }
                else
                {
                    feedback.FeedbackID = 0;
                    feedback.Success = false;
                    feedback.ReturnMessage = result.ToString();
                }
            }
            return feedback;
        }

        [HttpPost]
        [Route("api/Feedback/ListFeedback")]
        public List<UserFeedback> ListFeedback([FromBody] UserFeedback feedback)
        {
            if (feedback == null)
            {
                feedback = new UserFeedback();
            }
            List<UserFeedback> myFeedbackList = new List<UserFeedback>();
            if (Convert.ToInt32(feedback.UserId) == 0)
            {
                feedback.Success = false;
                feedback.ReturnMessage = "You are not a valid user";
                myFeedbackList.Add(feedback);
                return myFeedbackList;
            }
            DataAccess da = new DataAccess();
            string[] array = new string[3];

            array[0] = "spFeedbackMaster_ListAll";
            array[1] = "@pUserId~" + feedback.UserId;
            array[2] = "@pFeedbackID~" + feedback.FeedbackID;

            DataTable dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        UserFeedback myFeedback = new UserFeedback();
                        myFeedback.CustomerName = dtData.Rows[i]["CustomerName"].ToString();
                        myFeedback.MobileNo = dtData.Rows[i]["MobileNo"].ToString();
                        myFeedback.Feedback = dtData.Rows[i]["Feedback"].ToString();
                        myFeedbackList.Add(myFeedback);
                    }
                }
            }
            return myFeedbackList;
        }
    }
}

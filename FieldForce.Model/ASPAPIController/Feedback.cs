using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class UserFeedback : ResponseMessage
    {
        public int FeedbackID { get; set; }
        public string CustomerName { get; set; }
        public string MobileNo { get; set; }
        public string Feedback { get; set; }
        public int UserId { get; set; }
        public string ReportName { get; set; }
    }
}

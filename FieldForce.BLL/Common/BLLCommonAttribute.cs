using FieldForceWeb.BLL.Login;
using FieldForceWeb.BLL.MenuMaster;
using FieldForceWeb.BLL.ProjectMaster;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Login;
using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.Common;
using FieldForceWeb.Repository.ServiceContracts.UserManagement;
using FieldForceWeb.Repository.Services.Common;
using FieldForceWeb.Repository.Services.Login;
using FieldForceWeb.Repository.Services.UserManagement;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using WriteUP.Repository.ServiceContracts.Master;
using WriteUP.Repository.Services.Master;
using static FieldForceWeb.Helper.Security;

namespace FieldForceWeb.BLL.Common
{
	public class BLLCommonAttribute
	{
		IRP_Users rp_Users;
        IRP_Common oRP_Common;
        private readonly string connectionString = Helpers.ConnectionString;
		public BLLCommonAttribute()
		{		
			rp_Users = new RP_Users();
            oRP_Common = new RP_Common();
        }
		
		public static bool SendEmail(string ToEmailId, string FromEmailId, string DisplayName, string CCEmailId, string BCCEmailId, string MailBody, string MailSubject, List<string> fileName = null, FieldForceWeb.Model.Users.Users loginResponseModel = null, string Originalurl = "")
		{
			if (loginResponseModel != null && loginResponseModel.LastName != null && loginResponseModel.LastName != null)
			{
				MailBody = MailBody.Replace("{UserName}", (loginResponseModel.FirstName + (string.IsNullOrEmpty(loginResponseModel.LastName.ToString()) ? "" : " " + loginResponseModel.LastName)).ToString());
			}

			if (MailBody.Contains("{UserName}") && Originalurl != "")
			{
				MailBody = MailBody.Replace("{UserName}", "Dear");
			}

			if (MailBody.Contains("{UnsubscribeLink}") && Originalurl != "")
			{
				string uId = "";
				if (loginResponseModel != null && loginResponseModel.UserId > 0)
				{
					uId = WriteUpEncryption.EncryptString(Helpers.SecretKey, loginResponseModel.UserId.ToString()); //reference to encrypation
				}
				MailBody = MailBody.Replace("{UnsubscribeLink}", (Originalurl + "/user/unsubscribe/" + uId));
			}

			if (MailBody.Contains("{PrivacyLink}") && Originalurl != "")
			{
				MailBody = MailBody.Replace("{PrivacyLink}", "#");
			}

			if (MailBody.Contains("{TermsOfUseLink}") && Originalurl != "")
			{
				MailBody = MailBody.Replace("{TermsOfUseLink}", "#");
			}

			return Helpers.SendEmail(ToEmailId, FromEmailId, DisplayName, CCEmailId, BCCEmailId, MailBody, MailSubject, fileName);
		}
        public static List<DropDownKeyValue> GetDropDown(decimal userMasterId, string searchTerm, string type, bool isSelectedAdd = true, bool isLoadAll = false, string tableName = "")
        {
            List<DropDownKeyValue> dropDownKeyValue = new List<DropDownKeyValue>();
            if (isSelectedAdd)
            {

                dropDownKeyValue.Add(new DropDownKeyValue
                {
                    DisplayName = "Please Select",
                    DisplayName1 = "",
                    Value = "0",
                });
            }
			if (type == DropDownType.Unit.ToString())
			{
				BLLProductMaster bllProductMaster = new BLLProductMaster();
				var result = bllProductMaster.Search("", Helpers.ConnectionString);
				if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
				{
					var products = result.Data as List<ProductMaster>; 
					if (products != null)
					{
						dropDownKeyValue.AddRange(products
							.Select(p => p.Unit)
							.Distinct()
							.Where(u => !string.IsNullOrEmpty(u))
							.Select(u => new DropDownKeyValue { DisplayName = u, Value = u })
							.ToList());
					}
				}
			}
			else if (type == DropDownType.AltUnit.ToString())
			{
				BLLProductMaster bllProductMaster = new BLLProductMaster();
				var result = bllProductMaster.Search("", Helpers.ConnectionString);
				if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
				{
					var products = result.Data as List<ProductMaster>;
					if (products != null)
					{
						dropDownKeyValue.AddRange(products
							.Select(p => p.AltUnit)
							.Distinct()
							.Where(u => !string.IsNullOrEmpty(u))
							.Select(u => new DropDownKeyValue { DisplayName = u, Value = u })
							.ToList());
					}
				}
			}
			return dropDownKeyValue;
        }

        public StatusCode NoOfRecordCountGet(string tableName, decimal dropdownMasterId = 0, string AccountIdentification = "")
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var objNoOfCountRecord = oRP_Common.NoOfRecordCountGet(tableName, dropdownMasterId, AccountIdentification, connectionString);
                if (objNoOfCountRecord != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Data = objNoOfCountRecord;
                    statusCode.Message = MessageResources.DataFound;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Message = MessageResources.DataNotFound;
                    statusCode.Data = new NoOfCountRecordModel();
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Data = new NoOfCountRecordModel();
                statusCode.Error.Code = ((int)HttpStatusCode.InternalServerError).ToString();
                statusCode.Error.Message = e.Message;
            }
            return statusCode;
        }
    }
}

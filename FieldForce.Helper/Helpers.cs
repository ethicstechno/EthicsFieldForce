using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.AspNetCore.Hosting;
using System.Data;
using System.Reflection;
using System.Collections.Specialized;
using System.Net.Mail;
using System.Net;
using System.Web;
using System.Data.Common;
using System.Data.SqlClient;

namespace FieldForceWeb.Helper
{
    public class Helpers
    {
        public static IConfiguration StaticConfig { get; set; }
        public static IHostingEnvironment hostingEnvironment;
        public const string APIPrefix = "api/v1/";
        public static string BaseAPIURL => StaticConfig.GetSection("APIURL").Value.ToString();
        public static string BaseAPIPathURL => (StaticConfig.GetSection("BaseAPIPathURL").Value.ToString()).Replace("/api/v1", "");
        public static string LocalBaseAPIPathURL => (StaticConfig.GetSection("LocalBaseAPIPathURL").Value.ToString()).Replace("/api/v1", "");
        
        public static string OriginUrl => StaticConfig.GetSection("HostUrl").Value.ToString();
        public static string OTPTimer => (StaticConfig.GetSection("OTPTimer").Value != null ? StaticConfig.GetSection("OTPTimer").Value.ToString() : "0");
        public static string IdleTimeInMinute => (StaticConfig.GetSection("IdleTimeInMinute").Value != null ? StaticConfig.GetSection("IdleTimeInMinute").Value.ToString() : "0");
        public static string UTCTimeInHour => (StaticConfig.GetSection("UTCTimeInHour").Value != null ? StaticConfig.GetSection("UTCTimeInHour").Value.ToString() : "0");
        public static string UTCTimeInMinute => (StaticConfig.GetSection("UTCTimeInMinute").Value != null ? StaticConfig.GetSection("UTCTimeInMinute").Value.ToString() : "0");
        public static string IsWriteLog => (StaticConfig.GetSection("IsWriteLog").Value != null ? StaticConfig.GetSection("IsWriteLog").Value.ToString() : "0");
        public static string DateFormat => (StaticConfig.GetSection("DateFormat").Value != null ? StaticConfig.GetSection("DateFormat").Value.ToString() : "dd/MM/yyyy");
        public static string grant_type => (StaticConfig.GetSection("grant_type").Value != null ? StaticConfig.GetSection("grant_type").Value.ToString() : "");
        public static string refresh_token => (StaticConfig.GetSection("refresh_token").Value != null ? StaticConfig.GetSection("refresh_token").Value.ToString() : "");
        public static string client_id => (StaticConfig.GetSection("client_id").Value != null ? StaticConfig.GetSection("client_id").Value.ToString() : "");
        public static string client_secret => (StaticConfig.GetSection("client_secret").Value != null ? StaticConfig.GetSection("client_secret").Value.ToString() : "");
        public static string HostUrl => (StaticConfig.GetSection("HostUrl").Value != null ? StaticConfig.GetSection("HostUrl").Value.ToString() : "");
        public static string LoadNoRecord => (StaticConfig.GetSection("LoadNoRecord").Value != null ? StaticConfig.GetSection("LoadNoRecord").Value.ToString() : "0");
        public static string UserPhotoPath => (StaticConfig.GetSection("UserPhotoPath").Value != null ? StaticConfig.GetSection("UserPhotoPath").Value.ToString() : "");
        public static string AppSettingFiles => (StaticConfig.GetSection("AppSettingFiles").Value != null ? StaticConfig.GetSection("AppSettingFiles").Value.ToString() : "");
        public static string TripMeterReadingPhotoPath => (StaticConfig.GetSection("TripMeterReadingPhotoPath").Value != null ? StaticConfig.GetSection("TripMeterReadingPhotoPath").Value.ToString() : "");
        public static string ExpenseDocumentPath => (StaticConfig.GetSection("ExpenseDocumentPath").Value != null ? StaticConfig.GetSection("ExpenseDocumentPath").Value.ToString() : "");
        public static string OrderFilePath => (StaticConfig.GetSection("OrderFilePath").Value != null ? StaticConfig.GetSection("OrderFilePath").Value.ToString() : "");
        public static string MediaLibraryFilePath => (StaticConfig.GetSection("MediaLibraryFilePath").Value != null ? StaticConfig.GetSection("MediaLibraryFilePath").Value.ToString() : "");
        public static string ExpenseDocuments => (StaticConfig.GetSection("ExpenseDocuments").Value != null ? StaticConfig.GetSection("ExpenseDocuments").Value.ToString() : "");
        public static string TripMeterReadingPhotoFiles => (StaticConfig.GetSection("TripMeterReadingPhotoFiles").Value != null ? StaticConfig.GetSection("TripMeterReadingPhotoFiles").Value.ToString() : "");
        public static string UserPhotos => (StaticConfig.GetSection("UserPhotos").Value != null ? StaticConfig.GetSection("UserPhotos").Value.ToString() : "");
        public static string VisitDocumentPath => (StaticConfig.GetSection("VisitDocumentPath").Value != null ? StaticConfig.GetSection("VisitDocumentPath").Value.ToString() : "");
        public static string VisitDocuments => (StaticConfig.GetSection("VisitDocuments").Value != null ? StaticConfig.GetSection("VisitDocuments").Value.ToString() : "");
        public static string smtpserver => (StaticConfig.GetSection("smtpserver").Value != null ? StaticConfig.GetSection("smtpserver").Value.ToString() : "");
        public static string smtpport => (StaticConfig.GetSection("smtpport").Value != null ? StaticConfig.GetSection("smtpport").Value.ToString() : "");
        public static string smtptls => (StaticConfig.GetSection("smtptls").Value != null ? StaticConfig.GetSection("smtptls").Value.ToString() : "");
        public static string smtpusername => (StaticConfig.GetSection("smtpusername").Value != null ? StaticConfig.GetSection("smtpusername").Value.ToString() : "");
        public static string smtppassword => (StaticConfig.GetSection("smtppassword").Value != null ? StaticConfig.GetSection("smtppassword").Value.ToString() : "");
        public static string CustomerRegistrationId => (StaticConfig.GetSection("CustomerRegistrationId").Value != null ? StaticConfig.GetSection("CustomerRegistrationId").Value.ToString() : "");
        public static string GoogleApiKey => (StaticConfig.GetSection("GoogleApiKey").Value != null ? StaticConfig.GetSection("GoogleApiKey").Value.ToString() : "");
        public static string InquiryFilePath => (StaticConfig.GetSection("InquiryFilePath").Value != null ? StaticConfig.GetSection("InquiryFilePath").Value.ToString() : "");  //D.20241207
        public static string QuotationFilePath => (StaticConfig.GetSection("QuotationFilePath").Value != null ? StaticConfig.GetSection("QuotationFilePath").Value.ToString() : ""); //D.20241209
        public static string AccountFilePath => (StaticConfig.GetSection("AccountFilePath").Value != null ? StaticConfig.GetSection("AccountFilePath").Value.ToString() : ""); //D.20241209
        public static string UserPhotosPath => (StaticConfig.GetSection("UserPhotosPath").Value != null ? StaticConfig.GetSection("UserPhotosPath").Value.ToString() : ""); //D.20241212
        public static string CrystalReportURL => StaticConfig.GetSection("CrystalReportURL").Value.ToString();
        public static string WebHostUrl => StaticConfig.GetSection("WebHostUrl").Value.ToString();
		public static string SecretKey => StaticConfig.GetSection("SecretKey").Value.ToString();

        public static string ServerName => (StaticConfig.GetSection("ServerName").Value != null ? StaticConfig.GetSection("ServerName").Value.ToString() : ""); //D.20241212
        public static string DatabaseName => (StaticConfig.GetSection("DatabaseName").Value != null ? StaticConfig.GetSection("DatabaseName").Value.ToString() : ""); //D.20241212
        public static string UserName => (StaticConfig.GetSection("UserName").Value != null ? StaticConfig.GetSection("UserName").Value.ToString() : ""); //D.20241212
        public static string UserId => (StaticConfig.GetSection("UserId").Value != null ? StaticConfig.GetSection("UserId").Value.ToString() : ""); //D.20241212
        public static string Password => (StaticConfig.GetSection("Password").Value != null ? StaticConfig.GetSection("Password").Value.ToString() : ""); //D.20241212
        public static string CrystalReportPath => (StaticConfig.GetSection("CrystalReportPath").Value != null ? StaticConfig.GetSection("CrystalReportPath").Value.ToString() : ""); //D.20241212
        public static string CrystalExportReportPath => (StaticConfig.GetSection("CrystalExportReportPath").Value != null ? StaticConfig.GetSection("CrystalExportReportPath").Value.ToString() : ""); //D.20241212
        public static string CrystralFilePath => (StaticConfig.GetSection("CrystralFilePath").Value != null ? StaticConfig.GetSection("CrystralFilePath").Value.ToString() : ""); // PAVAN 20250130
        public static string DynamicReportPath => (StaticConfig.GetSection("DynamicReportPath").Value != null ? StaticConfig.GetSection("DynamicReportPath").Value.ToString() : ""); // PAVAN 20250131
        public static string ReportODBCName => (StaticConfig.GetSection("ReportODBCName").Value != null ? StaticConfig.GetSection("ReportODBCName").Value.ToString() : "");
        public static string IsMobileBaseWeb => (StaticConfig.GetSection("IsMobileBaseWeb").Value != null ? StaticConfig.GetSection("IsMobileBaseWeb").Value.ToString() : "");
		public static string PushNotificationTimeInMinute => (StaticConfig.GetSection("PushNotificationTimeInMinute").Value != null ? StaticConfig.GetSection("PushNotificationTimeInMinute").Value.ToString() : "1");
        public static string ProductImage => (StaticConfig.GetSection("ProductImage").Value != null ? StaticConfig.GetSection("ProductImage").Value.ToString() : "");

        #region EmailConfig
        public static string FromAddress
		{
			get
			{
				return StaticConfig.GetSection("EmailConfig").GetSection("FromAddress").Value;
			}
		}

		public static string BCCEmailAddress
		{
			get
			{
				return StaticConfig.GetSection("EmailConfig").GetSection("BCCEmailAddress").Value;
			}
		}

		public static string CCEmailAddress
		{
			get
			{
				return StaticConfig.GetSection("EmailConfig").GetSection("CCEmailAddress").Value;
			}
		}


		public static string SMTPUser
		{
			get
			{
				return StaticConfig.GetSection("EmailConfig").GetSection("SMTPUser").Value;
			}
		}
		public static string SMTPPassword
		{
			get
			{
				return StaticConfig.GetSection("EmailConfig").GetSection("SMTPPassword").Value;
			}
		}
		public static string SMTPPort
		{
			get
			{
				return StaticConfig.GetSection("EmailConfig").GetSection("SMTPPort").Value;
			}
		}
		public static string SMTPHost
		{
			get
			{
				return StaticConfig.GetSection("EmailConfig").GetSection("SMTPHost").Value;
			}
		}
		public static string EnableSSL
		{
			get
			{
				return StaticConfig.GetSection("EmailConfig").GetSection("EnableSSL").Value;
			}
		}
		public static string ToAddress
		{
			get
			{
				return StaticConfig.GetSection("EmailConfig").GetSection("ToAddress").Value;
			}
		}
		#endregion

		public static int TotalRecordPage = 20;
        public static string ConnectionString
        {
            get
            {
                return StaticConfig.GetConnectionString("ConnectionString");
            }
        }
        public static string Version
        {
            get
            {
                return StaticConfig.GetSection("Version").Value;
            }
        }
		
		public static DateTime GetServerDate()
        {
            DateTime m_Date = default(DateTime);
            m_Date = System.DateTime.Now;
            return m_Date;
        }

        public static string ClientIPAddress()
        {
            //return Convert.ToString("127.0.0.1");
            return Convert.ToString("");
        }

        public static string GetUTCWiseCurrentDatime()
        {
            string chars = System.DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
            try
            {
                int utctHours = 0; int utctMinute = 0;
                int.TryParse(UTCTimeInHour, out utctHours);
                int.TryParse(UTCTimeInMinute, out utctMinute);

                chars = (DateTimeOffset.Now.ToOffset(new TimeSpan(utctHours, utctMinute, 0))).ToString("yyyy-MM-dd HH:mm:ss");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return new string(chars);
        }
        public static NameValueCollection GetQueryParameters(string sqlQuery, DataRow dataRow, DataRow gridRecord, ref string mspName, Dictionary<string, string> spParametersGet)
        {
            var parameters = new NameValueCollection();
            if (dataRow != null)
            {
                foreach (DataColumn column in dataRow.Table.Columns)
                {                   
                    var parameterName = $"@{column.ColumnName}";
                    //if (!(column.ColumnName == "ParameterString" || column.ColumnName == "ReportGroupBy" || column.ColumnName == "Filter" || column.ColumnName == "FilterParameterString")) 
                    {
                        if (sqlQuery.ToLower().Contains(parameterName.ToLower()))
                        {
                            if (!(parameters.AllKeys.Contains(parameterName)))
                            {
                                string checkParameter = parameterName.ToLower();
                                if (!checkParameter.StartsWith("@"))
                                {
                                    checkParameter = ("@" + parameterName.ToLower());
                                }
                                if (spParametersGet.ContainsKey(checkParameter))
                                {
                                    parameters.Add(parameterName, Convert.ToString(dataRow[column.ColumnName]));
                                }
                            }

                        }
                    }

                }
            }
            if (dataRow != null && (dataRow.Table.Columns.Contains("ParameterString") || dataRow.Table.Columns.Contains("FilterParameterString")))
            {
                foreach (DataColumn column in dataRow.Table.Columns)
                {
                    //if ((column.ColumnName == "ParameterString" || column.ColumnName == "ReportGroupBy" || column.ColumnName == "Filter" || column.ColumnName == "FilterParameterString")) 
                    {
                        var parameterName = $"@p{column.ColumnName}";
                        if (!(parameters.AllKeys.Contains(parameterName)))
                        {
                            string checkParameter = parameterName.ToLower();
                            if (!checkParameter.StartsWith("@"))
                            {
                                checkParameter = ("@" + parameterName.ToLower());
                            }
                            if (spParametersGet.ContainsKey(checkParameter))
                            {
                                parameters.Add(parameterName, Convert.ToString(dataRow[column.ColumnName]));
                            }
                        }
                    }
                }
            }
            if (gridRecord != null)
            {
                foreach (DataColumn column in gridRecord.Table.Columns)
                {
                    var parameterName = $"@{column.ColumnName}";
                    var myBkupParameterName = parameterName;
                    parameterName = parameterName.Replace("[", "");
                    parameterName = parameterName.Replace("]", "");
                    if (sqlQuery.ToLower().Contains(parameterName.ToLower()))
                    {
                        if (!(parameters.AllKeys.Contains(parameterName)))
                        {
                            string checkParameter = parameterName.ToLower();
                            if (!checkParameter.StartsWith("@"))
                            {
                                checkParameter = ("@" + parameterName.ToLower());
                            }
                            if (spParametersGet.ContainsKey(checkParameter))
                            {
                                parameters.Add(parameterName, Convert.ToString(gridRecord[column.ColumnName]));
                            }
                        }
                        mspName = mspName.Replace("[" + myBkupParameterName + "]", Convert.ToString(gridRecord[column.ColumnName]));
                    }
                }
            }
            return parameters;
        }
        public static NameValueCollection GetReplaceQueryParameters(ref NameValueCollection parameters, string sqlQuery, string columnName, string value, ref string mspName, Dictionary<string, string> spParametersGet)
        {
            if (parameters != null)
            {
                var parameterName = $"@{columnName}";
                var myBkupParameterName = parameterName;
                parameterName = parameterName.Replace("[", "");
                parameterName = parameterName.Replace("]", "");
                if (sqlQuery.ToLower().Contains(parameterName.ToLower()))
                {
                    if (!(parameters.AllKeys.Contains(parameterName)))
                    {
                        string checkParameter = parameterName.ToLower();
                        if(!checkParameter.StartsWith("@"))
                        {
                            checkParameter = ("@" + parameterName.ToLower());
                        }
                        if (spParametersGet.ContainsKey(checkParameter))
                        {
                            parameters.Add(parameterName, Convert.ToString(value));
                        }
                    }
                    mspName = mspName.Replace(parameterName, Convert.ToString(value));
                    mspName = mspName.Replace("[" + myBkupParameterName + "]", Convert.ToString(value));

                }
                return parameters;
            }
            else
            {
                return parameters;
            }
        }

        public static NameValueCollection GetAddNewReplaceQueryParameters(ref NameValueCollection parameters, string columnName, string value, Dictionary<string, string> spParametersGet)
        {
            if (parameters != null)
            {
                var parameterName = $"@{columnName}";
                var myBkupParameterName = parameterName;
                parameterName = parameterName.Replace("[", "");
                parameterName = parameterName.Replace("]", "");
                
                    if (!(parameters.AllKeys.Contains(parameterName)))
                    {
                        string checkParameter = parameterName.ToLower();
                        if (!checkParameter.StartsWith("@"))
                        {
                            checkParameter = ("@" + parameterName.ToLower());
                        }
                        if (spParametersGet.ContainsKey(checkParameter))
                        {
                            parameters.Add(parameterName, Convert.ToString(value));
                        }
                    }                   
                
                return parameters;
            }
            else
            {
                return parameters;
            }
        }

        public static T ConvertToSingleModel<T>(DataTable dt)
        {
            try
            {
                if (dt != null)
                {
                    List<string> columns = dt.Columns.Cast<DataColumn>().Select(c => c.ColumnName.ToLower()).ToList();
                    PropertyInfo[] properties = typeof(T).GetProperties();
                    return dt.AsEnumerable().Select(r =>
                    {
                        T instance = Activator.CreateInstance<T>();
                        foreach (PropertyInfo propertyInfo in properties)
                        {
                            if (columns.Contains(propertyInfo.Name.ToLower()) && !Convert.IsDBNull(r[propertyInfo.Name]))
                            {
                                if (dt.Columns[propertyInfo.Name].DataType.Name == DbType.Date.ToString())
                                    propertyInfo.SetValue(instance, Convert.ToDateTime(r[propertyInfo.Name]).ToString("dd/MM/yyyy"));
                                else if (dt.Columns[propertyInfo.Name].DataType.Name == DbType.DateTime.ToString())
                                    propertyInfo.SetValue(instance, Convert.ToDateTime(r[propertyInfo.Name]).ToString("dd/MM/yyyy HH:mm:ss"));
                                else
                                    //propertyInfo.SetValue(instance, r[propertyInfo.Name]);
                                    propertyInfo.SetValue(instance, Convert.ChangeType(r[propertyInfo.Name], propertyInfo.PropertyType));
                            }
                        }
                        return instance;
                    }).FirstOrDefault<T>();
                }
                else
                {
                    return default(T);
                }
            }
            catch (Exception)
            {
                throw;
            }
        }

        public static string GenerateNumber(int min, int max)
        {
            Random random = new Random();
            return random.Next(min, max).ToString();
        }

        public static string UploadAttachment(string logoBase64, string fileName, string folderName, string subFolderName,
                                           bool isTemp, string additionalName, bool IsUrlPath = false)
        {
            if (string.IsNullOrEmpty(fileName)) return string.Empty;
            string extension = Path.GetExtension(fileName);
            string base64 = logoBase64.Substring(logoBase64.IndexOf(',') + 1);

            string randomNumber = "";  // Goletar.Nikunj 20230719          
            randomNumber = fileName.Replace(extension, "");
            randomNumber = randomNumber.Replace(".", "");
            randomNumber = randomNumber.Replace("select", "-");
            randomNumber = randomNumber.Replace(";", "-");
            randomNumber = randomNumber.Replace("update", "-");
            randomNumber = randomNumber.Replace("drop", "-");
            randomNumber = randomNumber.Replace("delete", "-");
            randomNumber = randomNumber.Replace("insert", "-");


            randomNumber = randomNumber.Replace("{", "-");
            randomNumber = randomNumber.Replace("}", "-");

            randomNumber = randomNumber.Replace("[", "-");
            randomNumber = randomNumber.Replace("]", "-");

            randomNumber = randomNumber.Replace("(", "-");
            randomNumber = randomNumber.Replace(")", "-");

            randomNumber = randomNumber.Replace("@", "-");
            randomNumber = randomNumber.Replace("#", "-");
            randomNumber = randomNumber.Replace("$", "-");
            randomNumber = randomNumber.Replace("%", "-");
            randomNumber = randomNumber.Replace("^", "-");
            randomNumber = randomNumber.Replace("&", "-");
            randomNumber = randomNumber.Replace("*", "-");
            randomNumber = randomNumber.Replace("!", "-");
            randomNumber = randomNumber.Replace("~", "-");
            randomNumber = randomNumber.Replace("`", "-");
            randomNumber = randomNumber.Replace("'", "-");
            randomNumber = randomNumber.Replace("\"", "-");
            randomNumber = randomNumber.Replace(":", "-");
            randomNumber = randomNumber.Replace("?", "-");

            randomNumber = randomNumber.Replace("<", "-");
            randomNumber = randomNumber.Replace(">", "-");
            randomNumber = randomNumber.Replace("+", "-");
            randomNumber = randomNumber.Replace("=", "-");
            randomNumber = randomNumber.Replace("/", "-");
            randomNumber = randomNumber.Replace("_", "-");
            randomNumber = randomNumber.Replace("|", "-");
            randomNumber = randomNumber.Replace("\\", "-");

            randomNumber = randomNumber.Replace(" ", "-");

            randomNumber = randomNumber.Replace("..", "-");
            randomNumber = randomNumber.Replace("--", "-");
            if (randomNumber.Length > 50)
            {
                randomNumber = randomNumber.Substring(0, 49);
            }
            randomNumber = "-" + GenerateNumber(100, 999) + "-" + randomNumber;
            base64 = base64.Trim('\0');
            string filePath = "";
            if (isTemp)
            {
                filePath = String.Format("~/Content/files/Temp/temp-{0}{1}{2}{3}", additionalName,
                                         DateTime.Now.ToString("yyyyMMddHHmmssfff"), randomNumber, extension);
            }
            else
            {
                filePath = String.Format("~/{0}", folderName);
                if (!string.IsNullOrEmpty(subFolderName))
                {
                    filePath += string.Format("/{0}", subFolderName);
                }

                string dirPath = Path.Combine(Helpers.UserPhotosPath, filePath).Replace("~/", "/");
                if (!Directory.Exists(dirPath))
                {
                    Directory.CreateDirectory(dirPath);
                }

                filePath = String.Format(filePath + "/attachment-{0}{1}{2}{3}", additionalName,
                                         DateTime.Now.ToString("yyyyMMddHHmmssfff"), randomNumber, extension);
            }
            string path = Path.Combine(Helpers.UserPhotosPath, filePath).Replace("~/", "/");
            var bytes = Convert.FromBase64String(base64);
            using (var imageFile = new FileStream(path, FileMode.OpenOrCreate))
            {
                imageFile.Write(bytes, 0, bytes.Length);
                imageFile.Flush();
            }
            filePath = filePath.Replace("~", "");
            if (!IsUrlPath)
            {
                return filePath;
            }
            return filePath;
        }
		public static bool SendEmail(string ToEmailId, string FromEmailId, string DisplayName, string CCEmailId, string BCCEmailId, string MailBody, string MailSubject, List<string> fileName = null)
		{
			try
			{
				MailMessage mail = new System.Net.Mail.MailMessage();
				if (string.IsNullOrEmpty(ToEmailId))
				{
					ToEmailId = ToAddress;
				}

				if (!string.IsNullOrEmpty(ToEmailId))
				{
					string[] to = (ToEmailId.Replace(",", ";") + ";").Split(';');
					if (to != null && to.Count() > 0)
					{
						foreach (var email in to)
						{
							if (!string.IsNullOrEmpty(email) && email.Contains("@") && email.Contains(".") && (!(email.Contains("@."))))
							{
								try
								{
									mail.To.Add(new MailAddress(email.Trim()));
								}
								catch (Exception)
								{

								}
							}
						}
					}
				}

				if (string.IsNullOrEmpty(BCCEmailId))
				{
					if (!string.IsNullOrEmpty(BCCEmailAddress))
					{
						BCCEmailId = BCCEmailAddress.ToString();
					}
				}
				if (!string.IsNullOrEmpty(BCCEmailId))
				{
					string[] bcc = (BCCEmailId.Replace(",", ";") + ";").Split(';');
					if (bcc != null && bcc.Count() > 0)
					{
						foreach (var email in bcc)
						{
							if (!string.IsNullOrEmpty(email) && email.Contains("@") && email.Contains(".") && (!(email.Contains("@."))))
							{
								try
								{
									mail.Bcc.Add(new MailAddress(email.Trim()));
								}
								catch (Exception)
								{

								}
							}
						}
					}
				}

				if (string.IsNullOrEmpty(CCEmailId))
				{
					if (!string.IsNullOrEmpty(CCEmailAddress))
					{
						CCEmailId = CCEmailAddress.ToString();
					}
				}
				if (!string.IsNullOrEmpty(CCEmailId))
				{
					string[] cc = (CCEmailId.Replace(",", ";") + ";").Split(';');
					if (cc != null && cc.Count() > 0)
					{
						foreach (var email in cc)
						{
							if (!string.IsNullOrEmpty(email) && email.Contains("@") && email.Contains(".") && (!(email.Contains("@."))))
							{
								try
								{
									mail.CC.Add(new MailAddress(email.Trim()));
								}
								catch (Exception)
								{

								}
							}
						}
					}
				}



				if (!string.IsNullOrEmpty(FromEmailId))
					mail.From = new MailAddress(FromEmailId, DisplayName);
				else
					mail.From = new MailAddress(FromAddress);

				mail.Subject = MailSubject;
				mail.Body = HttpUtility.HtmlDecode(MailBody);
				mail.IsBodyHtml = true;

				if (fileName != null && fileName.Count > 0)
				{
					foreach (var item in fileName)
					{
						// var attachment = HttpContext.Current.Server.MapPath(new Uri(item).LocalPath);
						mail.Attachments.Add(new Attachment(item));
					}

				}

				//Get SMTP Information from config file//
				SmtpClient smtp = new SmtpClient();

				smtp.Host = SMTPHost;
				smtp.Port = Convert.ToInt32(SMTPPort);

				if (EnableSSL == "true")
					smtp.EnableSsl = true;
				else if (EnableSSL == "false")
					smtp.EnableSsl = false;

				smtp.DeliveryMethod = SmtpDeliveryMethod.Network;
				smtp.UseDefaultCredentials = false;

				string UserId, Password;
				UserId = SMTPUser;
				Password = SMTPPassword;

				if (UserId != null && UserId != "")
					smtp.Credentials = new System.Net.NetworkCredential(UserId, Password);

				smtp.Send(mail);
				return true;
			}
			catch (SmtpException smtp)
			{
				ExceptionLog.WriteErrorLog(smtp);
				return false;
			}
			catch (Exception e)
			{
				ExceptionLog.WriteErrorLog(e);

				return false;
			}
		}

        public static Dictionary<string, string> GetStoredProcedureParameters(string connectionString, string spName)
        {
            Dictionary<string, string> parameters = new Dictionary<string, string>();
            using (SqlConnection conn = new SqlConnection(connectionString))
            {
                conn.Open();
                string query = @"
                SELECT PARAMETER_NAME, DATA_TYPE 
                FROM INFORMATION_SCHEMA.PARAMETERS 
                WHERE SPECIFIC_NAME = @spName";

                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@spName", spName);

                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            string paramName = reader["PARAMETER_NAME"].ToString().ToLower();
                            string dataType = reader["DATA_TYPE"].ToString();
                            parameters[paramName] = dataType;
                        }
                    }
                }
            }

            return parameters;
        }

        public static string GetActionUrl(string actionname, string controller, string navigationUrl = "", object parameters = null)
        {
            string url = "/";
            url += controller;
            if (!string.IsNullOrEmpty(navigationUrl))
            {
                url += navigationUrl;
            }
            else if (!string.IsNullOrEmpty(actionname) && actionname.ToLower() != "index")
            {
                url += "/" + actionname;
            }
            return url;
        }

        public static string FormatDateTime(object dbValue)
        {
            if (dbValue == DBNull.Value || dbValue == null) return null;

            DateTime dt;
            if (DateTime.TryParse(dbValue.ToString(), out dt))
            {

                return dt.ToString("yyyy-MM-dd HH:mm:ss.fff");
            }
            return dbValue.ToString();
        }

    }
}

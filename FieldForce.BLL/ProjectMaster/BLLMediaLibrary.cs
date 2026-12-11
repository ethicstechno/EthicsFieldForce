using FieldForceWeb.Helper;
using FieldForceWeb.Repository;
using System.Net;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.Master;
using FieldForceWeb.Repository.Services.Master;
using FieldForceWeb.Model.Master;
using System.Data;
using Newtonsoft.Json;
using System.Text.RegularExpressions;

namespace FieldForceWeb.BLL.ProjectMaster
{
    public class BLLMediaLibrary
    {
        #region Private Member
        IRP_MediaLibrary oRP_MediaLibrary;		
		#endregion

		#region Constructor
		public BLLMediaLibrary()
        {
            oRP_MediaLibrary = new RP_MediaLibrary();
        }

		public BLLMediaLibrary(SqlDbConnection context)
		{
			oRP_MediaLibrary = new RP_MediaLibrary(context);
		}
		#endregion

		#region Public Methods
		public StatusCode Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var dtDepartment = oRP_MediaLibrary.Search(parameterString, connectionString, sourceFormId);
                if (dtDepartment != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtDepartment;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "Media Library details not found.";
                    statusCode.Message = "Media Library details not found.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        public MediaLibrary GetById(decimal mediaId, string connectionString)
        {
            try
            {
                var dt = oRP_MediaLibrary.GetById(mediaId, connectionString); // Now returns DataTable

                if (dt == null || dt.Rows.Count == 0)
                    return null;

                var media = new MediaLibrary
                {
                    MediaId = Convert.ToInt64(dt.Rows[0]["MediaId"]),
                    MediaName = dt.Rows[0]["MediaName"].ToString(),
                    MediaType = dt.Rows[0]["MediaType"].ToString(),
                    Description = dt.Rows[0]["Description"]?.ToString(),
					Status = Convert.ToInt32(dt.Rows[0]["Status"]) == 1,
					MediaFiles = new List<MediaFile>()
                };

                string json = dt.Rows[0]["MediaFilesJson"]?.ToString();
                if (!string.IsNullOrEmpty(json))
                {
                    media.MediaFiles = JsonConvert.DeserializeObject<List<MediaFile>>(json);
                }

                return media;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public StatusCode MediaLibraryInsertUpdate(MediaLibrary model, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            #region File Path set
            if (model.MediaFiles != null && model.MediaFiles.Count > 0)
            {
                foreach (var mediaFile in model.MediaFiles)
                {
                    if (string.IsNullOrEmpty(mediaFile.FileName))
                        continue;

                    // If FilePath contains MediaLibrary path, it’s already uploaded
                    if (!string.IsNullOrEmpty(mediaFile.FilePath) && mediaFile.FilePath.Contains("MediaLibraryFilePath"))
                    {
                        // Remove base URL, store only relative path in DB
                        mediaFile.FilePath = mediaFile.FilePath.Replace(Helpers.BaseAPIPathURL + "/", "").TrimStart('/');
                    }
                    else
                    {
                        // This is a new base64 file; save it and get relative path
                        mediaFile.FilePath = SaveMediaFileFromBase64(mediaFile.FilePath);
                    }

                    // Always ensure FileName is cleaned
                    mediaFile.FileName = GetOriginalFileName(mediaFile.FileName);
                }
            }


            #endregion

            SqlDbConnection context = new SqlDbConnection();
			StatusCode statusCode = new StatusCode();

			oRP_MediaLibrary = new RP_MediaLibrary(context);			

			try
            {				
				context.BeginTransaction(connectionString, IsolationLevel.Serializable);

                model.MediaId = oRP_MediaLibrary.MediaLibraryInsertUpdate(model, entryUserMasterId, entryVersion, connectionString);

                if (model.MediaFiles != null && model.MediaFiles.Count > 0)
                {
                    foreach (var file in model.MediaFiles)
                    {
                        file.MediaId = model.MediaId;
                        file.MediaFileId = oRP_MediaLibrary.MediaFileInsertUpdate(file, entryUserMasterId ,connectionString, context);

                        if (file.MediaFileId == 0)
                        {
                            context.RollbackTransaction();
                            statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                            statusCode.Message = "Failed to save media file.";
                            return statusCode;
                        }
                    }
                }
                context.CommitTransaction();

                statusCode.Data = model.MediaId; 
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Media library and files saved successfully.";
            }
            catch (Exception ex)
            {
                context.RollbackTransaction();
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        public StatusCode Delete(decimal uniqueId, decimal entryUserMasterId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();			
            try
            {
                short returnValue = oRP_MediaLibrary.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Media Library deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "MEDIALIBRARY404";
                    statusCode.Error.Message = "This Media Library does not exist so you can not delete this record.";
                    statusCode.Message = "This Media Library does not exist so you can not delete this record.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        public StatusCode DetailsDelete(decimal uniqueId, decimal entryUserMasterId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();           
            try
            {
                short returnValue = oRP_MediaLibrary.DetailsDelete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Media Library Details deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "MEDIALIBRARY404";
                    statusCode.Error.Message = "This Media Library does not exist so you can not delete this record.";
                    statusCode.Message = "This Media Library does not exist so you can not delete this record.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        #region "Public/Private Functions"
        private string SaveMediaFileFromBase64(string base64DataUrlOrFilePath)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(base64DataUrlOrFilePath) || base64DataUrlOrFilePath.ToLower() == "string")
                    return "";
                if (!base64DataUrlOrFilePath.StartsWith("data:"))
                {
                    return base64DataUrlOrFilePath;
                }

                string extension = ".dat";
                if (base64DataUrlOrFilePath.Contains("image/jpeg") || base64DataUrlOrFilePath.Contains("image/jpg")) extension = ".jpeg";
                else if (base64DataUrlOrFilePath.Contains("image/png")) extension = ".png";
                else if (base64DataUrlOrFilePath.Contains("image/webp")) extension = ".webp";
                else if (base64DataUrlOrFilePath.Contains("image/gif")) extension = ".gif";
                else if (base64DataUrlOrFilePath.Contains("application/pdf")) extension = ".pdf";

                if (!Directory.Exists(Helpers.MediaLibraryFilePath))
                {
                    Directory.CreateDirectory(Helpers.MediaLibraryFilePath);
                }

                string myfilename = $"{Guid.NewGuid()}{extension}";
                string filePath = Path.Combine(Helpers.MediaLibraryFilePath, myfilename);
                string accountReturnFilePath = filePath.Replace(@"wwwroot/", "");

                var base64 = base64DataUrlOrFilePath.Substring(base64DataUrlOrFilePath.IndexOf(',') + 1);
                var bytes = Convert.FromBase64String(base64);

                using (var fs = new FileStream(filePath, FileMode.Create))
                {
                    fs.Write(bytes, 0, bytes.Length);
                    fs.Flush();
                }

                var pathToRemove = Helpers.UserPhotosPath;
                if (filePath.StartsWith(pathToRemove) && !string.IsNullOrWhiteSpace(pathToRemove))
                    accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");

                return accountReturnFilePath.Replace("\\", "/");
            }
            catch
            {
                throw;
            }
        }
        private string GetOriginalFileName(string base64OrPath)
        {
            try
            {
                if (base64OrPath.StartsWith("data:"))
                {
                    var match = Regex.Match(base64OrPath, @"name=(.*?)(&|$)");
                    if (match.Success)
                        return match.Groups[1].Value;
                    return "UploadedFile"; // fallback
                }
                else
                {
                    return Path.GetFileName(base64OrPath);
                }
            }
            catch
            {
                return "UploadedFile";
            }
        }

        #endregion
        #endregion
    }
}

using System.Net;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository;
using WriteUP.Repository.ServiceContracts.Master;
using WriteUP.Repository.Services.Master;

namespace WriteUP.BLL.Master
{
	public class BLLTemplateMaster
	{
		#region Private Variable

		IRP_TemplateMaster rp_TemplateMaster;
		private readonly string connectionString = Helpers.ConnectionString;

		#endregion

		#region Constructor

		public BLLTemplateMaster()
		{
			rp_TemplateMaster = new RP_TemplateMaster();
		}
		public BLLTemplateMaster(SqlDbConnection context)
		{
			rp_TemplateMaster = new RP_TemplateMaster(context);
		}

		#endregion

		#region Public Method

		public StatusCode TemplateGet(string templateType, string templateKey) 
		{
			StatusCode statusCode = new StatusCode();
			try
			{
				var result = rp_TemplateMaster.TemplateGet(templateType, templateKey, connectionString); 
				if (result != null && result.Count > 0)
				{
					statusCode.Code = (int)HttpStatusCode.OK;
					statusCode.Message = MessageResources.DataFound;
					statusCode.Data = result;
					return statusCode;
				}
				else
				{
					statusCode.Code = (int)HttpStatusCode.OK;
					statusCode.Message = MessageResources.DataNotFound;
					return statusCode;
				}
			}
			catch (Exception e)
			{
				ExceptionLog.WriteErrorLog(e);
				statusCode.Code = (int)HttpStatusCode.InternalServerError;
				statusCode.Message = e.Message;
			}

			return statusCode;
		}

		#endregion

	}
}

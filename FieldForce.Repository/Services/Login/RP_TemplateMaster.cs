using FieldForceWeb.Helper;
using FieldForceWeb.Repository;
using System.Data;
using WriteUP.Model.Master;
using WriteUP.Repository.ServiceContracts.Master;

namespace WriteUP.Repository.Services.Master
{
	public class RP_TemplateMaster : IRP_TemplateMaster
	{
		#region Private Variable

		private readonly SqlDbConnection context;

		#endregion

		#region Constructor

		public RP_TemplateMaster()
		{
			context = new SqlDbConnection();
		}

		public RP_TemplateMaster(SqlDbConnection _context)
		{
			context = _context;
		}

		#endregion

		#region Public Method

		public List<TemplateMaster> TemplateGet(string type, string templateKey, string connectionString)
		{
			DataTable dtTemplateMaster = new DataTable();
			try
			{
				templateKey = (string.IsNullOrEmpty(templateKey) ? "" : templateKey.Trim());
				SqlDbConnection context = new SqlDbConnection();
				Parameter parameter = new Parameter();
				parameter.CommandText = "spTemplateMaster_Get";
				parameter.CommandType = CommandType.StoredProcedure;
				parameter.AddParam("@templateKey", templateKey);
				parameter.AddParam("@type", type);
				context.FillDataTable(connectionString, dtTemplateMaster, parameter);
				return dtTemplateMaster.ConvertToList<TemplateMaster>();
			}
			catch (Exception e)
			{
				ExceptionLog.WriteErrorLog(e);
			}
			return new List<TemplateMaster>();
		}

		#endregion

	}
}

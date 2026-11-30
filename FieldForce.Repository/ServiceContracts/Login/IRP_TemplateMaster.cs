using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WriteUP.Model.Master;

namespace WriteUP.Repository.ServiceContracts.Master
{
	public interface IRP_TemplateMaster
	{
		List<TemplateMaster> TemplateGet(string type, string templateKey, string connectionString);

    }
}

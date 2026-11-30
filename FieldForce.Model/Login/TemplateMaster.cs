using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WriteUP.Model.Master
{
	public class TemplateMaster
	{
		public decimal TemplateMasterId { get; set; }
		public string Type { get; set; }
		public string TemplateKey { get; set; }
		public string Description { get; set; }
		public string TemplateBody { get; set; }
		public string Mailsubject { get; set; }		
		public bool DeActivated { get; set; }
	}
}

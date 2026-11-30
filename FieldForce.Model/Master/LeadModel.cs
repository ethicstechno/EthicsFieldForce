using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Master
{
    public class LeadInsertUpdate
    {
        public long LeadId {  get; set; }
        public string Name { get; set; }
        public long MobileNo { get; set; }
        public string EmailId { get; set; }
        public Int16 Type { get; set; }
        public string FilePath { get; set; }
        public string Notes { get; set; }
        public string EntryDate { get; set; }       
        public List<LeadDetailsInsertUpdate> LeadDetails { get; set; }
    }
    public class LeadDetailsInsertUpdate
    {
        public long LeadDetailsId { get; set; }
        public long LeadId { get; set; }
        public long ProductId  { get; set; }
        public string ProductName { get; set; }
        public decimal Quantity { get; set; }
        public string Unit { get; set; }
        public decimal Rate { get; set; }
        public decimal Amount { get; set; }
        public string LeadDetailsNotes { get; set; }
    }
}

using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ASPAPIController
{
    public interface IRP_Inquiry
    {
        public List<Inquiry> GetInquiryList(InquiryListGet inquirygetlistget, string connectionString);
        public List<Inquiry> GetInquiryDetails(InquiryListDetails inquirygetlistget, string connectionString);
        public List<InquiryDetails> GetInquiryProductDetails(InquiryListDetails inquirygetlistget, string connectionString);
        public long InquiryInsertUpdate(Inquiry Inquiry, string connectionString);
        public long InquiryDetailsInsertUpdate(InquiryDetails inquiryDetails, string connectionString, SqlDbConnection context);
        public long InquiryDelete(InquiryListDelete inquirylistdelete, string connectionString);
        public long InquiryDetailsDelete(InquiryDetails inquirydetailsdelete, string connectionString);
        public List<InquiryEntryList> GetEntryInquiryList(InquiryListGet inquirygetlistget, string connectionString);
        public List<Inquiry> InquiryDetailsGet(InquiryListDetails inquirygetlistget, string connectionString);
        public DataSet InquiryPendingGet(InquiryListDetails inquirylistget, string connectionString);
    }
}

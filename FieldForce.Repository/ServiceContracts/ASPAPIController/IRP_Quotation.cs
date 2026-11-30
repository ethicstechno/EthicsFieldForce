using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ASPAPIController
{
    public interface IRP_Quotation
    {
        public List<QuotationSearchList> GetQuotationList(QuotationListGet quotationlistget, string connectionString);
        public DataSet GetQuotationDetails(QuotationListDetails quotationlistget, string connectionString);
        public long QuotationInsertUpdate(Quotation quotation, string connectionString);
        public long QuotationDetailsInsertUpdate(QuotationDetails quotationdetails, string connectionString, SqlDbConnection context);
        public long QuotationDelete(QuotationListDelete quotationlistdelete, string connectionString);
        public long QuotationDetailsDelete(QuotationDetails quotationdetailsdelete, string connectionString);
        public List<QuotationEntryListGet> QuotationEntryListGet(QuotationListGet quotationlistget, string connectionString);
        public DataSet QuotationDetailsGet(QuotationListDetails quotationlistget, string connectionString);
        public List<Order> QuotationPendingDetailsGet(QuotationPendingList ordergetlistget, string connectionString);
        public List<OrderDetails> QuotationPendingDetailsGetByIdWise(QuotationPendingList ordergetlistget, string connectionString);
    }
}

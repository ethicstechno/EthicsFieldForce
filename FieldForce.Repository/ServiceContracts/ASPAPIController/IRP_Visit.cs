using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ASPAPIController
{
    public interface IRP_Visit
    {
        public long VisitInsertUpdate(VisitMasterInsertUpdate visit, string connectionString);
        public long VisitDetailsInsertUpdate(VisitDetails visitDetail, string connectionString, SqlDbConnection context);
        public List<Visit> GetVisit(VisitGetList visit, string connectionString);
        public long VisitAdd(Visit visit, string connectionString);
        public List<CategoryMaster> GetCategoryMasterList(CategoryMasterGet categoryMaster, string connectionString);
        public List<VisitFromPlace> GetVisitFromPlace(FixedPayload visitFromPlace, string connectionString);
        public List<VisitAccountMaster> GetVisitAccountMaster(VisitAccountMasterGet visitAccountMaster, string connectionString);
        public long VisitDetailsDelete(VisitDetailsDelete visitDetails, string connectionString);
        public List<ListInquiry> ListofInquiryGet(ListInquiryFilter ListInquiryFilter, string connectionString);
        public long VisitDelete(VisitDelete visitDetails, string connectionString);
        public List<VisitReportListALL> GetVisitReport_ListAll(VisitGetList visit, string connectionString);
        public List<VisitListDetails> GetVisitReportDetails(VisittListDetailsGet visit, string connectionString);
        public List<ListInquiry> GetVisitReportInquiryDetails(VisittListDetailsGet visit, string connectionString);
    }
}

using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using System;
using System.Collections;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.ASPAPIController
{
    public class RP_Visit : IRP_Visit
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Visit()
        {
            context = new SqlDbConnection();
        }

        public RP_Visit(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method
               
        public long VisitInsertUpdate(VisitMasterInsertUpdate visit, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisit_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVisitId", visit.VisitId);
                parameter.AddParam("@pCategoryMasterId", visit.CategoryMasterId);
                parameter.AddParam("@pAccountMasterId", visit.AccountMasterId);
                parameter.AddParam("@pCityId", visit.CityId);
                parameter.AddParam("@pContactPersonName", visit.ContactPersonName);
                parameter.AddParam("@pVisitDetails", visit.VisitDetails);
                parameter.AddParam("@pNextVisitDateTime", visit.NextVisitDateTime.ToDateYYYYMMDDHHmm());
                parameter.AddParam("@pNextVisitSubject", visit.NextVisitSubject);
                parameter.AddParam("@pRemarks", visit.Remakrs);                
                parameter.AddParam("@pLatitude", visit.Latitude);
                parameter.AddParam("@pLongitude", visit.Longitude);
                parameter.AddParam("@pLocation", visit.Location);
                parameter.AddParam("@pTripId", visit.TripId);
                parameter.AddParam("@pPreviousVisitId", visit.PreviousVisitId);
                parameter.AddParam("@pMapKM", visit.MapKM);
                parameter.AddParam("@pUserId", visit.UserId);
                parameter.AddParam("@pCompanyMasterId", visit.CompanyMasterId);
                parameter.AddParam("@pBranchMasterId", visit.BranchMasterId);
                parameter.AddParam("@pDivisionMasterId", visit.DivisionMasterId);
                parameter.AddParam("@pDDMVisitTypeId", visit.DDMVisitTypeId);
                parameter.AddParam("@pModeOfCommunication", visit.ModeOfCommunication);
                parameter.AddParam("@pStartTime", visit.StartTime.ToDateYYYYMMDDHHmm());
                parameter.AddParam("@pEndTime", visit.EndTime.ToDateYYYYMMDDHHmm());
                parameter.AddParam("@pVisitStatus", visit.VisitStatus);
                parameter.AddParam("@pDDMStageId", visit.DDMStageId);
                parameter.AddParam("@pSelfieFilePath", visit.SelfieFilePath);
                parameter.AddParam("@pFilePath", visit.FilePath);
                parameter.AddParam("@pFilePath2", visit.FilePath2);
                parameter.AddParam("@pFilePath3", visit.FilePath3);
                parameter.AddParam("@pFilePath4", visit.FilePath4);
                parameter.AddParam("@pParameterString", visit.ParameterString);
                parameter.AddParam("@pArchitectName", visit.ArchitectName);
                parameter.AddParam("@pSourceFormId", visit.SourceFormId > 0 ? visit.SourceFormId : 205, DbType.Int64);
                parameter.AddParam("@pDayLogId", visit.DayLogId, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    visit.VisitId = Convert.ToInt64(arrayList[0]);
                }
                return visit.VisitId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long VisitDetailsInsertUpdate(VisitDetails visitDetail, string connectionString, SqlDbConnection context)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisitDetails_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;               
                parameter.AddParam("@pVisitDetailsId" , visitDetail.VisitDetailsId);
                parameter.AddParam("@pVisitId", visitDetail.VisitId);
                parameter.AddParam("@pTableName", visitDetail.TableName);
                parameter.AddParam("@pReferenceId", visitDetail.ReferenceId);
                parameter.AddParam("@pRemarks", visitDetail.Remarks);
                parameter.AddParam("@pEditVersion", visitDetail.EditVersion);
                parameter.AddParam("@pEditUserMasterId", visitDetail.EditUserMasterId);
                parameter.AddParam("@pUserId", visitDetail.ParameterString);
                parameter.AddParam("@pParameterString", visitDetail.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    visitDetail.VisitDetailsId = Convert.ToInt64(arrayList[0]);
                }
                return visitDetail.VisitDetailsId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<Visit> GetVisit(VisitGetList visit, string connectionString)
        {
            DataTable dtVisitMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisit_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVisitId", visit.VisitId);
                parameter.AddParam("@pUserId", visit.UserId,DbType.Int64);
                parameter.AddParam("@pVisitTypeId", visit.VisitTypeId);
                parameter.AddParam("@pStartDate", visit.StartDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", visit.EndDate.ToDateYYYYMMDD());
                parameter.AddParam("@pParameterString", visit.ParameterString);
                parameter.AddParam("@pSourceFormId", visit.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtVisitMasterDetails, parameter);
                return dtVisitMasterDetails.ConvertToList<Visit>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<Visit>();
        }

        public List<VisitListDetails> GetVisitReportDetails(VisittListDetailsGet visit, string connectionString)
        {
            DataTable dtVisitMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisitReportDetails";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVisitId", visit.VisitId);
                parameter.AddParam("@pUserId", visit.UserId, DbType.Int64);               
                parameter.AddParam("@pParameterString", visit.ParameterString);
                parameter.AddParam("@pSourceFormId", visit.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtVisitMasterDetails, parameter);
                return dtVisitMasterDetails.ConvertToList<VisitListDetails>();                
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<VisitListDetails>();
        }
        public List<ListInquiry> GetVisitReportInquiryDetails(VisittListDetailsGet visit, string connectionString)
        {
            DataTable dtVisitMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisitReportInquiryDetails";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVisitId", visit.VisitId);
                parameter.AddParam("@pUserId", visit.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", visit.ParameterString);
                parameter.AddParam("@pSourceFormId", visit.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtVisitMasterDetails, parameter);
                return dtVisitMasterDetails.ConvertToList<ListInquiry>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<ListInquiry>();
        }
        public List<VisitReportListALL> GetVisitReport_ListAll(VisitGetList visit, string connectionString)
        {
            DataTable dtVisitMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisitReport_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVisitId", visit.VisitId);
                parameter.AddParam("@pUserId", visit.UserId, DbType.Int64);
                parameter.AddParam("@pVisitTypeId", visit.VisitTypeId);
                parameter.AddParam("@pStartDate", visit.StartDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", visit.EndDate.ToDateYYYYMMDD());
                parameter.AddParam("@pParameterString", visit.ParameterString);
                parameter.AddParam("@pSourceFormId", visit.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtVisitMasterDetails, parameter);
                return dtVisitMasterDetails.ConvertToList<VisitReportListALL>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<VisitReportListALL>();
        }

        public long VisitAdd(Visit visit, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisit_Add";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVisitId", visit.VisitId);
                parameter.AddParam("@pCategoryMasterId", visit.CategoryMasterId);
                parameter.AddParam("@pAccountMasterId", visit.AccountMasterId);
                parameter.AddParam("@pCityId", visit.CityId);
                parameter.AddParam("@pContactPersonName", visit.ContactPersonName);
                parameter.AddParam("@pVisitDetails", visit.VisitDetails);
                parameter.AddParam("@pNextVisitDateTime", visit.NextVisitDateTime.ToDateYYYYMMDDHHmm());
                parameter.AddParam("@pNextVisitSubject", visit.NextVisitSubject);
                parameter.AddParam("@pRemarks", visit.Remakrs);
                parameter.AddParam("@pFilePath", visit.FilePath);
                parameter.AddParam("@pLatitude", visit.Latitude);
                parameter.AddParam("@pLongitude", visit.Longitude);
                parameter.AddParam("@pLocation", visit.Location);
                parameter.AddParam("@pTripId", visit.TripId);
                parameter.AddParam("@pPreviousVisitId", visit.PreviousVisitId);
                parameter.AddParam("@pMapKM", visit.MapKM);
                parameter.AddParam("@pUserId", visit.UserId);
                parameter.AddParam("@pCompanyMasterId", visit.CompanyMasterId);
                parameter.AddParam("@pBranchMasterId", visit.BranchMasterId);
                parameter.AddParam("@pDivisionMasterId", visit.DivisionMasterId);
                parameter.AddParam("@pDDMVisitTypeId", visit.DDMVisitTypeId);
                parameter.AddParam("@pModeOfCommunication", visit.ModeOfCommunication);
                parameter.AddParam("@pStartTime", visit.StartTime.ToDateYYYYMMDDHHmm());
                parameter.AddParam("@pEndTime", visit.EndTime.ToDateYYYYMMDDHHmm());
                parameter.AddParam("@pVisitStatus", visit.VisitStatus);
                parameter.AddParam("@pDDMStageId", visit.DDMStageId);
                parameter.AddParam("@pSelfieFilePath", visit.SelfieFilePath);
                parameter.AddParam("@pFilePath2", visit.FilePath2);
                parameter.AddParam("@pFilePath3", visit.FilePath3);
                parameter.AddParam("@pFilePath4", visit.FilePath4);
                parameter.AddParam("@pParameterString", visit.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    visit.VisitId = Convert.ToInt64(arrayList[0]);
                }
                return visit.VisitId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<CategoryMaster> GetCategoryMasterList(CategoryMasterGet categoryMaster, string connectionString)
        {
            DataTable dtVisitMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisitCategory_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCategoryMasterId", categoryMaster.CategoryMasterId);
                parameter.AddParam("@pUserId", categoryMaster.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", categoryMaster.ParameterString);
                context.FillDataTable(connectionString, dtVisitMasterDetails, parameter);
                return dtVisitMasterDetails.ConvertToList<CategoryMaster>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<CategoryMaster>();
        }
        public List<VisitFromPlace> GetVisitFromPlace(FixedPayload visitFromPlace, string connectionString)
        {
            DataTable dtVisitMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisitFromPlace_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", visitFromPlace.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", visitFromPlace.ParameterString);
                context.FillDataTable(connectionString, dtVisitMasterDetails, parameter);
                return dtVisitMasterDetails.ConvertToList<VisitFromPlace>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<VisitFromPlace>();
        }
        public List<VisitAccountMaster> GetVisitAccountMaster(VisitAccountMasterGet visitAccountMaster, string connectionString)
        {
            DataTable dtVisitMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisitAccountMasterGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", visitAccountMaster.AccountMasterId);
                parameter.AddParam("@pUserId", visitAccountMaster.UserId, DbType.Int64);
                parameter.AddParam("@pLatitude", visitAccountMaster.Latitude);
                parameter.AddParam("@pLongitude", visitAccountMaster.Longitude);
                parameter.AddParam("@pParameterString", visitAccountMaster.ParameterString);
                context.FillDataTable(connectionString, dtVisitMasterDetails, parameter);
                return dtVisitMasterDetails.ConvertToList<VisitAccountMaster>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<VisitAccountMaster>();
        }
        public long VisitDetailsDelete(VisitDetailsDelete visitDetails, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisitDetails_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVisitDetailsId", visitDetails.VisitDetailsId);
                parameter.AddParam("@pVisitId", visitDetails.VisitId);
                parameter.AddParam("@pUserId", visitDetails.UserId,DbType.Int64);
                parameter.AddParam("@pParameterString", visitDetails.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    visitDetails.VisitDetailsId = Convert.ToInt64(arrayList[0]);
                }
                return visitDetails.VisitDetailsId;
            }
            catch (Exception)
            {
                throw;
            }
        }

        public long VisitDelete(VisitDelete visitDetails, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVisit_Delete";
                parameter.CommandType = CommandType.StoredProcedure;                
                parameter.AddParam("@pVisitId", visitDetails.VisitId);
                parameter.AddParam("@pUserId", visitDetails.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", visitDetails.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    visitDetails.VisitId = Convert.ToInt64(arrayList[0]);
                }
                return visitDetails.VisitId;
            }
            catch (Exception)
            {
                throw;
            }
        }

        public List<ListInquiry> ListofInquiryGet(ListInquiryFilter ListInquiryFilter, string connectionString)
        {
            DataTable dtVisitMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spListofInquiry_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCategoryMasterId", ListInquiryFilter.CategoryMasterId);
                parameter.AddParam("@pCompanyMasterId", ListInquiryFilter.CompanyMasterId);
                parameter.AddParam("@pBranchMasterId", ListInquiryFilter.BranchMasterId);
                parameter.AddParam("@pDivisionMasterId", ListInquiryFilter.DivisionMasterId);
                parameter.AddParam("@pAccountMasterId", ListInquiryFilter.AccountMasterId);
                parameter.AddParam("@pUserId", ListInquiryFilter.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", ListInquiryFilter.ParameterString);
                context.FillDataTable(connectionString, dtVisitMasterDetails, parameter);
                return dtVisitMasterDetails.ConvertToList<ListInquiry>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<ListInquiry>();
        }

        #endregion
    }
}

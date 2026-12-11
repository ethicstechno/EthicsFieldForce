using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.ASPAPIController
{
    public class RP_Inquiry : IRP_Inquiry
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Inquiry()
        {
            context = new SqlDbConnection();
        }

        public RP_Inquiry(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method
        public List<Inquiry> GetInquiryList(InquiryListGet inquirygetlistget, string connectionString)
        {
            DataTable dtInquiryDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spInquiryList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pInquiryId", inquirygetlistget.InquiryId);
                parameter.AddParam("@pUserId", inquirygetlistget.UserId);
                parameter.AddParam("@pParameterString", inquirygetlistget.ParameterString);
                parameter.AddParam("@pAccountMasterId", inquirygetlistget.AccountMasterId);
                if (inquirygetlistget.FromDate != null && inquirygetlistget.FromDate != "")
                {                
                    parameter.AddParam("@pStartDate", inquirygetlistget.FromDate.ToDateYYYYMMDD());
                }
                if (inquirygetlistget.ToDate != null && inquirygetlistget.ToDate != "")
                {
                    parameter.AddParam("@pEndDate", inquirygetlistget.ToDate.ToDateYYYYMMDD());
                }
                parameter.AddParam("@pSourceFormId", inquirygetlistget.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtInquiryDetails, parameter);
                return dtInquiryDetails.ConvertToList<Inquiry>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Inquiry>();
        }
        public List<Inquiry> GetInquiryDetails(InquiryListDetails inquirygetlistget, string connectionString)
        {
            DataTable dtInquiryDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spInquiry_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pInquiryId", inquirygetlistget.InquiryId);
                parameter.AddParam("@pUserId", inquirygetlistget.UserId);
                parameter.AddParam("@pParameterString", inquirygetlistget.ParameterString);
                context.FillDataTable(connectionString, dtInquiryDetails, parameter);
                return dtInquiryDetails.ConvertToList<Inquiry>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Inquiry>();
        }

        public List<InquiryDetails> GetInquiryProductDetails(InquiryListDetails inquirygetlistget, string connectionString)
        {
            DataTable dtInquiryDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spInquiryProductList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pInquiryId", inquirygetlistget.InquiryId);
                parameter.AddParam("@pUserId", inquirygetlistget.UserId);
                parameter.AddParam("@pParameterString", inquirygetlistget.ParameterString);
                context.FillDataTable(connectionString, dtInquiryDetails, parameter);
                return dtInquiryDetails.ConvertToList<InquiryDetails>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<InquiryDetails>();
        }

        public long InquiryInsertUpdate(Inquiry Inquiry, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spInquiry_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pInquiryId", Inquiry.InquiryId);
                parameter.AddParam("@pInquiryDate", Inquiry.InquiryDate.ToDateYYYYMMDD());
                parameter.AddParam("@pInquiryMode", Inquiry.InquiryMode);
                parameter.AddParam("@pCategoryMasterId", Inquiry.CategoryMasterId, DbType.Int64);
                parameter.AddParam("@pAccountMasterId", Inquiry.AccountMasterId, DbType.Int64);
                parameter.AddParam("@pContactPersonName", Inquiry.ContactPersonName);
                parameter.AddParam("@pDistributorAccountMasterId", Inquiry.DistributorAccountMasterId);
                parameter.AddParam("@pRemarks", Inquiry.Remarks);
                parameter.AddParam("@pFilePath", Inquiry.FilePath);
                parameter.AddParam("@pStatusId", Inquiry.InquiryStatusId, DbType.Int64);
                parameter.AddParam("@pCompanyMasterId", Inquiry.CompanyMasterId, DbType.Int64);
                parameter.AddParam("@pBranchMasterId", Inquiry.BranchMasterId, DbType.Int64);
                parameter.AddParam("@pDivisionMasterId", Inquiry.DivisionMasterId, DbType.Int64);
                parameter.AddParam("@pModeOfCommunication", Inquiry.ModeOfCommunication);
                parameter.AddParam("@pFilePath2", Inquiry.FilePath2);
                parameter.AddParam("@pFilePath3", Inquiry.FilePath3);
                parameter.AddParam("@pFilePath4", Inquiry.FilePath4);
                parameter.AddParam("@pUserId", Inquiry.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", Inquiry.ParameterString);
                parameter.AddParam("@pArchitectName", Inquiry.ArchitectName);
                parameter.AddParam("@pSourceFormId", Inquiry.SourceFormId > 0 ? Inquiry.SourceFormId : 212, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    Inquiry.InquiryId = Convert.ToInt64(arrayList[0]);
                }
                return Inquiry.InquiryId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long InquiryDetailsInsertUpdate(InquiryDetails inquiryDetails, string connectionString, SqlDbConnection context)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spInquiryDetails_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pInquiryDetailsId", inquiryDetails.InquiryDetailsId);
                parameter.AddParam("@pInquiryId", inquiryDetails.InquiryId);
                parameter.AddParam("@pProductId", inquiryDetails.ProductId);
                parameter.AddParam("@pQuantity", inquiryDetails.Quantity);
                parameter.AddParam("@pRate", inquiryDetails.Rate);
                parameter.AddParam("@pAmount", inquiryDetails.Amount);
                parameter.AddParam("@pVisitStatus", inquiryDetails.VisitStatus);
                parameter.AddParam("@pAltUnit", inquiryDetails.AltUnit);
                parameter.AddParam("@pConversionFactor", inquiryDetails.ConversionFactor, DbType.Decimal);
                parameter.AddParam("@pAltUnitQuantity", inquiryDetails.AltUnitQuantity, DbType.Decimal);
                parameter.AddParam("@pQuantityRoundOffType", inquiryDetails.QuantityRoundOffType, DbType.Int16);
                parameter.AddParam("@pPerUnitWeight", inquiryDetails.PerUnitWeight, DbType.Decimal);
                parameter.AddParam("@pParameterString", inquiryDetails.ParameterString);
                parameter.AddParam("@pUserId", inquiryDetails.UserId, DbType.Int64);
                parameter.AddParam("@pVisitId", inquiryDetails.VisitId, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    inquiryDetails.InquiryDetailsId = Convert.ToInt64(arrayList[0]);
                }
                return inquiryDetails.InquiryDetailsId;
            }
            catch (Exception e)
            {
				ExceptionLog.WriteErrorLog(e);
				throw;
            }

            return 0;
        }
        public long InquiryDelete(InquiryListDelete inquirylistdelete, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spInquiry_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pInquiryId", inquirylistdelete.InquiryId);
                parameter.AddParam("@pUserId", inquirylistdelete.UserId, DbType.Int64);
                parameter.AddParam("@pRemarks", inquirylistdelete.Remarks);
                parameter.AddParam("@pParameterString", inquirylistdelete.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    inquirylistdelete.InquiryId = Convert.ToInt64(arrayList[0]);
                }
                return inquirylistdelete.InquiryId;
            }
            catch (Exception)
            {
                throw;
            }
        }

        public long InquiryDetailsDelete(InquiryDetails inquirydetailsdelete, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spInquiryDetails_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pInquiryDetailsId", inquirydetailsdelete.InquiryDetailsId);
                parameter.AddParam("@pUserId", inquirydetailsdelete.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", inquirydetailsdelete.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    inquirydetailsdelete.InquiryDetailsId = Convert.ToInt64(arrayList[0]);
                }
                return inquirydetailsdelete.InquiryDetailsId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<InquiryEntryList> GetEntryInquiryList(InquiryListGet inquirygetlistget, string connectionString)
        {
            DataTable dtInquiryDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spInquiryEntryList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pInquiryId", inquirygetlistget.InquiryId);
                parameter.AddParam("@pUserId", inquirygetlistget.UserId);
                parameter.AddParam("@pParameterString", inquirygetlistget.ParameterString);
                parameter.AddParam("@pAccountMasterId", inquirygetlistget.AccountMasterId);
                parameter.AddParam("@pStartDate", inquirygetlistget.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", inquirygetlistget.ToDate.ToDateYYYYMMDD());
                context.FillDataTable(connectionString, dtInquiryDetails, parameter);
                return dtInquiryDetails.ConvertToList<InquiryEntryList>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<InquiryEntryList>();
        }
        public List<Inquiry> InquiryDetailsGet(InquiryListDetails inquirygetlistget, string connectionString)
        {
            DataTable dtInquiryDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spInquiryEntryDetails_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pInquiryId", inquirygetlistget.InquiryId);
                parameter.AddParam("@pUserId", inquirygetlistget.UserId);
                parameter.AddParam("@pParameterString", inquirygetlistget.ParameterString);
                context.FillDataTable(connectionString, dtInquiryDetails, parameter);
                return dtInquiryDetails.ConvertToList<Inquiry>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Inquiry>();
        }

        public DataSet InquiryPendingGet(InquiryListDetails inquirylistget, string connectionString)
        {
            DataSet dsInquiryDetails = new DataSet();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spInquiryPendingDetailsGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pInquiryId", inquirylistget.InquiryId);
                parameter.AddParam("@pUserId", inquirylistget.UserId);
                parameter.AddParam("@pParameterString", inquirylistget.ParameterString);
                context.FillDataSet(connectionString, dsInquiryDetails, parameter);
                return dsInquiryDetails;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return dsInquiryDetails;
        }
        #endregion
    }
}


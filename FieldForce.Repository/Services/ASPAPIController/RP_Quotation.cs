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
    public class RP_Quotation : IRP_Quotation
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Quotation()
        {
            context = new SqlDbConnection();
        }

        public RP_Quotation(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method
        public List<QuotationSearchList> GetQuotationList(QuotationListGet quotationlistget, string connectionString)
        {
            DataTable dtQuotationDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spQuotationList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pQuotationId", quotationlistget.QuotationId);
                parameter.AddParam("@pUserId", quotationlistget.UserId);
                parameter.AddParam("@pParameterString", quotationlistget.ParameterString);
                parameter.AddParam("@pAccountMasterId", quotationlistget.AccountMasterId);
                parameter.AddParam("@pStartDate", quotationlistget.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", quotationlistget.ToDate.ToDateYYYYMMDD());
                parameter.AddParam("@pIsFromApproval", (quotationlistget.IsFromApproval == null? 0: quotationlistget.IsFromApproval));
                parameter.AddParam("@pSourceFormId", quotationlistget.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtQuotationDetails, parameter);
                return dtQuotationDetails.ConvertToList<QuotationSearchList>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<QuotationSearchList>();
        }
        public DataSet GetQuotationDetails(QuotationListDetails quotationlistget, string connectionString)
        {
            DataSet dsQuotationDetails = new DataSet();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spQuotation_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pQuotationId", quotationlistget.QuotationId);
                parameter.AddParam("@pUserId", quotationlistget.UserId);
                parameter.AddParam("@pParameterString", quotationlistget.ParameterString);
                context.FillDataSet(connectionString, dsQuotationDetails, parameter);
                return dsQuotationDetails;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return dsQuotationDetails;
        }
        public long QuotationInsertUpdate(Quotation quotation, string connectionString)
        {
            try
            {  
                Parameter parameter = new Parameter();
                parameter.CommandText = "spQuotation_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pQuotationId", quotation.QuotationId);
                parameter.AddParam("@pQuotationDate", quotation.QuotationDate.ToDateYYYYMMDD());
                parameter.AddParam("@pQuotationMode", quotation.QuotationMode);
                parameter.AddParam("@pCategoryMasterId", quotation.CategoryMasterId, DbType.Int64);
                parameter.AddParam("@pAccountMasterId", quotation.AccountMasterId, DbType.Int64);
                parameter.AddParam("@pContactPersonName", quotation.ContactPersonName);
                parameter.AddParam("@pDistributorAccountMasterId", quotation.DistributorAccountMasterId);
                parameter.AddParam("@pRemarks", quotation.Remarks);
                parameter.AddParam("@pFilePath", quotation.FilePath);
                parameter.AddParam("@pStatusId", quotation.QuotationStatusId, DbType.Int64);
                parameter.AddParam("@pCompanyMasterId", quotation.CompanyMasterId, DbType.Int64);
                parameter.AddParam("@pBranchMasterId", quotation.BranchMasterId, DbType.Int64);
                parameter.AddParam("@pDivisionMasterId", quotation.DivisionMasterId, DbType.Int64);
                parameter.AddParam("@pModeOfCommunication", quotation.ModeOfCommunication);
                parameter.AddParam("@pFilePath2", quotation.FilePath2);
                parameter.AddParam("@pFilePath3", quotation.FilePath3);
                parameter.AddParam("@pFilePath4", quotation.FilePath4);
                parameter.AddParam("@pDDMCurrencySetupId", quotation.DDMCurrencySetupId, DbType.Int64);
                parameter.AddParam("@pDDMTransactionTypeId", quotation.DDMTransactionTypeId, DbType.Int64);
                parameter.AddParam("@pConsigneeAccountMasterId", quotation.ConsigneeAccountMasterId, DbType.Int64);
                parameter.AddParam("@pShippingAddressId", quotation.ShippingAddressId, DbType.Int64);
                parameter.AddParam("@pShippingAddress", quotation.ShippingAddress);
                parameter.AddParam("@pDDMFreightTermsId", quotation.DDMFreightTermsId, DbType.Int64);
                parameter.AddParam("@pExpectedDispatchDate", quotation.ExpectedDispatchDate.ToDateYYYYMMDD());
                parameter.AddParam("@pCreditDays", quotation.CreditDays, DbType.Int32);
                parameter.AddParam("@pTermsAndCondition", quotation.TermsAndCondition);       
                parameter.AddParam("@pUserId", quotation.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", quotation.ParameterString);
                parameter.AddParam("@pSourceFormId", quotation.SourceFormId > 0 ? quotation.SourceFormId : 213, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    quotation.QuotationId = Convert.ToInt64(arrayList[0]);
                }
                return quotation.QuotationId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long QuotationDetailsInsertUpdate(QuotationDetails quotationdetails, string connectionString, SqlDbConnection context)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {                
                Parameter parameter = new Parameter();
                parameter.CommandText = "spQuotationDetails_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pQuotationDetailsId", quotationdetails.QuotationDetailsId);
                parameter.AddParam("@pQuotationId", quotationdetails.QuotationId);
                parameter.AddParam("@pProductId", quotationdetails.ProductId);
                parameter.AddParam("@pQuantity", quotationdetails.Quantity);
                parameter.AddParam("@pPendingQuantity", quotationdetails.PendingQuantity);
                parameter.AddParam("@pRate", quotationdetails.Rate);
                parameter.AddParam("@pAmount", quotationdetails.Amount);
                parameter.AddParam("@pUnit", quotationdetails.Unit);
                parameter.AddParam("@pMRP", quotationdetails.MRP, DbType.Decimal);
                parameter.AddParam("@pDiscount", quotationdetails.Discount, DbType.Decimal);
                parameter.AddParam("@pAdditionalDiscount", quotationdetails.AdditionalDiscount, DbType.Decimal);
                parameter.AddParam("@pPriceListDetailsId", quotationdetails.PriceListDetailsId, DbType.Int64);
                parameter.AddParam("@pSchemeDetailsId", quotationdetails.SchemeDetailsId, DbType.Int64);
                parameter.AddParam("@pRemarks", quotationdetails.Remarks);
                parameter.AddParam("@pDiscountAmount", quotationdetails.DiscountAmount, DbType.Decimal);
                parameter.AddParam("@pAltUnit", quotationdetails.AltUnit);
                parameter.AddParam("@pConversionFactor", quotationdetails.ConversionFactor, DbType.Decimal);
                parameter.AddParam("@pAltUnitQuantity", quotationdetails.AltUnitQuantity, DbType.Decimal);
                parameter.AddParam("@pQuantityRoundOffType", quotationdetails.QuantityRoundOffType, DbType.Int16);
                parameter.AddParam("@pPerUnitWeight", quotationdetails.PerUnitWeight, DbType.Decimal);
                parameter.AddParam("@pParameterString", quotationdetails.ParameterString);
                parameter.AddParam("@pUserId", quotationdetails.UserId, DbType.Int64);
                parameter.AddParam("@pVisitStatus", quotationdetails.VisitStatus);
                parameter.AddParam("@pReferenceTableName", quotationdetails.ReferenceTableName);
                parameter.AddParam("@pReferenceDetailsId", quotationdetails.ReferenceDetailsId);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    quotationdetails.QuotationDetailsId = Convert.ToInt64(arrayList[0]);
                }
                return quotationdetails.QuotationDetailsId;
            }
            catch (Exception e)
            {
				ExceptionLog.WriteErrorLog(e);
				throw;
			}

            return 0;
        }
        public long QuotationDelete(QuotationListDelete quotationlistdelete, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spQuotation_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pQuotationId", quotationlistdelete.QuotationId);
                parameter.AddParam("@pUserId", quotationlistdelete.UserId, DbType.Int64);
                parameter.AddParam("@pRemarks", quotationlistdelete.Remarks);
                parameter.AddParam("@pParameterString", quotationlistdelete.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    quotationlistdelete.QuotationId = Convert.ToInt64(arrayList[0]);
                }
                return quotationlistdelete.QuotationId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long QuotationDetailsDelete(QuotationDetails quotationdetailsdelete, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spQuotationDetails_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pQuotationDetailsId", quotationdetailsdelete.QuotationDetailsId);
                parameter.AddParam("@pUserId", quotationdetailsdelete.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", quotationdetailsdelete.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    quotationdetailsdelete.QuotationDetailsId = Convert.ToInt64(arrayList[0]);
                }
                return quotationdetailsdelete.QuotationDetailsId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<QuotationEntryListGet> QuotationEntryListGet(QuotationListGet quotationlistget, string connectionString)
        {
            DataTable dtQuotationDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spQuotationEntryDetails_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pQuotationId", quotationlistget.QuotationId);
                parameter.AddParam("@pUserId", quotationlistget.UserId);
                parameter.AddParam("@pParameterString", quotationlistget.ParameterString);
                parameter.AddParam("@pAccountMasterId", quotationlistget.AccountMasterId);
                parameter.AddParam("@pStartDate", quotationlistget.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", quotationlistget.ToDate.ToDateYYYYMMDD());
                context.FillDataTable(connectionString, dtQuotationDetails, parameter);
                return dtQuotationDetails.ConvertToList<QuotationEntryListGet>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<QuotationEntryListGet>();
        }
        public DataSet QuotationDetailsGet(QuotationListDetails quotationlistget, string connectionString)
        {
            DataSet dsQuotationDetails = new DataSet();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spQuotationDetails_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pQuotationId", quotationlistget.QuotationId);
                context.FillDataSet(connectionString, dsQuotationDetails, parameter);
                return dsQuotationDetails;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return dsQuotationDetails;
        }

        public List<Order> QuotationPendingDetailsGet(QuotationPendingList ordergetlistget, string connectionString)
        {
            DataTable dtOrderDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spQuotationPendingGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pQuotationId", ordergetlistget.QuotationId); 
                parameter.AddParam("@pUserId", ordergetlistget.UserId);
                parameter.AddParam("@pParameterString", ordergetlistget.ParameterString);
                context.FillDataTable(connectionString, dtOrderDetails, parameter);
                return dtOrderDetails.ConvertToList<Order>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Order>();
        }

        public List<OrderDetails> QuotationPendingDetailsGetByIdWise(QuotationPendingList ordergetlistget, string connectionString)
        {
            DataTable dtOrderDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spQuotationPendinDetailsGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pQuotationId", ordergetlistget.QuotationId);
                parameter.AddParam("@pUserId", ordergetlistget.UserId);
                parameter.AddParam("@pParameterString", ordergetlistget.ParameterString);
                context.FillDataTable(connectionString, dtOrderDetails, parameter);
                return dtOrderDetails.ConvertToList<OrderDetails>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<OrderDetails>();
        }
        #endregion

    }
}

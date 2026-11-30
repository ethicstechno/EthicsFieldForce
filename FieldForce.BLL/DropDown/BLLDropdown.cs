using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.DropDown;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.Dropdown;
using FieldForceWeb.Repository.Services.Dropdown;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.BLL.DropDown
{
    public class BLLDropdown
    {
        #region Private Variable

        IRP_Dropdown rp_Dropdown;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLDropdown()
        {
            rp_Dropdown = new RP_Dropdown();
        }
        public BLLDropdown(SqlDbConnection context)
        {
            rp_Dropdown = new RP_Dropdown(context);
        }

        #endregion

        #region Public Method

        public StatusCode DropdownMasterDetailsGet(string dropdownName, string parameterString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.DropdownMasterDetailsGet(dropdownName, parameterString, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetProductSearchListGet(FixedPayload productSearchList)
        {
            StatusCode statusCode = new StatusCode();
            List<ProductSearchList> productList = new List<ProductSearchList>();
            try
            {
                DataSet dsProductlist = rp_Dropdown.GetProductSearchListGet(productSearchList, connectionString);
                if (dsProductlist != null && dsProductlist.Tables.Count > 0)
                {
                   
                    //ProductSearchListGet prdSearchLst = new ProductSearchListGet();


                    ProductSearchList productRecord = new ProductSearchList();
                    productRecord.List1.headerName = "";
                    productRecord.List2.headerName = "";
                    productRecord.List3.headerName = "";
                    productRecord.List4.headerName = "";
                    productRecord.List5.headerName = "";
                    productRecord.List6.headerName = "";
                    productRecord.List7.headerName = "";
                    productRecord.List8.headerName = "";
                    productRecord.List9.headerName = "";
                    productRecord.List10.headerName = "";
                    
                    int setCount = 0;
                    for (int row = 0; row < dsProductlist.Tables.Count; row++)
                    {
                        if (dsProductlist.Tables.Count > row)
                        {
                            if (setCount == 0)
                            {
                                productRecord.List1.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName"))
                                {
                                    productRecord.List1.headerName = dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString();
                                }
                                setCount = setCount + 1;
                            }
                            else if (setCount == 1)
                            {
                                productRecord.List2.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                if (productRecord.List2.items.Count > 0 && (productRecord.List2.items[0].DropdownKeyId.Trim() == "" || productRecord.List2.items[0].DropdownKeyId.Trim() == "0") && productRecord.List2.items[0].DropdownValue == "")
                                {
                                    productRecord.List2 = new ProductSearchListGet();
                                }
                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName"))
                                    {
                                        productRecord.List2.headerName = dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString();
                                    }
                                    setCount = setCount + 1;
                                }
                            }
                            else if (setCount == 2)
                            {
                                productRecord.List3.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                if (productRecord.List3.items.Count > 0 && (productRecord.List3.items[0].DropdownKeyId.Trim() == "" || productRecord.List3.items[0].DropdownKeyId.Trim() == "0") && productRecord.List3.items[0].DropdownValue == "")
                                {
                                    productRecord.List3 = new ProductSearchListGet();
                                }
                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName"))
                                    {
                                        productRecord.List3.headerName = dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString();
                                    }
                                    setCount = setCount + 1;
                                }
                            }
                            else if (setCount == 3)
                            {
                                productRecord.List4.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                if (productRecord.List4.items.Count > 0 && (productRecord.List4.items[0].DropdownKeyId.Trim() == "" || productRecord.List4.items[0].DropdownKeyId.Trim() == "0") && productRecord.List4.items[0].DropdownValue == "")
                                {
                                    productRecord.List4 = new ProductSearchListGet();
                                }
                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName"))
                                    {
                                        productRecord.List4.headerName = dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString();
                                    }
                                    setCount = setCount + 1;
                                }
                            }
                            else if (setCount == 4)
                            {
                                productRecord.List5.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                if (productRecord.List5.items.Count > 0 && (productRecord.List5.items[0].DropdownKeyId.Trim() == "" || productRecord.List5.items[0].DropdownKeyId.Trim() == "0") && productRecord.List5.items[0].DropdownValue == "")
                                {
                                    productRecord.List5 = new ProductSearchListGet();
                                }
                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName"))
                                    {
                                        productRecord.List5.headerName = dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString();
                                    }
                                    setCount = setCount + 1;
                                }
                            }
                            else if (setCount == 5)
                            {
                                productRecord.List6.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                if (productRecord.List6.items.Count > 0 && (productRecord.List6.items[0].DropdownKeyId.Trim() == "" || productRecord.List6.items[0].DropdownKeyId.Trim() == "0") && productRecord.List6.items[0].DropdownValue == "")
                                {
                                    productRecord.List6 = new ProductSearchListGet();
                                }
                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName"))
                                    {
                                        productRecord.List6.headerName = dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString();
                                    }
                                    setCount = setCount + 1;
                                }
                            }
                            else if (setCount == 6)
                            {
                                productRecord.List7.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                if (productRecord.List7.items.Count > 0 && (productRecord.List7.items[0].DropdownKeyId.Trim() == "" || productRecord.List7.items[0].DropdownKeyId.Trim() == "0") && productRecord.List7.items[0].DropdownValue == "")
                                {
                                    productRecord.List7 = new ProductSearchListGet();
                                }
                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName"))
                                    {
                                        productRecord.List7.headerName = dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString();
                                    }
                                    setCount = setCount + 1;
                                }
                            }
                            else if (setCount == 7)
                            {
                                productRecord.List8.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                if (productRecord.List8.items.Count > 0 && (productRecord.List8.items[0].DropdownKeyId.Trim() == "" || productRecord.List8.items[0].DropdownKeyId.Trim() == "0") && productRecord.List8.items[0].DropdownValue == "")
                                {
                                    productRecord.List8 = new ProductSearchListGet();
                                }
                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName"))
                                    {
                                        productRecord.List8.headerName = dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString();
                                    }
                                    setCount = setCount + 1;
                                }
                            }
                            else if (setCount == 8)
                            {
                                productRecord.List9.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                if (productRecord.List9.items.Count > 0 && (productRecord.List9.items[0].DropdownKeyId.Trim() == "" || productRecord.List9.items[0].DropdownKeyId.Trim() == "0") && productRecord.List9.items[0].DropdownValue == "")
                                {
                                    productRecord.List9 = new ProductSearchListGet();
                                }
                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName"))
                                    {
                                        productRecord.List9.headerName = dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString();
                                    }
                                    setCount = setCount + 1;
                                }
                            }
                            else if (setCount == 9)
                            {
                                productRecord.List10.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                if (productRecord.List10.items.Count > 0 && (productRecord.List10.items[0].DropdownKeyId.Trim() == "" || productRecord.List10.items[0].DropdownKeyId.Trim() == "0") && productRecord.List10.items[0].DropdownValue == "")
                                {
                                    productRecord.List10 = new ProductSearchListGet();
                                }
                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName"))
                                    {
                                        productRecord.List10.headerName = dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString();
                                    }
                                    setCount = setCount + 1;
                                }
                            }                            
                        }
                    }
                    productList.Add(productRecord);

                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = productRecord;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    statusCode.Data = productList;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        #endregion
    }
}
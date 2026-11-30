using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Repository;
using System.Net;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.Product;
using FieldForceWeb.Repository.Services.Product;
using FieldForceWeb.Model.DropDown;
using System.Data;
using iTextSharp.text;
using Document = iTextSharp.text.Document;
using iTextSharp.text.pdf;

namespace FieldForceWeb.BLL.Product
{
    public class BLLProduct
    {
        #region Private Variable

        IRP_Product rp_Product;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLProduct()
        {
            rp_Product = new RP_Product();
        }
        public BLLProduct(SqlDbConnection context)
        {
            rp_Product = new RP_Product(context);
        }

        #endregion

        public StatusCode GetProductListPageNoWise(ProductListData product)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Product.GetProductListPageNoWise(product, connectionString);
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
                    statusCode.Data =  new List<FieldForceWeb.Model.ASPAPIController.ProductDetail>();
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

        public StatusCode GetProductDropdownListGet(FixedPayload productSearchList)
        {
            StatusCode statusCode = new StatusCode();
            List<ProductSearchList> productList = new List<ProductSearchList>();
            try
            {
                DataSet dsProductlist = rp_Product.GetComboSearchListGet(productSearchList, connectionString);
                if (dsProductlist != null && dsProductlist.Tables.Count > 0)
                {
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
                                if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName") && !(string.IsNullOrEmpty(dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString())))
                                {
                                    productRecord.List1.headerName = (dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString()).Trim();
                                }
                                setCount = setCount + 1;
                            }
                            else if (setCount == 1)
                            {
                                productRecord.List2.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                
                                if (productRecord.List2.items != null && productRecord.List2.items.Count > 0 &&(string.IsNullOrWhiteSpace(productRecord.List2.items[0].DropdownKeyId)|| productRecord.List2.items[0].DropdownKeyId.Trim() == "0") && string.IsNullOrWhiteSpace(productRecord.List2.items[0].DropdownValue))
                                {
                                    productRecord.List2 = new ProductSearchListGet();
                                }

                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName") && !(string.IsNullOrEmpty(dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString())))
                                    {
                                        productRecord.List2.headerName = (dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString()).Trim();
                                    }
                                    setCount = setCount + 1;
                                }
                            }
                            else if (setCount == 2)
                            {
                                productRecord.List3.items = dsProductlist.Tables[row].ConvertToList<ItemList>();
                                //if (productRecord.List3.items.Count > 0 && (productRecord.List3.items[0].DropdownKeyId.Trim() == "" || productRecord.List3.items[0].DropdownKeyId.Trim() == "0") && productRecord.List3.items[0].DropdownValue == "")
                                //{
                                //    productRecord.List3 = new ProductSearchListGet();
                                //}
                                if (productRecord.List3.items != null && productRecord.List3.items.Count > 0 && (string.IsNullOrWhiteSpace(productRecord.List3.items[0].DropdownKeyId) || productRecord.List3.items[0].DropdownKeyId.Trim() == "0") && string.IsNullOrWhiteSpace(productRecord.List3.items[0].DropdownValue))
                                {
                                    productRecord.List3 = new ProductSearchListGet();
                                }
                                else
                                {
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName") && !(string.IsNullOrEmpty(dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString())))
                                    {
                                        productRecord.List3.headerName = (dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString()).Trim();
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
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName") && !(string.IsNullOrEmpty(dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString())))
                                    {
                                        productRecord.List4.headerName = (dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString()).Trim();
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
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName") && !(string.IsNullOrEmpty(dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString())))
                                    {
                                        productRecord.List5.headerName = (dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString()).Trim();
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
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName") && !(string.IsNullOrEmpty(dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString())))
                                    {
                                        productRecord.List6.headerName = (dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString()).Trim();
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
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName") && !(string.IsNullOrEmpty(dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString())))
                                    {
                                        productRecord.List7.headerName = (dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString()).Trim();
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
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName") && !(string.IsNullOrEmpty(dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString())))
                                    {
                                        productRecord.List8.headerName = (dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString()).Trim();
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
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName") && !(string.IsNullOrEmpty(dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString())))
                                    {
                                        productRecord.List9.headerName = (dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString()).Trim();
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
                                    if (dsProductlist.Tables[row].Rows.Count > 0 && dsProductlist.Tables[row].Columns.Contains("HeaderName") && !(string.IsNullOrEmpty(dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString())))
                                    {
                                        productRecord.List10.headerName = (dsProductlist.Tables[row].Rows[0]["HeaderName"].ToString()).Trim();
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

        public StatusCode GeneratePdf(InquiryModel inquiry)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Product.GetGeneratePdf(inquiry.productId, connectionString);

                if (result != null && result.Rows.Count > 0)
                {
                    string folderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "LeadCatalogue");
                    if (!Directory.Exists(folderPath))
                        Directory.CreateDirectory(folderPath);

                    string fileName = Guid.NewGuid().ToString() + ".pdf";
                    string filePath = Path.Combine(folderPath, fileName);

                    using (FileStream fs = new FileStream(filePath, FileMode.Create, FileAccess.Write))
                    {
                        Document document = new Document(PageSize.A4, 15f, 15f, 15f, 15f);
                        PdfWriter.GetInstance(document, fs);
                        document.Open();

                        string baseUrl = Helpers.LocalBaseAPIPathURL;

                        // ================= PRODUCT IMAGES =================
                        for (int i = 0; i < result.Rows.Count; i++)
                        {
                            DataRow row = result.Rows[i];

                            if (row["PageType"].ToString() == "Last")
                                continue;

                            string productName = row["ProductName"].ToString();
                            string imagePath = row["FilePath"].ToString();

                            Paragraph title = new Paragraph(productName,
                                FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 20));
                            title.Alignment = Element.ALIGN_CENTER;
                            document.Add(new Paragraph("\n"));

                            try
                            {
                                string imageUrl = imagePath.StartsWith("http", StringComparison.OrdinalIgnoreCase)
                                    ? imagePath
                                    : $"{baseUrl}{imagePath}";

                                using (var webClient = new System.Net.WebClient())
                                {
                                    byte[] imageBytes = webClient.DownloadData(imageUrl);
                                    iTextSharp.text.Image img = iTextSharp.text.Image.GetInstance(imageBytes);

                                    img.CompressionLevel = PdfStream.NO_COMPRESSION;
                                    img.Interpolation = true;

                                    img.ScaleAbsolute(document.PageSize.Width, document.PageSize.Height);
                                    img.SetAbsolutePosition(0, 0);

                                    document.Add(img);
                                }
                            }
                            catch (Exception ex)
                            {
                                Paragraph error = new Paragraph(
                                    $"Image not found: {imagePath}, Error: {ex.Message}");
                                error.Alignment = Element.ALIGN_CENTER;
                                document.Add(error);
                            }

                            if (i < result.Rows.Count - 1)
                            {
                                document.NewPage();
                            }
                        }

                        // ================= PRODUCT DETAILS =================
                        if (inquiry != null)
                        {
                            document.NewPage();

                            Paragraph header = new Paragraph("Product Details",
                                FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 22));
                            header.Alignment = Element.ALIGN_CENTER;
                            document.Add(header);

                            document.Add(new Paragraph("\n"));
                            document.Add(new Paragraph($"Name: {inquiry.FirstName}"));
                            document.Add(new Paragraph($"Number: {inquiry.Number}"));
                            document.Add(new Paragraph($"Type: {inquiry.Type}"));
                            document.Add(new Paragraph($"Note: {inquiry.Note}"));
                            document.Add(new Paragraph("\n\n"));

                            PdfPTable table = new PdfPTable(6);
                            table.WidthPercentage = 100;
                            table.SetWidths(new float[] { 8f, 32f, 12f, 12f, 16f, 20f });

                            Font headerFont = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 12);
                            BaseColor headerBg = BaseColor.LIGHT_GRAY;

                            void AddHeader(string text, int align = Element.ALIGN_LEFT)
                            {
                                PdfPCell c = new PdfPCell(new Phrase(text, headerFont));
                                c.BackgroundColor = headerBg;
                                c.HorizontalAlignment = align;
                                table.AddCell(c);
                            }

                            AddHeader("Sr.No", Element.ALIGN_CENTER);
                            AddHeader("Product");
                            AddHeader("Unit");
                            AddHeader("Qty", Element.ALIGN_RIGHT);
                            AddHeader("Price", Element.ALIGN_RIGHT);
                            AddHeader("Amount", Element.ALIGN_RIGHT);

                            decimal totalQty = 0, totalPrice = 0, totalAmount = 0;
                            int srNo = 1;

                            foreach (var p in inquiry.Products)
                            {
                                table.AddCell(new PdfPCell(new Phrase(srNo.ToString()))
                                { HorizontalAlignment = Element.ALIGN_CENTER });

                                table.AddCell(p.ProductName);
                                table.AddCell(p.Unit);

                                table.AddCell(new PdfPCell(new Phrase(p.Qty.ToString()))
                                { HorizontalAlignment = Element.ALIGN_RIGHT });
                                table.AddCell(new PdfPCell(new Phrase(p.Price.ToString("0.00")))
                                { HorizontalAlignment = Element.ALIGN_RIGHT });

                                table.AddCell(new PdfPCell(new Phrase(p.Amount.ToString("0.00")))
                                { HorizontalAlignment = Element.ALIGN_RIGHT });

                                totalQty += p.Qty;
                                totalPrice += p.Price;
                                totalAmount += p.Amount;
                                srNo++;
                            }

                            Font boldFont = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 12);

                            PdfPCell totalCell = new PdfPCell(new Phrase("TOTAL", boldFont))
                            {
                                Colspan = 3,
                                BackgroundColor = BaseColor.LIGHT_GRAY
                            };
                            table.AddCell(totalCell);

                            table.AddCell(new PdfPCell(new Phrase(totalQty.ToString(), boldFont))
                            { HorizontalAlignment = Element.ALIGN_RIGHT, BackgroundColor = BaseColor.LIGHT_GRAY });

                            table.AddCell(new PdfPCell(new Phrase(""))
                            { HorizontalAlignment = Element.ALIGN_RIGHT, BackgroundColor = BaseColor.LIGHT_GRAY });

                            table.AddCell(new PdfPCell(new Phrase(totalAmount.ToString("0.00"), boldFont))
                            { HorizontalAlignment = Element.ALIGN_RIGHT, BackgroundColor = BaseColor.LIGHT_GRAY });

                            document.Add(table);
                        }

                        // ================= LAST PAGE =================
                        var lastPageRow = result.AsEnumerable()
                            .FirstOrDefault(r => r["PageType"].ToString() == "Last");

                        if (lastPageRow != null)
                        {
                            document.NewPage();

                            string imagePath = lastPageRow["FilePath"].ToString();
                            try
                            {
                                string imageUrl = imagePath.StartsWith("http", StringComparison.OrdinalIgnoreCase)
                                    ? imagePath
                                    : $"{baseUrl}{imagePath}";

                                using (var webClient = new System.Net.WebClient())
                                {
                                    byte[] imageBytes = webClient.DownloadData(imageUrl);
                                    iTextSharp.text.Image img = iTextSharp.text.Image.GetInstance(imageBytes);

                                    img.CompressionLevel = PdfStream.NO_COMPRESSION;
                                    img.Interpolation = true;

                                    img.ScaleAbsolute(document.PageSize.Width, document.PageSize.Height);
                                    img.SetAbsolutePosition(0, 0);

                                    document.Add(img);
                                }
                            }
                            catch (Exception ex)
                            {
                                Paragraph error = new Paragraph(
                                    $"Image not found: {imagePath}, Error: {ex.Message}");
                                error.Alignment = Element.ALIGN_CENTER;
                                document.Add(error);
                            }
                        }

                        document.Close();
                    }

                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = "/LeadCatalogue/" + fileName;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    statusCode.Data = "";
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
    }
}

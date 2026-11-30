using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Helper
{
    public class EnumOption
    {
        public enum ChartType
        {
            Donut_Gradient_Chart = 0,
            Donut_Simple_Chart = 1,
            Pie_Chart = 2,
            Donut_Semi_Chart = 3,
            Bar_Basic_Chart = 4,
            Bar_Basic_Column_Chart = 5,
            Bar_Simple_Chart = 6,
            Bar_Gradient_Chart = 7,
            Bar_Group_Chart = 8,
            Bar_Funnel_Chart = 9,
            Bar_Funnel_Series_Chart = 10,
            Bar_Pyramid_Chart = 11,
            Area_Simple_Chart = 12,
            Line_Basic_Chart = 13
            //Area_Basic_Chart = 14,
        }
    }

    public enum SessionValue
    {
        UserID,
        access_token,
        expires_in,
        token_type,
        serverName,
        databaseName,
        password,
        databaseUserID,
        connectionString,
        isFromWeb,
        ObjectRecord,
        MacAddressId,
        IPAddresss,
        Browserinformation,
        grant_type,
        refresh_token,
        client_id,
        client_secret,
        RoleId
    }
    public enum FormModeId
    {

        RootMaster = 1,
        Dashboard = 2,
        ProjectMasters = 3,
        UserManagement = 4,
        RegularDashboard = 5,
        VehicleType = 6,
        Department = 7,
        Designation = 8,
        ControlMode = 9,
        ExpenseType = 10,
        Users = 11,
        Roles = 12,
        Country = 13,
        State = 14,
        Zone = 15,
        City = 16,
        CityCategory = 17,
        UserCategoryGrade = 18,
        Expenses = 19,
        ExpenseApproveReject = 20,
        ExpenseReport = 21,        
        DealerOrder = 27, // PAVAN 20250120
        AttendanceReport = 30,
        TripReport = 31,
        VisitReport = 32,
        PartyMasterReport = 33,
        TourPlanReport = 34,
        LeaveReport = 35,
        PartyDealer = 204,
        Visit = 205,
        TourPlan = 206,
        ExpenseEntry = 207,
        LeaveApplication =210,
        Inquiry = 212,
        Quotation=213,
        OrderEntry =214,
        AdminDashboard = 220,
        ManagerDashboard = 221,
        UserDashboard = 222,
        MapRoute = 223,
        Authorization = 225,
        MenuList=227,
        AppSettings = 229,
        AttendanceEntry = 230,
        Trip = 231,
        MediaLibrary = 232,
        Product = 233,
        ProductGroup = 234
    }
    public enum ReportName
    {
        OrderSummary = 1,
        StockReport = 2,
        AccountLedger = 10001,
        PendingProduction = 10002,
        CuttingReport = 20001,
        OrderTracking = 20002
    }
	public enum TemplateKey // Goletar.Nikunj 20230414
	{		
		ForgotPassword,
        ChangePassword
    }
	public enum OTPType
	{
		Email,
		Phone
	}
    public enum MediaType
    {
        Catalogue = 1,
        Card = 2,
        Gallery = 3,
        Greeting = 4,
        Flash_Image = 5
    }
    public enum DropDownType
    {
        Unit = 1,
        AltUnit = 2
    }
}

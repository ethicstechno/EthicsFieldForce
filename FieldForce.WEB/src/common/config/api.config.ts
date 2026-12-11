import { getConfig } from "../utils/configLoader";

export const API_CONFIG = {
  get BASE_URL() {
    return getConfig().BASE_URL;
  },
  get TIMEOUT() {
    return getConfig().TIMEOUT;
  },
  get ENV() {
    return getConfig().ENV as "development" | "staging" | "production";
  },
  get AttachmentFileSize() {
    return getConfig().AttachmentFileSize ?? 25;
  },
  get GOOGLE_API_KEY() {
    return getConfig().GOOGLE_API_KEY ?? "";
  },
  get baseUrl() {
    return getConfig().BASE_URL;
  },
  get timeoutMs() {
    return getConfig().TIMEOUT;
  },
  apiPrefix: "/api/v1",
};

export const API_ENDPOINTS = {
  // Global Search
  GLOBAL_SEARCH: "/api/GlobalSearch",

  // Auth & Users
  AUTH_LOGIN: `${API_CONFIG.apiPrefix}/user/login`,
  AUTH_USER_MASTER_SEARCH: "/api/UserMaster/search",
  USERS_GET: `${API_CONFIG.apiPrefix}/users/get`,
  USERS_VIEW: `${API_CONFIG.apiPrefix}/users/view`,
  USERS_SAVE: `${API_CONFIG.apiPrefix}/users/insertupdate`,
  USERS_DELETE: `${API_CONFIG.apiPrefix}/users/delete`,

  // User Roles & Authorization
  USER_ROLE_GET: `${API_CONFIG.apiPrefix}/userrole/get`,
  USER_ROLE_VIEW: `${API_CONFIG.apiPrefix}/userrole/view`,
  USER_ROLE_SAVE: `${API_CONFIG.apiPrefix}/userrole/insertupdate`,
  USER_ROLE_DELETE: `${API_CONFIG.apiPrefix}/userrole/delete`,
  AUTHORIZATION_COUNT_GET: "/api/Authorization/ApprovalCountGet",
  AUTHORIZATION_PENDING_DETAILS: "/api/Authorization/ApprovalPendingDetails",
  AUTHORIZATION_LEAVE_PENDING_DETAILS: "/api/Authorization/ApprovalLeavePendingDetails",
  AUTHORIZATION_APPROVE_REJECT: "/api/Authorization/AuthorizeApproveReject",

  // Menus & Dynamic Pages
  MENU_GET: `${API_CONFIG.apiPrefix}/menu/web-menus`,
  MENU_MASTER_SEARCH: `${API_CONFIG.apiPrefix}/menu/web-menus`,
  DYNAMIC_SCREEN_MENU_LIST: "/api/DynamicPage/GetDynamicScreenMenuList",
  DYNAMIC_PAGE_CONTENT: "/api/DynamicPage/GetDynamicPageContent",

  // Dashboard
  DASHBOARD_COMPONENT_LIST: "/api/Dashboard/component/list",
  DASHBOARD_COMPONENT_TYPES: "/api/Dashboard/component-types",
  DASHBOARD_COMPONENT_FILTER: "/api/Dashboard/filter",
  DASHBOARD_COMPONENT_SAVE: "/api/Dashboard/component/insert-update",
  DASHBOARD_COMPONENT_DELETE: "/api/Dashboard/component/delete",
  DASHBOARD_COMPONENT_GET: "/api/Dashboard/component/get",
  DASHBOARD_COMPONENT_FILTER_SAVE: "/api/Dashboard/filter/insert-update",
  DASHBOARD_COMPONENT_FILTER_DELETE: "/api/Dashboard/filter/delete",
  DASHBOARD_FILTER_LOOKUP_SEARCH: "/api/Dashboard/filter/lookup-source-search",
  DASHBOARD_FILTER_LOOKUP_CODE_SEARCH: "/api/Dashboard/filter/lookup-code-search",
  DASHBOARD_WIDGET_DATA: "/api/Dashboard/get",

  // Control Setting & Formula
  CONTROL_SETTING_SEARCH: "/api/ControlSetting/search",
  CONTROL_SETTING_MASTER_BASE: `${API_CONFIG.apiPrefix}/ControlSettingMaster`,
  CONTROL_SETTING_UDF_SAVE: `${API_CONFIG.apiPrefix}/ControlSettingMaster/udf/insert-update`,
  CONTROL_SETTING_UDF_GET: `${API_CONFIG.apiPrefix}/ControlSettingMaster/udf/get`,
  FORMULA_LOOKUP_QUERY: "/api/Formula/lookup-query",
  COMMON_EXECUTE_LOOKUP: "/api/Formula/lookup-query",
  COMMON_EXECUTE_FORMULA: "/api/Formula/execute",

  // Masters (v1)
  MASTER_CITY: `${API_CONFIG.apiPrefix}/City`,
  MASTER_CITY_CATEGORY: `${API_CONFIG.apiPrefix}/CityCategory`,
  MASTER_COUNTRY: `${API_CONFIG.apiPrefix}/Country`,
  MASTER_DEPARTMENT: `${API_CONFIG.apiPrefix}/Department`,
  MASTER_DESIGNATION: `${API_CONFIG.apiPrefix}/Designation`,
  MASTER_EXPENSE_TYPE: `${API_CONFIG.apiPrefix}/ExpenseType`,
  MASTER_MEDIA_LIBRARY: `${API_CONFIG.apiPrefix}/MediaLibrary`,
  MASTER_PRODUCT: `${API_CONFIG.apiPrefix}/Product`,
  MASTER_PRODUCT_GROUP: `${API_CONFIG.apiPrefix}/ProductGroup`,
  MASTER_STATE: `${API_CONFIG.apiPrefix}/State`,
  MASTER_USER_CATEGORY_GRADE: `${API_CONFIG.apiPrefix}/UserCategoryGrade`,
  MASTER_VEHICLE_TYPE: `${API_CONFIG.apiPrefix}/VehicleType`,
  MASTER_ZONE: `${API_CONFIG.apiPrefix}/Zone`,
  MASTER_CONTROL_MODE_GET: `${API_CONFIG.apiPrefix}/ControlMode/get`,
  MASTER_CONTROL_MODE_VIEW: `${API_CONFIG.apiPrefix}/ControlMode/view`,
  MASTER_CONTROL_MODE_SAVE: `${API_CONFIG.apiPrefix}/ControlMode/insertupdate`,
  MASTER_CONTROL_MODE_DELETE: `${API_CONFIG.apiPrefix}/ControlMode/delete`,
  DROPDOWN_MASTER_DETAILS_GET: `${API_CONFIG.apiPrefix}/dropdownmasterdetails/get`,

  // UserProfile / Common Lookups
  LOOKUP_CITY_LIST: "/api/UserProfile/GetCityList",
  LOOKUP_COUNTRY_LIST: "/api/UserProfile/GetCountryList",
  LOOKUP_STATE_LIST: "/api/UserProfile/GetStateList",
  LOOKUP_ZONE_LIST: "/api/UserProfile/GetZoneList",
  LOOKUP_USER_LIST: "/api/UserProfile/GetUserList",
  LOOKUP_CATEGORY_LIST: "/api/CategoryMaster/GetCategoryMasterList",
  LOOKUP_COMPANY_LIST: "/api/CompanyMaster/CompanyMasterGet",
  LOOKUP_BRANCH_LIST: "/api/BranchMaster/BranchMasterGet",
  LOOKUP_DIVISION_LIST: "/api/DivisionMaster/DivisionMasterGet",
  LOOKUP_PRODUCT_SEARCH: "/api/DropDown/GetProductSearchListGet",

  // Party / Dealer (AccountMaster)
  PARTY_DEALER_LIST: "/api/AccountMaster/GetPartyDealerList",
  PARTY_DEALER_DETAILS: "/api/AccountMaster/GetPartyDealerDetails",
  PARTY_DEALER_SAVE: "/api/AccountMaster/PartyDealerInsertUpdate",
  PARTY_DEALER_DELETE: "/api/AccountMaster/PartyDealerDelete",
  PARTY_DEALER_CONTACTS_GET: "/api/AccountMaster/GetContacts",
  PARTY_DEALER_CONTACTS_SAVE: "/api/AccountMaster/SaveContacts",
  PARTY_DEALER_CONTACT_QUICK_ADD: "/api/AccountMaster/QuickAddContact",
  SHIPPING_ADDRESS_GET: "/api/AccountMaster/ShippingAddressGet",

  // Attendance & Leave
  ATTENDANCE_CLOCK_IN: "/api/Attendance/ClockIn",
  ATTENDANCE_CLOCK_OUT: "/api/Attendance/ClockOut",
  ATTENDANCE_TODAY: "/api/Attendance/GetTodayAttendance",
  ATTENDANCE_DATEWISE: "/api/Attendance/GetDatewiseAttendance",
  ATTENDANCE_USER_LOCATIONS: "/api/Attendance/GetUserLocationList",
  ATTENDANCE_USERS_LAST_LOCATION: "/api/Attendance/GetUsersLastSyncLocation",
  ATTENDANCE_SEND_LOCATION: "/api/Attendance/SendUserLocation",
  LEAVE_TYPE_GET: "/api/Attendance/LeaveTypeGet",
  LEAVE_LIST: "/api/Attendance/GetLeaveApplicationEntryList",
  LEAVE_DETAILS: "/api/Attendance/GetLeaveApplicationEntryDetails",
  LEAVE_SAVE: "/api/Attendance/LeaveApplicationAddUpdate",
  LEAVE_DELETE: "/api/Attendance/LeaveApplicationDelete",
  LEAVE_APPROVAL_PENDING_GET: "/api/Attendance/LeaveApprovalPendingGet",
  LEAVE_APPROVAL_ACTION: "/api/Attendance/LeaveApplicationApproval",

  // Visits
  VISIT_LIST: "/api/Visit/GetVisitReport_ListAll",
  VISIT_DETAILS: "/api/Visit/GetVisitReport_Details",
  VISIT_SAVE: "/api/Visit/VisitInsertUpdate",
  VISIT_DELETE: "/api/Visit/VisitDelete",
  VISIT_FROM_PLACE: "/api/Visit/GetVisitFromPlace",

  // Day Log (Attendance)
  DAYLOG_INSERT_UPDATE: "/api/DayLog/insert-update",
  DAYLOG_TODAY_STATUS: "/api/DayLog/today-status",
  DAYLOG_MONTH_STATUS: "/api/DayLog/month-status",
  DAYLOG_UPLOAD: "/api/DayLog/upload",
  DAYLOG_TRAVEL_MODE_SEARCH: "/api/DayLog/TravelModeSearch",
  DAYLOG_REVERSE_GEOCODE: "/api/DayLog/reverse-geocode",

  // Expenses
  EXPENSES_BASE: `${API_CONFIG.apiPrefix}/Expenses`,
  EXPENSE_ENTRY_LIST: "/api/Expense/GetExpenseEntryList",
  EXPENSE_ENTRY_DETAILS: "/api/Expense/GetExpenseEntryDetails",
  EXPENSE_SAVE: "/api/Expense/ExpenseInsertUpdate",
  EXPENSE_DELETE: "/api/Expense/ExpenseDelete",
  EXPENSE_TYPE_LIST: "/api/Expense/GetExpenseTypeList",

  // Trips & Tour Plan
  TRIP_LIST: "/api/Trip/GetTripList",
  TRIP_VEHICLE_TYPES: "/api/Trip/GetVehicleTypeList",
  TRIP_START: "/api/Trip/TripStart",
  TRIP_END: "/api/Trip/TripEnd",
  TRIP_SEND_LOCATION: "/api/Trip/SendUserTripLocation",
  TOUR_PLAN_GET: "/api/Trip/TourPlanGet",
  TOUR_PLAN_SAVE: "/api/Trip/TourPlanInsertUpdate",
  TOUR_PLAN_DELETE: "/api/Trip/TourPlanDelete",

  // Inquiry, Quotation, Order & DealerOrder
  INQUIRY_LIST: "/api/Inquiry/GetInquiryList",
  INQUIRY_DETAILS: "/api/Inquiry/InquiryDetailsGet",
  INQUIRY_PENDING_DETAILS: "/api/Inquiry/InquiryPendingDetailsGet",
  INQUIRY_SAVE: "/api/Inquiry/InquiryInsertUpdate",
  INQUIRY_DELETE: "/api/Inquiry/InquiryDelete",

  QUOTATION_LIST: "/api/Quotation/GetQuotationList",
  QUOTATION_DETAILS: "/api/Quotation/QuotationDetailsGet",
  QUOTATION_PENDING_DETAILS: "/api/Quotation/QuotationPendingDetailsGet",
  QUOTATION_SAVE: "/api/Quotation/QuotationInsertUpdate",
  QUOTATION_DELETE: "/api/Quotation/QuotationDelete",

  ORDER_LIST: "/api/Order/GetOrderList",
  ORDER_DETAILS: "/api/Order/GetOrderDetails",
  ORDER_SAVE: "/api/Order/OrderInsertUpdate",
  ORDER_DELETE: "/api/Order/OrderDelete",
  ORDER_PRODUCT_LIST_PAGED: "/api/Order/GetProductListPageNoWise",
  DEALER_ORDER_BASE: `${API_CONFIG.apiPrefix}/DealerOrder`,

  // Reports
  REPORT_WEB_LIST: "/api/Report/GetWebReports",
  REPORT_LIST: "/api/Report/GetReportList",
  REPORT_PARAMETERS: "/api/Report/GetReportParameters",
  REPORT_GENERATE: "/api/Report/GetReport",
  REPORT_EXECUTE_WEB: "/api/Report/ExecuteWebReport",
  REPORT_DATA: "/api/Report/GetReportData",
  LIVE_LOCATION_DATA: "/api/LiveLocation/GetLiveLocationData",
  MAP_ROUTE_USERS: "/api/MapRoute/GetUsers",
  MAP_ROUTE_LIST_GET: "/api/MapRoute/MapRouteListGet",
  MAP_ROUTE_DAY_SUMMARY_GET: "/api/MapRoute/MapRouteDaySummaryGet",
  MAP_ROUTE_GOOGLE_API_KEY: "/api/MapRoute/GetGoogleApiKey",
  MAP_ROUTE_DIRECTIONS: "/api/MapRoute/GetDirectionsRoute",

  // Notifications
  NOTIFICATION_COUNT_GET: "/api/notificationcountget",
  NOTIFICATION_LIST_GET: "/api/usernotificationget",
  NOTIFICATION_READ_UPDATE: "/api/notificationreadupdate",
} as const;

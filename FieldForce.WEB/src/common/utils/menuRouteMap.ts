import type { WebMenuItem } from "../../api/services/menuService";

export interface ModuleConfig {
  formId?: number;
  path: string;
  title: string;
  category: string;
  description: string;
  apiEndpoint?: string;
  controllers: string[];
}

export const MODULE_REGISTRY: ModuleConfig[] = [
  // Dashboard
  {
    path: "/dashboard",
    title: "Dashboard",
    category: "Dashboard",
    description: "Overview of field force activity, attendance, visits, and orders.",
    controllers: ["Dashboard", "AdminDashboard", "WebDashboard"],
  },

  // Project Masters
  {
    formId: 13,
    path: "/master/country",
    title: "Country Master",
    category: "Masters",
    description: "Manage countries used across territories and addresses.",
    controllers: ["Country", "CountryMaster"],
  },
  {
    formId: 14,
    path: "/master/state",
    title: "State Master",
    category: "Masters",
    description: "Manage states and regions.",
    controllers: ["State", "StateMaster"],
  },
  {
    formId: 16,
    path: "/master/city",
    title: "City Master",
    category: "Masters",
    description: "Manage cities and town mappings.",
    controllers: ["City", "CityMaster"],
  },
  {
    formId: 17,
    path: "/master/city-category",
    title: "City Category Master",
    category: "Masters",
    description: "Configure city tier categories for TA/DA and expense rules.",
    controllers: ["CityCategory", "CityCategoryMaster"],
  },
  {
    formId: 15,
    path: "/master/zone",
    title: "Zone Master",
    category: "Masters",
    description: "Manage sales and service zones.",
    controllers: ["Zone", "ZoneMaster"],
  },
  {
    formId: 7,
    path: "/master/department",
    title: "Department Master",
    category: "Masters",
    description: "Manage organization departments.",
    apiEndpoint: "/api/v1/Department/get",
    controllers: ["Department", "DepartmentMaster"],
  },
  {
    formId: 8,
    path: "/master/designation",
    title: "Designation Master",
    category: "Masters",
    description: "Manage employee designations and hierarchy levels.",
    apiEndpoint: "/api/v1/Designation/get",
    controllers: ["Designation", "DesignationMaster"],
  },
  {
    formId: 6,
    path: "/master/vehicle-type",
    title: "Vehicle Type Master",
    category: "Masters",
    description: "Manage vehicle types and per-km allowance rates.",
    apiEndpoint: "/api/v1/VehicleType/get",
    controllers: ["VehicleType", "VehicleTypeMaster"],
  },
  {
    formId: 10,
    path: "/master/expense-type",
    title: "Expense Type Master",
    category: "Masters",
    description: "Configure expense heads and claim limits.",
    controllers: ["ExpenseType", "ExpenseTypeMaster"],
  },
  {
    formId: 234,
    path: "/master/product-group",
    title: "Product Group Master",
    category: "Masters",
    description: "Manage product groups and categories.",
    controllers: ["ProductGroup"],
  },
  {
    formId: 233,
    path: "/master/product",
    title: "Product Master",
    category: "Masters",
    description: "Manage products, SKUs, and pricing.",
    controllers: ["Product", "ProductDetails"],
  },
  {
    formId: 18,
    path: "/master/user-category-grade",
    title: "User Category Grade",
    category: "Masters",
    description: "Configure user grade-wise expense and travel entitlements.",
    controllers: ["UserCategoryGrade"],
  },
  {
    formId: 232,
    path: "/master/media-library",
    title: "Media Library",
    category: "Masters",
    description: "Manage product catalogues, brochures, and shared media.",
    controllers: ["MediaLibrary", "Gallery"],
  },
  {
    formId: 9,
    path: "/master/control-mode",
    title: "Control Mode",
    category: "Masters",
    description: "Configure dynamic field and form control modes.",
    controllers: ["ControlMode"],
  },

  // Field Operations & Transactions
  {
    formId: 204,
    path: "/party-dealer",
    title: "Party / Dealer Master",
    category: "Field Operations",
    description: "Manage dealers, distributors, and party accounts.",
    controllers: ["PartyDealer", "Dealer", "AccountMaster"],
  },
  {
    formId: 230,
    path: "/attendance",
    title: "Attendance Entry",
    category: "Field Operations",
    description: "View and manage field staff daily attendance and check-ins.",
    controllers: ["AttendanceEntry", "Attendance"],
  },
  {
    formId: 205,
    path: "/visits",
    title: "Visit Management",
    category: "Field Operations",
    description: "Track customer visits, check-in/out locations, and visit notes.",
    controllers: ["Visit"],
  },
  {
    formId: 20,
    path: "/expenses",
    title: "Expense Approve/Reject",
    category: "Expenses",
    description: "Review, approve, and reject field force expense claims.",
    controllers: ["Expenses"],
  },
  {
    formId: 207,
    path: "/expense-entry",
    title: "Expense Entry",
    category: "Field Operations",
    description: "Create and manage field expense claims.",
    controllers: ["ExpenseEntry", "Expense"],
  },
  {
    formId: 206,
    path: "/tour-plan",
    title: "Tour Plan",
    category: "Field Operations",
    description: "Plan and approve monthly/weekly field tour schedules.",
    controllers: ["TourPlan"],
  },
  {
    formId: 231,
    path: "/trips",
    title: "Trip & Meter Reading",
    category: "Field Operations",
    description: "Monitor field trips, start/end odometer readings, and distance.",
    controllers: ["Trip"],
  },
  {
    formId: 210,
    path: "/leave-application",
    title: "Leave Application",
    category: "Field Operations",
    description: "Manage employee leave requests and approvals.",
    controllers: ["LeaveApplication"],
  },
  {
    formId: 212,
    path: "/inquiry",
    title: "Inquiries",
    category: "Field Operations",
    description: "Track customer inquiries and lead follow-ups.",
    controllers: ["Inquiry", "Lead"],
  },
  {
    formId: 213,
    path: "/quotation",
    title: "Quotations",
    category: "Field Operations",
    description: "Create and manage customer quotations.",
    controllers: ["Quotation"],
  },
  {
    formId: 214,
    path: "/orders",
    title: "Order Entry",
    category: "Field Operations",
    description: "Manage field sales orders.",
    controllers: ["OrderEntry", "Order"],
  },
  {
    formId: 214,
    path: "/dealer-order",
    title: "Product List",
    category: "Transaction",
    description: "Browse product catalog and add items to cart.",
    controllers: ["DealerOrder"],
  },
  {
    formId: 214,
    path: "/dealer-order/cart",
    title: "Product Cart List",
    category: "Transaction",
    description: "Review cart and place dealer order.",
    controllers: ["DealerOrderCart"],
  },
  {
    formId: 214,
    path: "/dealer-order/list",
    title: "Dealer Order List",
    category: "Transaction",
    description: "View, edit, print, and track dealer orders.",
    controllers: ["DealerOrderList"],
  },

  // User Management
  {
    formId: 11,
    path: "/users",
    title: "Users",
    category: "User Management",
    description: "Manage field force users, credentials, and reporting hierarchy.",
    controllers: ["Users", "UserProfile"],
  },
  {
    formId: 12,
    path: "/users/roles",
    title: "User Roles",
    category: "User Management",
    description: "Define user roles and access levels.",
    controllers: ["UserRole"],
  },
  {
    formId: 225,
    path: "/users/authorization",
    title: "Role Authorization",
    category: "User Management",
    description: "Assign form-level View, Add, Edit, Delete, and Print rights.",
    controllers: ["Authorization"],
  },

  // Reports & Tracking
  {
    formId: 224,
    path: "/reports/live-location",
    title: "Live Location Tracking",
    category: "Reports & Tracking",
    description: "Real-time GPS tracking of active field representatives.",
    controllers: ["LiveLocation"],
  },
  {
    formId: 223,
    path: "/reports/map-route",
    title: "Map Route History",
    category: "Reports & Tracking",
    description: "Replay daily travel routes and visit stops on map.",
    controllers: ["MapRoute"],
  },
  {
    formId: 215,
    path: "/reports",
    title: "Reports",
    category: "Reports & Tracking",
    description: "Attendance, visit, expense, order, and performance reports.",
    controllers: ["Report", "ExpenseReport"],
  },

  // Settings & Notifications
  {
    formId: 101,
    path: "/setting/dashboard-setting",
    title: "Dashboard Setting",
    category: "Settings",
    description: "Configure dashboard widgets, charts, SPs, filters, and layout.",
    controllers: ["DashboardComponent", "DashboardSetting", "DashboardConfiguration"],
  },
  {
    formId: 228,
    path: "/settings/control-setting",
    title: "Control Setting & UDF",
    category: "Settings",
    description: "Configure 4-layer dynamic form fields, visibility, formulas, and custom UDFs.",
    controllers: ["ControlSetting", "ControlSettingMaster"],
  },
  {
    formId: 229,
    path: "/settings/app",
    title: "App Settings",
    category: "Settings",
    description: "Configure application-wide parameters and mobile sync settings.",
    controllers: ["AppSetting"],
  },
  {
    path: "/notifications",
    title: "Notifications",
    category: "Settings",
    description: "Broadcast and view push/in-app notifications.",
    controllers: ["Notification"],
  },
];

export function resolveMenuPath(item: WebMenuItem): string {
  const controller = (item.controller || "").trim().toLowerCase();
  const action = (item.action || "").trim().toLowerCase();
  const navUrl = (item.navigationUrl || "").trim().toLowerCase();
  const menuText = (item.menuText || "").trim().toLowerCase();

  if (
    controller === "dashboardsetting" ||
    controller === "dashboardcomponent" ||
    navUrl.includes("dashboard-setting") ||
    navUrl.includes("dashboard-component") ||
    menuText === "dashboard setting" ||
    menuText === "dashboard settings"
  ) {
    return "/setting/dashboard-setting";
  }

  if (controller === "dealerorder" && (action === "dealerorderlist" || navUrl.includes("dealerorderlist"))) {
    return "/dealer-order/list";
  }
  if (controller === "dealerorder" && (action === "dealerordercart" || navUrl.includes("dealerordercart"))) {
    return "/dealer-order/cart";
  }
  if (controller === "report" || controller === "expensereport") {
    const params = new URLSearchParams();
    if (item.menuText) params.set("name", item.menuText);
    if (item.action) params.set("action", item.action);
    if (item.formId) params.set("formId", String(item.formId));
    const qs = params.toString();
    return qs ? `/reports?${qs}` : "/reports";
  }

  const match = MODULE_REGISTRY.find(
    (m) =>
      m.controllers.some((c) => c.toLowerCase() === controller) ||
      (navUrl && navUrl.includes(m.path.toLowerCase()))
  );

  if (match) return match.path;
  if (controller) return `/module/${controller}`;
  return "/dashboard";
}

export function buildFallbackMenus(): WebMenuItem[] {
  const categories = Array.from(new Set(MODULE_REGISTRY.map((m) => m.category)));
  let idCounter = 1000;

  return categories.map((cat) => {
    const parentId = idCounter++;
    const items = MODULE_REGISTRY.filter((m) => m.category === cat);
    return {
      formId: parentId,
      menuText: cat,
      parentId: 0,
      children: items.map((m) => ({
        formId: m.formId ?? idCounter++,
        menuText: m.title,
        parentId,
        controller: m.controllers[0],
        navigationUrl: m.path,
        allowView: true,
        allowAdd: true,
        allowEdit: true,
        allowDelete: true,
        children: [],
      })),
    };
  });
}

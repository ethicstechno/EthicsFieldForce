import type { WebMenuItem } from "../../api/services/menuService";
import { encrypt } from "./crypto";

import { API_ENDPOINTS } from "../config/api.config";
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
    apiEndpoint: `${API_ENDPOINTS.MASTER_DEPARTMENT}/get`,
    controllers: ["Department", "DepartmentMaster"],
  },
  {
    formId: 8,
    path: "/master/designation",
    title: "Designation Master",
    category: "Masters",
    description: "Manage employee designations and hierarchy levels.",
    apiEndpoint: `${API_ENDPOINTS.MASTER_DESIGNATION}/get`,
    controllers: ["Designation", "DesignationMaster"],
  },
  {
    formId: 6,
    path: "/master/vehicle-type",
    title: "Vehicle Type Master",
    category: "Masters",
    description: "Manage vehicle types and per-km allowance rates.",
    apiEndpoint: `${API_ENDPOINTS.MASTER_VEHICLE_TYPE}/get`,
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
    controllers: ["Expenses", "ExpenseApproval"],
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
    formId: 211,
    path: "/leave-approval",
    title: "Leave Approval",
    category: "Field Operations",
    description: "Review, approve, and reject employee leave requests.",
    controllers: ["Approval", "LeaveApproval"],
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
  {
    path: "/day-log",
    title: "Day Log",
    category: "More Option",
    description: "Daily attendance punch in, punch out, selfie & odometer log.",
    controllers: ["DayLog"],
  },
];

function withEncryptedParams(basePath: string, item: WebMenuItem): string {
  const f = encrypt(item.formId || 0);
  const pn = encrypt(item.menuText || "");
  const pd = encrypt(item.menuDescription || "");
  const sep = basePath.includes("?") ? "&" : "?";
  return `${basePath}${sep}f=${encodeURIComponent(f)}&pn=${encodeURIComponent(pn)}&pd=${encodeURIComponent(pd)}`;
}

export function resolveMenuPath(item: WebMenuItem): string {
  const controller = (item.controller || "").trim().toLowerCase();
  const action = (item.action || "").trim().toLowerCase();
  const navUrl = (item.navigationUrl || "").trim().toLowerCase();
  const menuText = (item.menuText || "").trim().toLowerCase();

  if (
    controller === "menulayout" ||
    navUrl.includes("menu-layout") ||
    menuText === "menu layout"
  ) {
    return withEncryptedParams("/setting/menu-layout", item);
  }

  if (
    controller === "dashboardsetting" ||
    controller === "dashboardcomponent" ||
    navUrl.includes("dashboard-setting") ||
    navUrl.includes("dashboard-component") ||
    menuText === "dashboard setting" ||
    menuText === "dashboard settings"
  ) {
    return withEncryptedParams("/setting/dashboard-setting", item);
  }

  if (controller === "dealerorder" && (action === "dealerorderlist" || navUrl.includes("dealerorderlist"))) {
    return withEncryptedParams("/dealer-order/list", item);
  }
  if (controller === "dealerorder" && (action === "dealerordercart" || navUrl.includes("dealerordercart"))) {
    return withEncryptedParams("/dealer-order/cart", item);
  }
  if (
    controller === "reporttemplate" ||
    navUrl.includes("/report/report-template") ||
    navUrl.includes("reporttemplate")
  ) {
    return withEncryptedParams("/report/report-template", item);
  }

  if (controller === "report" || controller === "expensereport") {
    const params = new URLSearchParams();
    if (item.menuText) params.set("name", item.menuText);
    if (item.action) params.set("action", item.action);
    if (item.formId) params.set("formId", String(item.formId));
    const qs = params.toString();
    return withEncryptedParams(qs ? `/reports?${qs}` : "/reports", item);
  }

  if (controller === "dashboard" || controller === "admindashboard" || controller === "webdashboard") {
    if (menuText && menuText !== "dashboard") {
      const slug = menuText
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      if (slug) return withEncryptedParams(`/dashboard/${slug}`, item);
    }
    return withEncryptedParams("/dashboard", item);
  }

  if (
    Number(item.formId) === 209 ||
    controller === "expenseapproval" ||
    menuText === "expense approval"
  ) {
    return withEncryptedParams("/expenses", item);
  }

  const match = MODULE_REGISTRY.find(
    (m) =>
      m.controllers.some((c) => c.toLowerCase() === controller) ||
      (navUrl && navUrl.includes(m.path.toLowerCase()))
  );

  if (match) return withEncryptedParams(match.path, item);
  if (controller) return withEncryptedParams(`/module/${controller}`, item);
  return withEncryptedParams(`/module/${item.formId || "page"}`, item);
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

function flattenPermittedLeafMenus(items: WebMenuItem[]): WebMenuItem[] {
  const result: WebMenuItem[] = [];
  for (const item of items || []) {
    if (item.children && item.children.length > 0) {
      result.push(...flattenPermittedLeafMenus(item.children));
    } else if (item.allowView !== false) {
      result.push(item);
    }
  }
  return result;
}

export function findFirstPermittedRoute(menuItems: WebMenuItem[]): string {
  const leaves = flattenPermittedLeafMenus(menuItems);
  if (leaves.length === 0) return "/notifications";

  const dashboardItem = leaves.find((item) => {
    const p = resolveMenuPath(item).split("?")[0].toLowerCase();
    return p === "/dashboard" || p.startsWith("/dashboard/");
  });
  if (dashboardItem) return resolveMenuPath(dashboardItem);

  return resolveMenuPath(leaves[0]);
}

const ALWAYS_ALLOWED_PATHS = new Set(["/notifications", "/profile", "/control-setting"]);

export function isRoutePermitted(
  menuItems: WebMenuItem[],
  pathname: string,
  search = ""
): boolean {
  const cleanPath = (pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
  if (cleanPath === "/" || ALWAYS_ALLOWED_PATHS.has(cleanPath)) return true;

  const leaves = flattenPermittedLeafMenus(menuItems);
  if (leaves.length === 0) return false;

  const params = new URLSearchParams(search);
  const rawFormId = params.get("formId") || "";
  if (rawFormId && /^\d+$/.test(rawFormId)) {
    const targetId = Number(rawFormId);
    if (leaves.some((item) => Number(item.formId) === targetId)) return true;
  }

  if (cleanPath === "/dashboard" || cleanPath.startsWith("/dashboard/")) {
    return leaves.some((item) => {
      const p = resolveMenuPath(item).split("?")[0].toLowerCase();
      return p === "/dashboard" || p.startsWith("/dashboard/");
    });
  }

  return leaves.some((item) => {
    const resolved = resolveMenuPath(item).split("?")[0].toLowerCase().replace(/\/+$/, "");
    return resolved === cleanPath || cleanPath.startsWith(`${resolved}/`);
  });
}

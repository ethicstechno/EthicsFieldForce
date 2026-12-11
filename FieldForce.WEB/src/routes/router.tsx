import { createBrowserRouter, Navigate, useParams } from "react-router-dom";
import { lazy, Suspense } from "react";
import AppLayout from "../app/layouts/AppLayout";
import AuthLayout from "../app/layouts/AuthLayout";
import ProtectedRoute from "./ProtectedRoute";
import { GuestRoute } from "./GuestRoute";
import ModulePage from "../common/components/ModulePage";
import { findFirstPermittedRoute, MODULE_REGISTRY } from "../common/utils/menuRouteMap";
import { useMenu } from "../menucontext";

function HomeRedirect() {
  const { menuItems, menusLoaded } = useMenu();
  if (!menusLoaded) {
    return (
      <div className="flex items-center justify-center h-full min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }
  return <Navigate to={findFirstPermittedRoute(menuItems)} replace />;
}

const LoginPage = lazy(() => import("../modules/auth/pages/LoginPage"));
const DashboardPage = lazy(() => import("../modules/dashboard/pages/DashboardPage"));
const ReportTemplatePage = lazy(() => import("../modules/reports/reportTemplate/pages/ReportTemplatePage"));
const MenuLayoutPage = lazy(() => import("../modules/settings/menuLayout/pages/MenuLayoutPage"));

// Master Pages
const CountryPage = lazy(() => import("../modules/master/country/pages/CountryPage"));
const StatePage = lazy(() => import("../modules/master/state/pages/StatePage"));
const CityPage = lazy(() => import("../modules/master/city/pages/CityPage"));
const CityCategoryPage = lazy(() => import("../modules/master/cityCategory/pages/CityCategoryPage"));
const ZonePage = lazy(() => import("../modules/master/zone/pages/ZonePage"));
const DepartmentPage = lazy(() => import("../modules/master/department/pages/DepartmentPage"));
const DesignationPage = lazy(() => import("../modules/master/designation/pages/DesignationPage"));
const VehicleTypePage = lazy(() => import("../modules/master/vehicleType/pages/VehicleTypePage"));
const ExpenseTypePage = lazy(() => import("../modules/master/expenseType/pages/ExpenseTypePage"));
const ProductGroupPage = lazy(() => import("../modules/master/productGroup/pages/ProductGroupPage"));
const ProductPage = lazy(() => import("../modules/master/product/pages/ProductPage"));
const UserCategoryGradePage = lazy(() => import("../modules/master/userCategoryGrade/pages/UserCategoryGradePage"));
const MediaLibraryPage = lazy(() => import("../modules/master/mediaLibrary/pages/MediaLibraryPage"));
const ControlModePage = lazy(() => import("../modules/master/controlMode/pages/ControlModePage"));

// Field Operations Pages
const PartyDealerPage = lazy(() => import("../modules/operations/partyDealer/pages/PartyDealerPage"));
const AttendancePage = lazy(() => import("../modules/operations/attendance/pages/AttendancePage"));
const DayLogPage = lazy(() => import("../modules/operations/dayLog/pages/DayLogPage"));
const VisitPage = lazy(() => import("../modules/operations/visits/pages/VisitPage"));
const ExpensePage = lazy(() => import("../modules/operations/expenses/pages/ExpensePage"));
const ExpenseEntryPage = lazy(() => import("../modules/operations/expenses/pages/ExpenseEntryPage"));
const TourPlanPage = lazy(() => import("../modules/operations/tourPlan/pages/TourPlanPage"));
const TripPage = lazy(() => import("../modules/operations/trips/pages/TripPage"));
const LeaveApplicationPage = lazy(() => import("../modules/operations/leaveApplication/pages/LeaveApplicationPage"));
const LeaveApprovalPage = lazy(() => import("../modules/operations/leaveApplication/pages/LeaveApprovalPage"));
const InquiryPage = lazy(() => import("../modules/operations/inquiry/pages/InquiryPage"));
const QuotationPage = lazy(() => import("../modules/operations/quotation/pages/QuotationPage"));
const OrderPage = lazy(() => import("../modules/operations/orders/pages/OrderPage"));
const ProductListPage = lazy(() => import("../modules/operations/dealerOrder/pages/ProductListPage"));
const ProductCartPage = lazy(() => import("../modules/operations/dealerOrder/pages/ProductCartPage"));
const DealerOrderListPage = lazy(() => import("../modules/operations/dealerOrder/pages/DealerOrderListPage"));

// User Management Pages
const UsersPage = lazy(() => import("../modules/users/users/pages/UsersPage"));
const UserRolesPage = lazy(() => import("../modules/users/roles/pages/UserRolesPage"));
const AuthorizationPage = lazy(() => import("../modules/users/authorization/pages/AuthorizationPage"));

// Reports & Tracking Pages
const LiveLocationPage = lazy(() => import("../modules/reports/liveLocation/pages/LiveLocationPage"));
const MapRoutePage = lazy(() => import("../modules/reports/mapRoute/pages/MapRoutePage"));
const ReportsPage = lazy(() => import("../modules/reports/reports/pages/ReportsPage"));

// Settings & Notifications Pages
const ControlSettingPage = lazy(() => import("../modules/settings/controlsetting/pages/ControlSettingPage"));
const AppSettingsPage = lazy(() => import("../modules/settings/appsettings/pages/AppSettingsPage"));
const NotificationsPage = lazy(() => import("../modules/notifications/pages/NotificationsPage"));
const DashboardComponentPage = lazy(() => import("../modules/master/dashboard/pages/DashboardComponentPage"));
const DashboardDrilldownPage = lazy(() => import("../modules/dashboard/pages/DashboardDrilldownPage"));

const DEDICATED_PAGES: Record<string, React.ReactNode> = {
  "/master/country": <CountryPage />,
  "/master/state": <StatePage />,
  "/master/city": <CityPage />,
  "/master/city-category": <CityCategoryPage />,
  "/master/zone": <ZonePage />,
  "/master/department": <DepartmentPage />,
  "/master/designation": <DesignationPage />,
  "/master/vehicle-type": <VehicleTypePage />,
  "/master/expense-type": <ExpenseTypePage />,
  "/master/product-group": <ProductGroupPage />,
  "/master/product": <ProductPage />,
  "/master/user-category-grade": <UserCategoryGradePage />,
  "/master/media-library": <MediaLibraryPage />,
  "/master/control-mode": <ControlModePage />,
  "/party-dealer": <PartyDealerPage />,
  "/attendance": <AttendancePage />,
  "/day-log": <DayLogPage />,
  "/visits": <VisitPage />,
  "/expenses": <ExpensePage />,
  "/expense-entry": <ExpenseEntryPage />,
  "/tour-plan": <TourPlanPage />,
  "/trips": <TripPage />,
  "/leave-application": <LeaveApplicationPage />,
  "/leave-approval": <LeaveApprovalPage />,
  "/inquiry": <InquiryPage />,
  "/quotation": <QuotationPage />,
  "/orders": <OrderPage />,
  "/dealer-order": <ProductListPage />,
  "/dealer-order/cart": <ProductCartPage />,
  "/dealer-order/list": <DealerOrderListPage />,
  "/users": <UsersPage />,
  "/users/roles": <UserRolesPage />,
  "/users/authorization": <AuthorizationPage />,
  "/reports/live-location": <LiveLocationPage />,
  "/reports/map-route": <MapRoutePage />,
  "/reports": <ReportsPage />,
  "/settings/control-setting": <ControlSettingPage />,
  "/settings/app": <AppSettingsPage />,
  "/notifications": <NotificationsPage />,
  "/master/dashboard-component": <DashboardComponentPage />,
  "/setting/dashboard-component": <DashboardComponentPage />,
  "/setting/dashboard-setting": <DashboardComponentPage />,
  "/dashboard/drilldown": <DashboardDrilldownPage />,
};

const withSuspense = (element: React.ReactNode) => (
  <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading...</div>}>
    {element}
  </Suspense>
);

function DynamicModuleFallback() {
  const { slug = "module" } = useParams();
  return (
    <ModulePage
      key={`/module/${slug}`}
      config={{
        path: `/module/${slug}`,
        title: slug.replace(/-/g, " ").toUpperCase(),
        category: "Module",
        description: "Dynamic menu route.",
        controllers: [slug],
      }}
    />
  );
}

const moduleRoutes = MODULE_REGISTRY.filter((m) => m.path !== "/dashboard").map((m) => ({
  path: m.path,
  element: DEDICATED_PAGES[m.path]
    ? withSuspense(DEDICATED_PAGES[m.path])
    : <ModulePage key={m.path} config={m} />,
}));

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: withSuspense(<LoginPage />) },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/", element: <HomeRedirect /> },
          { path: "/dashboard", element: withSuspense(<DashboardPage />) },
          { path: "/dashboard/drilldown", element: withSuspense(<DashboardDrilldownPage />) },
          { path: "/dashboard/:dashboardSlug", element: withSuspense(<DashboardPage />) },
          { path: "/report/report-template", element: withSuspense(<ReportTemplatePage />) },
          { path: "/report/report-template/:slug", element: withSuspense(<ReportTemplatePage />) },
          { path: "/master/dashboard-component", element: withSuspense(<DashboardComponentPage />) },
          { path: "/setting/dashboard-component", element: withSuspense(<DashboardComponentPage />) },
          { path: "/setting/dashboard-setting", element: withSuspense(<DashboardComponentPage />) },
          { path: "/setting/menu-layout", element: withSuspense(<MenuLayoutPage />) },
          { path: "/control-setting", element: withSuspense(<ControlSettingPage />) },
          ...moduleRoutes,
          { path: "/module/:slug", element: <DynamicModuleFallback /> },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/dashboard" replace />,
  },
]);

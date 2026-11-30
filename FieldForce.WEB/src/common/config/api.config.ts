export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:5017",
  apiPrefix: "/api/v1",
  timeoutMs: 30000,
};

export const API_ENDPOINTS = {
  MENU_GET: "/api/v1/menu/web-menus",
  MENU_MASTER_SEARCH: "/api/v1/menu/web-menus",
  DASHBOARD_COMPONENT_LIST: "/api/Dashboard/component/list",
  DASHBOARD_COMPONENT_FILTER: "/api/Dashboard/filter",
  DASHBOARD_COMPONENT_SAVE: "/api/Dashboard/component/insert-update",
  DASHBOARD_COMPONENT_DELETE: "/api/Dashboard/component/delete",
  DASHBOARD_COMPONENT_GET: "/api/Dashboard/component/get",
  DASHBOARD_COMPONENT_FILTER_SAVE: "/api/Dashboard/filter/insert-update",
  DASHBOARD_COMPONENT_FILTER_DELETE: "/api/Dashboard/filter/delete",
  DASHBOARD_FILTER_LOOKUP_SEARCH: "/api/Dashboard/filter/lookup-source-search",
  DASHBOARD_FILTER_LOOKUP_CODE_SEARCH: "/api/Dashboard/filter/lookup-code-search",
  DASHBOARD_WIDGET_DATA: "/api/Dashboard/get",
  CONTROL_SETTING_SEARCH: "/api/ControlSetting/search",
  FORMULA_LOOKUP_QUERY: "/api/Formula/lookup-query",
  COMMON_EXECUTE_LOOKUP: "/api/Formula/lookup-query",
  COMMON_EXECUTE_FORMULA: "/api/Formula/execute",
  AUTH_USER_MASTER_SEARCH: "/api/UserMaster/search",
};

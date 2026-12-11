import { apiRequest } from "../httpClient";
import { API_ENDPOINTS } from "../../common/config/api.config";
import type { ApiStatusResponse } from "./authService";

export interface WebMenuItem {
  formId: number;
  menuText: string;
  menuDescription?: string;
  navigationUrl?: string;
  parentId: number;
  controller?: string;
  action?: string;
  icon?: string;
  imageSrc?: string;
  displayRank?: number;
  menuLevel?: number;
  menuType?: string;
  allowAdd?: boolean;
  allowView?: boolean;
  allowEdit?: boolean;
  allowDelete?: boolean;
  allowPrint?: boolean;
  children: WebMenuItem[];
}

export const menuService = {
  getWebMenus: (userRoleId: number, isAppReportFlag = 0) =>
    apiRequest<ApiStatusResponse<WebMenuItem[]>>(
      `${API_ENDPOINTS.MENU_GET}?userRoleId=${encodeURIComponent(userRoleId)}&isAppReportFlag=${isAppReportFlag}`
    ),
};

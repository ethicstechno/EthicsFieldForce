import { apiRequest } from "../../../../api/httpClient";
import type { ApiResponse } from "../../../../common/types/api.types";

export interface MenuLayoutItem {
  menuLayoutId: number;
  clientId: number;
  formId: number;
  menuText: string;
  parentId: number;
  displayRank: number;
  isVisible: boolean;
  isFolder: boolean;
  menuType: string;
  navigationUrl: string;
  controller: string;
  action: string;
  menuDescription: string;
  isOverride: boolean;
}

export interface AvailableFormItem {
  formId: number;
  menuText: string;
  navigationUrl: string;
  controller: string;
  action: string;
  menuType: string;
  isApplicableClone: boolean;
}

export interface MenuLayoutSaveNode {
  tempKey: string;
  formId: number;
  menuText: string;
  parentKey: string;
  parentId: number;
  displayRank: number;
  isVisible: boolean;
  isFolder: boolean;
  menuType: string;
}

export const menuLayoutService = {
  getLayout: (clientId = 1) =>
    apiRequest<ApiResponse<MenuLayoutItem[]>>(`/api/MenuLayout/get?clientId=${clientId}`),

  saveLayout: (clientId = 1, nodes: MenuLayoutSaveNode[]) =>
    apiRequest<ApiResponse<unknown>>(`/api/MenuLayout/save?clientId=${clientId}`, {
      method: "POST",
      body: nodes,
    }),

  resetLayout: (clientId = 1) =>
    apiRequest<ApiResponse<unknown>>(`/api/MenuLayout/reset?clientId=${clientId}`, {
      method: "POST",
    }),

  getAvailableForms: () =>
    apiRequest<ApiResponse<AvailableFormItem[]>>(`/api/MenuLayout/forms`),

  checkFormInUse: (formId: number) =>
    apiRequest<ApiResponse<{ isInUse: boolean; reason: string }>>(
      `/api/MenuLayout/checkFormInUse?formId=${formId}`
    ),

  cloneForm: (clientId: number, formId: number, newFormName: string) =>
    apiRequest<ApiResponse<{ newFormId: number; menuText: string }>>(
      `/api/MenuLayout/clone?clientId=${clientId}&formId=${formId}`,
      {
        method: "POST",
        body: { newFormName },
      }
    ),

  deleteForm: (formId: number) =>
    apiRequest<ApiResponse<unknown>>(`/api/MenuLayout/deleteForm?formId=${formId}`, {
      method: "POST",
    }),
};

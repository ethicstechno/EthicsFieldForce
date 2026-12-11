export interface UserRolesItem extends Record<string, unknown> {
  roleId: number;
  roleName?: string;
  isActive?: boolean;
  dataStatus?: string;
  userTypeId?: number;
  defaultDashboardFormId?: number;
  mobileFavoriteMenuIds?: string;
  sourceFormId?: number;
}

export interface UserRoleDetailItem {
  userRoleDetailsId: number;
  userRoleId: number;
  menuText: string;
  parentId: number;
  formId: number;
  allowRights: boolean;
  allowAdd: boolean;
  allowView: boolean;
  allowEdit: boolean;
  allowDelete: boolean;
  menuType: string;
  allowPrint: boolean;
  canAmend?: boolean;
  canViewAllData?: boolean;
  canViewOwnData?: boolean;
  canViewTeamData?: boolean;
  canClone?: boolean;
  canShare?: boolean;
  canImport?: boolean;
  canExport?: boolean;
  canCustomizeColumns?: boolean;
  canCustomizeLayout?: boolean;
  canUploadAttachment?: boolean;
  canDeleteAttachment?: boolean;
  canCreateActivity?: boolean;
  canCreateTask?: boolean;
}

export interface UserRoleDataAccessItem {
  referenceTableId: number;
  referenceRecordId: number;
  recordName: string;
  subLabel?: string;
  hasAccess: boolean;
}

export interface UserRolesRequest extends Record<string, unknown> {
  roleId: number;
  roleName: string;
  isActive: boolean;
  userTypeId: number;
  defaultDashboardFormId: number;
  mobileFavoriteMenuIds?: string;
  sourceFormId?: number;
  userRoleDetails?: UserRoleDetailItem[];
  userRoleDataAccess?: UserRoleDataAccessItem[];
}

export interface UserRolesItem extends Record<string, unknown> {
  roleId: number;
  roleName?: string;
  isActive?: boolean;
  dataStatus?: string;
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
}

export interface UserRolesRequest extends Record<string, unknown> {
  roleId: number;
  roleName: string;
  isActive: boolean;
  userRoleDetails?: UserRoleDetailItem[];
}

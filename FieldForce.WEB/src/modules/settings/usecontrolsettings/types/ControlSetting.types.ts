export interface ControlSettingItem {
  controlSettingMasterId: number;
  controlSettingClientId?: number | null;
  controlSettingRoleId?: number | null;
  formId: number;
  pageName: string;
  tabName?: string | null;
  sectionName: string;
  controlName: string;
  controlType: string;
  fieldName: string;
  fieldCaption: string;
  dataType?: string | null;
  tableName?: string | null;
  formula?: string | null;
  lookupSource?: string | null;
  lookupQuery?: string | null;
  lookupOptions?: string | null;
  lookupValuesJson?: string | null;
  searchCriteria?: string | null;
  redirectFormId?: number | null;
  defaultValue?: string | null;
  maxLength?: number | null;
  displayOrder: number;
  columnWidth: number; // 4 = 1/3 width (3-col), 8 = 2/3, 12 = full width
  isVisible: boolean;
  isEditable: boolean;
  isSortable: boolean;
  isFilterable: boolean;
  isMandatory: boolean;
  mandatoryCondition?: string | null;
  mandatoryMessage?: string | null;
  isUserDefinedField?: boolean;
  isActive: boolean;
}

export interface ControlSettingUserRequest {
  userMasterId: number;
  controlSettingMasterId: number;
  displayOrder: number;
  columnWidth: number;
  isVisible: boolean;
}

export interface ControlSettingRoleRequest {
  userRoleId: number;
  controlSettingMasterId?: number | null;
  controlSettingClientId?: number | null;
  isVisible: boolean;
  isEditable: boolean;
  userId: number;
}

export interface ControlSettingClientRequest {
  controlSettingClientId: number;
  controlSettingMasterId?: number | null;
  formId: number;
  pageName: string;
  tabName?: string | null;
  sectionName: string;
  controlName?: string;
  controlType: string;
  fieldName: string;
  fieldCaption: string;
  dataType?: string | null;
  tableName?: string | null;
  formula?: string | null;
  lookupSource?: string | null;
  lookupQuery?: string | null;
  lookupOptions?: string | null;
  defaultValue?: string | null;
  maxLength?: number | null;
  displayOrder: number;
  columnWidth: number;
  isVisible: boolean;
  isEditable: boolean;
  isMandatory: boolean;
  mandatoryCondition?: string | null;
  mandatoryMessage?: string | null;
  isUserDefinedField: boolean;
  userId: number;
}

export interface LookupSourceOption {
  value: string;
  label: string;
  endpoint: string;
}

export interface HeaderUdfSaveRequest {
  tableName: string;
  keyColumnName: string;
  keyId: number;
  udfColumns: string;
  udfValues: string;
  udfUpdateValues: string;
  userId: number;
}

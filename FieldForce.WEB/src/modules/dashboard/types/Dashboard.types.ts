export interface MenuMasterItem {
    menuMasterId: number;
    parentMenuMasterId: number;
    menuLevel: number;
    formId: number;
    parentFormId: number;
    menuCaption: string;
    navigationUrl: string | null;
    iconFilePath: string | null;
    displayOrder: number;
    isActive: boolean;
    tableName?: string;
    tableAlias?: string;
    isApplicableClone?: boolean | null;
    isApplicableImport?: boolean | null;
    isApplicableExport?: boolean | null;
    isAllowCloneRecord?: boolean | null;
    isHelpEnable?: boolean | null;
}

export interface CategoryMasterItem {
    categoryMasterId: number;
    categoryName: string;
    isActive: boolean;
}

export interface ContinentMasterItem {
    continentName: string;
}


export interface AppSettingsItem extends Record<string, unknown> {
  dynamicPageId: number;
  dynamicPageName?: string;
}

export type AppSettingsRequest = Record<string, unknown>;

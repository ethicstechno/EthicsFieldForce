export type SearchFilterTab = "all" | "records" | "pages";

export interface GlobalSearchResult {
  module: string;
  id: number;
  title: string;
  subtitle?: string | null;
  formId: number;
  pageName: string;
  pageDescription?: string | null;
  navigationPath?: string | null;
}

export interface MenuSearchResult {
  formId: number;
  title: string;
  category: string;
  description?: string;
  path: string;
}

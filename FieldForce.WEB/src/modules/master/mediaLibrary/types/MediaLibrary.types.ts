export interface MediaLibraryItem extends Record<string, unknown> {
  galleryId: number;
  title?: string;
  sourceFormId?: number;
}

export type MediaLibraryRequest = Record<string, unknown>;

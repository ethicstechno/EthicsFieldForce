export interface MediaLibraryItem extends Record<string, unknown> {
  galleryId: number;
  title?: string;
}

export type MediaLibraryRequest = Record<string, unknown>;

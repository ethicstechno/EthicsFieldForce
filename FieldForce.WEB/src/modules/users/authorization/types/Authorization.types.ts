export interface AuthorizationItem extends Record<string, unknown> {
  formId: number;
  documentName?: string;
}

export type AuthorizationRequest = Record<string, unknown>;

export interface ReportsItem extends Record<string, unknown> {
  reportSetupId: number;
  reportName?: string;
}

export type ReportsRequest = Record<string, unknown>;

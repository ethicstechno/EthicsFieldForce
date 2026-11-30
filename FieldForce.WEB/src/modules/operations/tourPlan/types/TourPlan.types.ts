export interface TourPlanItem extends Record<string, unknown> {
  tourPlanId: number;
  accountName?: string;
}

export type TourPlanRequest = Record<string, unknown>;

export interface StateItem extends Record<string, unknown> {
  stateId: number;
  stateName?: string;
  sourceFormId?: number;
}

export type StateRequest = Record<string, unknown>;

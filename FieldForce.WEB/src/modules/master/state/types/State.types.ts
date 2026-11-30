export interface StateItem extends Record<string, unknown> {
  stateId: number;
  stateName?: string;
}

export type StateRequest = Record<string, unknown>;

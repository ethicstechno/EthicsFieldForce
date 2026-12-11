export interface ControlModeItem extends Record<string, unknown> {
  controlModeID: number;
  controlModeName?: string;
  sourceFormId?: number;
}

export type ControlModeRequest = Record<string, unknown>;

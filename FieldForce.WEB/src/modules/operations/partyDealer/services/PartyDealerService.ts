import { apiRequest } from "../../../../api/httpClient";
import type { PartyDealerRequest } from "../types/PartyDealer.types";

export const partyDealerList = (userId = 0) => {
  return apiRequest<unknown>("/api/AccountMaster/GetPartyDealerList", {
    method: "POST",
    body: { userId },
  });
}

export const partyDealerGetById = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/AccountMaster/GetPartyDealerDetails", {
    method: "POST",
    body: { accountMasterId: id, userId },
  });

export const partyDealerInsertUpdate = (payload: PartyDealerRequest) =>
  apiRequest<unknown>("/api/AccountMaster/PartyDealerInsertUpdate", {
    method: "POST",
    body: payload,
  });

export const partyDealerDelete = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/AccountMaster/PartyDealerDelete", {
    method: "POST",
    body: { accountMasterId: id, userId },
  });

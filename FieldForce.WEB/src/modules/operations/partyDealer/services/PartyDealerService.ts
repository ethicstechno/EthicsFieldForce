import { apiRequest } from "../../../../api/httpClient";
import type { PartyDealerRequest } from "../types/PartyDealer.types";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
export const partyDealerList = (userId = 0, sourceFormId = 0) => {
  return apiRequest<unknown>(API_ENDPOINTS.PARTY_DEALER_LIST, {
    method: "POST",
    body: { userId, sourceFormId },
  });
}

export const partyDealerGetById = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.PARTY_DEALER_DETAILS, {
    method: "POST",
    body: { accountMasterId: id, userId },
  });

export const partyDealerInsertUpdate = (payload: PartyDealerRequest) =>
  apiRequest<unknown>(API_ENDPOINTS.PARTY_DEALER_SAVE, {
    method: "POST",
    body: payload,
  });

export const partyDealerDelete = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.PARTY_DEALER_DELETE, {
    method: "POST",
    body: { accountMasterId: id, userId },
  });

export interface AccountMasterContact {
  accountMasterContactId: number;
  accountMasterId: number;
  isPrimary: boolean;
  contactName: string;
  roleDesignation?: string;
  department?: string;
  phone?: string;
  phone2?: string;
  email?: string;
  email2?: string;
  contactDate?: string;
  isActive?: boolean;
}

export const getPartyContacts = async (accountMasterId: number): Promise<AccountMasterContact[]> => {
  if (!accountMasterId || accountMasterId <= 0) return [];
  try {
    const res = await apiRequest<{ code?: number; data?: AccountMasterContact[] }>(
      `${API_ENDPOINTS.PARTY_DEALER_CONTACTS_GET}/${accountMasterId}`
    );
    return Array.isArray(res?.data) ? res.data : [];
  } catch {
    return [];
  }
};

export const savePartyContacts = (
  accountMasterId: number,
  contacts: AccountMasterContact[],
  userId = 0
) =>
  apiRequest<{ code?: number; message?: string }>(API_ENDPOINTS.PARTY_DEALER_CONTACTS_SAVE, {
    method: "POST",
    body: { accountMasterId, userId, contacts },
  });

export const quickAddPartyContact = async (payload: {
  accountMasterId: number;
  contactName: string;
  phone?: string;
  email?: string;
  userId?: number;
}): Promise<AccountMasterContact | null> => {
  if (!payload.accountMasterId || !payload.contactName.trim()) return null;
  try {
    const res = await apiRequest<{ code?: number; data?: AccountMasterContact | null }>(
      API_ENDPOINTS.PARTY_DEALER_CONTACT_QUICK_ADD,
      {
        method: "POST",
        body: payload,
      }
    );
    return res?.data ?? null;
  } catch {
    return null;
  }
};

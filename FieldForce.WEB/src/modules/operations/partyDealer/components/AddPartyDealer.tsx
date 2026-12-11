import { useState, useEffect, type FormEvent } from "react";
import FormPageLayout from "../../../../common/components/forms/FormPageLayout";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import ContactsGrid from "../../../../common/components/forms/ContactsGrid";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { buildUdfSqlPayload, loadHeaderUdfValues, saveHeaderUdfValues } from "../../../../common/utils/udfValueConvert";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import { useAuth } from "../../../../common/hooks/useAuth";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import {
  getPartyContacts,
  partyDealerGetById,
  partyDealerInsertUpdate,
  savePartyContacts,
  type AccountMasterContact,
} from "../services/PartyDealerService";

interface AddPartyDealerProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  selectedRow?: Record<string, unknown> | null;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  isViewMode?: boolean;
  canEdit?: boolean;
  onSwitchToEdit?: () => void;
  addSettings?: ControlSettingItem[];
  sourceFormId?: number;
}

const DEFAULT_FORM: Record<string, unknown> = {
  accountMasterId: 0,
  accountName: "",
  contactPersonName: "",
  phoneNo: "",
  email: "",
  address: "",
  isActive: true,
  latitude: 0,
  longitude: 0,
  location: "",
};

const FALLBACK_FIELDS: FieldDefinition[] = [{ "name": "accountName", "label": "Party / Dealer Name", "type": "text", "required": true }, { "name": "contactPersonName", "label": "Contact Person", "type": "text" }, { "name": "phoneNo", "label": "Phone No", "type": "text" }, { "name": "email", "label": "Email", "type": "text" }, { "name": "address", "label": "Address", "type": "textarea" }];

export default function AddPartyDealer({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  canEdit = false,
  onSwitchToEdit,
  addSettings = [],
  sourceFormId = 204,
}: AddPartyDealerProps) {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [contacts, setContacts] = useState<AccountMasterContact[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      setFormData({
        ...DEFAULT_FORM,
        handledByUserId: userId || 0,
      });
      setContacts([]);
      if (typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = Number(pos.coords.latitude.toFixed(6));
            const lng = Number(pos.coords.longitude.toFixed(6));
            setFormData((prev) => ({
              ...prev,
              latitude: prev.latitude || lat,
              longitude: prev.longitude || lng,
              location: prev.location || `${lat}, ${lng}`,
            }));
          },
          () => {
            // Ignore geolocation permission/timeout errors
          },
          { timeout: 5000 }
        );
      }
      return;
    }
    if (selectedRow) {
      setFormData({ ...selectedRow });
    }
    setLoading(true);
    Promise.all([
      partyDealerGetById(recordIdToEdit, userId),
      loadHeaderUdfValues({
        tableName: "AccountMaster",
        keyColumnName: "AccountMasterId",
        keyId: recordIdToEdit,
        settings: addSettings,
      }),
      getPartyContacts(recordIdToEdit),
    ])
      .then(([res, udfValues, contactList]) => {
        setContacts(Array.isArray(contactList) ? contactList : []);
        if (Array.isArray(res) && res.length > 0 && typeof res[0] === "object" && res[0] !== null) {
          setFormData({ ...(res[0] as Record<string, unknown>), ...udfValues });
        } else if (res && typeof res === "object" && "data" in res) {
          const payload = (res as { data?: unknown }).data;
          if (payload && typeof payload === "object") {
            setFormData({ ...(payload as Record<string, unknown>), ...udfValues });
          }
        } else if (res && typeof res === "object") {
          setFormData({ ...(res as Record<string, unknown>), ...udfValues });
        }
      })
      .catch(() => {
        if (!selectedRow) onSaveError("Failed to load Party / Dealer details");
      })
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, selectedRow, userId, addSettings, onSaveError]);

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;
    if (addSettings.length > 0) {
      const check = validateUdfForm(formData, addSettings);
      if (!check.isValid) {
        onSaveError(check.firstError || "Please fill required fields");
        return;
      }
    }
    setSaving(true);
    try {
      const toNum = (v: unknown) => {
        if (v === "" || v === null || v === undefined) return 0;
        const n = Number(v);
        return Number.isNaN(n) ? 0 : n;
      };
      const normalizedForm: Record<string, unknown> = {
        ...formData,
        categoryMasterId: toNum(formData.categoryMasterId),
        cityId: toNum(formData.cityId),
        ddmRegionId: toNum(formData.ddmRegionId),
        ddmIndustryTypeId: toNum(formData.ddmIndustryTypeId),
        ddmReferenceSourceId: toNum(formData.ddmReferenceSourceId),
        handledByUserId: toNum(formData.handledByUserId) || userId || 0,
        remakrs: formData.remarks ?? formData.remakrs ?? "",
        remarks: formData.remarks ?? formData.remakrs ?? "",
        isActive: formData.isActive !== undefined ? Boolean(formData.isActive) : true,
        sourceFormId: sourceFormId > 0 ? sourceFormId : 204,
      };
      const udfPayload = buildUdfSqlPayload(addSettings, normalizedForm);
      const submitBody = udfPayload.hasUdf ? { ...normalizedForm, ...udfPayload, userId } : { ...normalizedForm, userId };
      const raw = await partyDealerInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
        data?: unknown;
      };
      if (res.code === 200 || res.success === true) {
        const savedId = Number(
          (res.data && typeof res.data === "object"
            ? (res.data as Record<string, unknown>).accountMasterId ??
            (res.data as Record<string, unknown>).accountMasterID
            : res.data) ??
          formData.accountMasterId ??
          recordIdToEdit ??
          0
        );
        if (savedId > 0) {
          await saveHeaderUdfValues({
            tableName: "AccountMaster",
            keyColumnName: "AccountMasterId",
            keyId: savedId,
            settings: addSettings,
            formData,
            userId,
          });
          const typedName = String(formData.contactPersonName ?? "").trim();
          let contactsToSave = contacts.filter((c) => c.contactName.trim().length > 0);
          if (
            typedName &&
            !contactsToSave.some((c) => c.contactName.trim().toLowerCase() === typedName.toLowerCase())
          ) {
            contactsToSave = [
              ...contactsToSave,
              {
                accountMasterContactId: 0,
                accountMasterId: savedId,
                isPrimary: contactsToSave.length === 0,
                contactName: typedName,
                phone: String(formData.contactPersonPhoneNo ?? ""),
                email: String(formData.contactPersonEmail ?? ""),
                isActive: true,
              },
            ];
          }
          if (contactsToSave.length > 0) {
            await savePartyContacts(savedId, contactsToSave, userId);
          }
        }
        onSaveSuccess(res.message || res.returnMessage || "Party / Dealer saved successfully");
      } else {
        onSaveError(res.message || res.returnMessage || "Failed to save Party / Dealer");
      }
    } catch {
      onSaveError("Failed to save Party / Dealer");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Party / Dealer" : recordIdToEdit ? "Edit Party / Dealer" : "Add Party / Dealer";

  return (
    <FormPageLayout
      isOpen={isOpen}
      title={title}
      onClose={onClose}
      formId="add-partyDealer-form"
      isViewMode={isViewMode}
      canEdit={canEdit}
      onEdit={onSwitchToEdit}
      loading={loading}
      saving={saving}
    >
      <form id="add-partyDealer-form" onSubmit={handleSubmit} className="space-y-2">
        {addSettings.length > 0 ? (
          <DynamicFormLayout
            settings={addSettings}
            formData={formData}
            isViewMode={isViewMode}
            onChange={handleFieldChange}
            externalContacts={contacts}
            onContactAdded={(newContact) => {
              setContacts((prev) => {
                const exists = prev.some(
                  (c) => c.contactName.trim().toLowerCase() === newContact.contactName.trim().toLowerCase()
                );
                return exists ? prev : [...prev, newContact];
              });
            }}
            extraTabs={[
              {
                label: "Contacts",
                badge: contacts.length,
                content: (
                  <ContactsGrid
                    accountMasterId={Number(formData.accountMasterId ?? recordIdToEdit ?? 0)}
                    contacts={contacts}
                    disabled={isViewMode}
                    onChange={(next) => {
                      setContacts(next);
                      const primary = next.find((c) => c.isPrimary) ?? next[0];
                      if (primary && primary.contactName.trim()) {
                        setFormData((prev) => ({
                          ...prev,
                          contactPersonName: primary.contactName,
                          contactPersonPhoneNo: primary.phone || prev.contactPersonPhoneNo || "",
                          contactPersonEmail: primary.email || prev.contactPersonEmail || "",
                        }));
                      }
                    }}
                  />
                ),
              },
            ]}
          />
        ) : (
          <FormAccordionSection title="General Information" defaultOpen={true}>
            {FALLBACK_FIELDS.map((field) => (
              <DynamicFormField
                key={field.name}
                field={field}
                value={formData[field.name]}
                disabled={isViewMode}
                onChange={handleFieldChange}
              />
            ))}
          </FormAccordionSection>
        )}
      </form>
    </FormPageLayout>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faChevronDown, faPlus, faSave } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../OffCanvas";
import {
  getPartyContacts,
  savePartyContacts,
  type AccountMasterContact,
} from "../../../modules/operations/partyDealer/services/PartyDealerService";

interface CreatableContactSelectProps {
  accountMasterId: number;
  value: string;
  disabled?: boolean;
  placeholder?: string;
  userId?: number;
  externalContacts?: AccountMasterContact[];
  onSelectContact: (name: string, contact?: AccountMasterContact | null) => void;
  onContactAdded?: (contact: AccountMasterContact) => void;
}

export default function CreatableContactSelect({
  accountMasterId,
  value,
  disabled = false,
  placeholder = "Type or select contact person",
  userId = 0,
  externalContacts,
  onSelectContact,
  onContactAdded,
}: CreatableContactSelectProps) {
  const [contacts, setContacts] = useState<AccountMasterContact[]>([]);
  const [open, setOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerError, setDrawerError] = useState("");
  const [draft, setDraft] = useState<AccountMasterContact>({
    accountMasterContactId: 0,
    accountMasterId: accountMasterId || 0,
    isPrimary: false,
    contactName: "",
    roleDesignation: "",
    department: "",
    phone: "",
    phone2: "",
    email: "",
    email2: "",
    contactDate: "",
    isActive: true,
  });
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 220 });
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedContactId(null);
    if (externalContacts) {
      setContacts(externalContacts);
      return;
    }
    if (!accountMasterId || accountMasterId <= 0) {
      setContacts([]);
      return;
    }
    let cancelled = false;
    void getPartyContacts(accountMasterId).then((list) => {
      if (!cancelled) setContacts(list);
    });
    return () => {
      cancelled = true;
    };
  }, [accountMasterId, externalContacts]);

  useEffect(() => {
    if (!open) return;
    const updatePos = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      setMenuPos({
        top: rect.bottom + 4,
        left: Math.max(8, rect.left),
        width: rect.width,
      });
    };
    updatePos();
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(target) &&
        (!dropdownRef.current || !dropdownRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("resize", updatePos);
    window.addEventListener("scroll", updatePos, true);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("resize", updatePos);
      window.removeEventListener("scroll", updatePos, true);
    };
  }, [open]);

  const query = (value || "").trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!isFiltering || !query) return contacts;
    return contacts.filter((c) => c.contactName.toLowerCase().includes(query));
  }, [contacts, query, isFiltering]);

  const exactMatch = useMemo(
    () => contacts.some((c) => c.contactName.trim().toLowerCase() === query),
    [contacts, query]
  );

  const openAddDrawer = (initialName = "") => {
    setOpen(false);
    setDrawerError("");
    setDraft({
      accountMasterContactId: 0,
      accountMasterId: accountMasterId || 0,
      isPrimary: contacts.length === 0,
      contactName: initialName.trim(),
      roleDesignation: "",
      department: "",
      phone: "",
      phone2: "",
      email: "",
      email2: "",
      contactDate: "",
      isActive: true,
    });
    setDrawerOpen(true);
  };

  const handleSaveDrawerContact = async () => {
    const cleanName = draft.contactName.trim();
    if (!cleanName) {
      setDrawerError("Contact Name is required.");
      return;
    }
    setDrawerError("");

    const newRow: AccountMasterContact = {
      ...draft,
      accountMasterContactId: 0,
      accountMasterId: accountMasterId || 0,
      contactName: cleanName,
      isActive: true,
    };

    const updatedList = newRow.isPrimary
      ? [...contacts.map((c) => ({ ...c, isPrimary: false })), newRow]
      : [...contacts, newRow];

    if (accountMasterId > 0) {
      setAdding(true);
      const res = await savePartyContacts(accountMasterId, updatedList, userId);
      if (res.code !== 200) {
        setAdding(false);
        setDrawerError(res.message || "Failed to save contact.");
        return;
      }
      const refreshed = await getPartyContacts(accountMasterId);
      setAdding(false);
      setContacts(refreshed);
      const matched =
        refreshed.find((c) => c.contactName.trim().toLowerCase() === cleanName.toLowerCase()) ||
        newRow;
      setSelectedContactId(matched.accountMasterContactId || null);
      onContactAdded?.(matched);
      onSelectContact(matched.contactName, matched);
      setDrawerOpen(false);
      return;
    }

    setContacts(updatedList);
    onContactAdded?.(newRow);
    onSelectContact(cleanName, newRow);
    setDrawerOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative flex items-center gap-1">
        <div className="relative flex-1 flex items-center">
          <input
            type="text"
            disabled={disabled}
            value={value ?? ""}
            placeholder={placeholder}
            onFocus={() => {
              if (!disabled) {
                setIsFiltering(false);
                setOpen(true);
              }
            }}
            onChange={(e) => {
              setIsFiltering(true);
              setSelectedContactId(null);
              onSelectContact(e.target.value, null);
              if (!open) setOpen(true);
            }}
            className="w-full px-3 pr-8 py-1.5 rounded-lg border text-[13px] bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200 border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600 focus:border-primary focus:outline-none transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (!disabled) {
                setIsFiltering(false);
                setOpen((o) => !o);
              }
            }}
            className="absolute right-2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 disabled:opacity-50"
            tabIndex={-1}
          >
            <FontAwesomeIcon icon={faChevronDown} className="text-[10px]" />
          </button>
        </div>
        {!disabled && (
          <button
            type="button"
            title="Add New Contact"
            onClick={() => openAddDrawer(value || "")}
            className="h-[34px] px-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-primary hover:bg-primary/5 hover:border-primary/40 transition-colors flex items-center justify-center shrink-0 shadow-sm"
          >
            <FontAwesomeIcon icon={faPlus} className="text-xs" />
          </button>
        )}
      </div>

      {open &&
        !disabled &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
            className="fixed z-[9998] bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl max-h-60 overflow-y-auto py-1"
          >
            {(() => {
              const hasIdMatch =
                selectedContactId !== null &&
                filtered.some((item) => item.accountMasterContactId === selectedContactId);
              const firstNameMatchIdx = filtered.findIndex(
                (item) => item.contactName.trim().toLowerCase() === query
              );
              return filtered.map((c, idx) => {
                const selected = hasIdMatch
                  ? c.accountMasterContactId === selectedContactId
                  : idx === firstNameMatchIdx;
                return (
                  <button
                    key={`${c.accountMasterContactId || c.contactName}_${idx}`}
                    type="button"
                    onClick={() => {
                      setIsFiltering(false);
                      setSelectedContactId(c.accountMasterContactId || null);
                      onSelectContact(c.contactName, c);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition ${
                      selected ? "bg-primary/5 text-primary font-semibold" : "text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate">{c.contactName}</div>
                      {(c.phone || c.roleDesignation) && (
                        <div className="text-[10px] text-slate-400 truncate">
                          {[c.roleDesignation, c.phone].filter(Boolean).join(" • ")}
                        </div>
                      )}
                    </div>
                    {selected && <FontAwesomeIcon icon={faCheck} className="text-[10px] shrink-0" />}
                  </button>
                );
              });
            })()}

            {query && !exactMatch && (
              <button
                type="button"
                disabled={adding}
                onClick={() => openAddDrawer(value || "")}
                className="w-full px-3 py-2 text-left text-xs font-semibold text-primary hover:bg-primary/5 flex items-center gap-1.5 border-t border-slate-100 dark:border-slate-800"
              >
                <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
                <span>{`Add "${value.trim()}"`}</span>
              </button>
            )}

            {filtered.length === 0 && !query && (
              <div className="px-3 py-2 text-xs text-slate-400 flex items-center justify-between gap-2">
                <span>{accountMasterId > 0 ? "No contacts found." : "Select a Party first or add."}</span>
                <button
                  type="button"
                  onClick={() => openAddDrawer("")}
                  className="text-primary font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
                  Add
                </button>
              </div>
            )}
          </div>,
          document.body
        )}

      <OffCanvas
        isOpen={drawerOpen}
        onClose={() => !adding && setDrawerOpen(false)}
        title="Add Contact Person"
        subtitle="Add a new contact to this Party / Dealer"
        widthClass="max-w-lg"
        footer={
          <>
            <button
              type="button"
              disabled={adding}
              onClick={() => setDrawerOpen(false)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 text-xs font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={adding}
              onClick={() => void handleSaveDrawerContact()}
              className="px-3.5 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 disabled:opacity-60 inline-flex items-center gap-1.5"
            >
              <FontAwesomeIcon icon={faSave} className="text-xs" />
              <span>{adding ? "Saving..." : "Save Contact"}</span>
            </button>
          </>
        }
      >
        <div className="p-2 space-y-3">
          {drawerError && (
            <div className="px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-300">
              {drawerError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={draft.contactName}
                onChange={(e) => setDraft((d) => ({ ...d, contactName: e.target.value }))}
                placeholder="Enter contact person name"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-gray-800 dark:text-slate-200 focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                Role / Designation
              </label>
              <input
                type="text"
                value={draft.roleDesignation ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, roleDesignation: e.target.value }))}
                placeholder="e.g. Purchase Manager"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-gray-800 dark:text-slate-200 focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                Department
              </label>
              <input
                type="text"
                value={draft.department ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, department: e.target.value }))}
                placeholder="e.g. Sales"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-gray-800 dark:text-slate-200 focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                Phone
              </label>
              <input
                type="text"
                value={draft.phone ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                placeholder="Primary phone"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-gray-800 dark:text-slate-200 focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                Phone 2
              </label>
              <input
                type="text"
                value={draft.phone2 ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, phone2: e.target.value }))}
                placeholder="Alternate phone"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-gray-800 dark:text-slate-200 focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                Email
              </label>
              <input
                type="email"
                value={draft.email ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
                placeholder="Primary email"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-gray-800 dark:text-slate-200 focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                Email 2
              </label>
              <input
                type="email"
                value={draft.email2 ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, email2: e.target.value }))}
                placeholder="Alternate email"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-gray-800 dark:text-slate-200 focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={draft.contactDate ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, contactDate: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-gray-800 dark:text-slate-200 focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center pt-5">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={draft.isPrimary}
                  onChange={(e) => setDraft((d) => ({ ...d, isPrimary: e.target.checked }))}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span>Set as Primary Contact</span>
              </label>
            </div>
          </div>
        </div>
      </OffCanvas>
    </div>
  );
}

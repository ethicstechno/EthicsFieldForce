import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faTrash } from "@fortawesome/free-solid-svg-icons";
import type { AccountMasterContact } from "../../../modules/operations/partyDealer/services/PartyDealerService";

interface ContactsGridProps {
  accountMasterId: number;
  contacts: AccountMasterContact[];
  disabled?: boolean;
  onChange: (next: AccountMasterContact[]) => void;
}

export default function ContactsGrid({
  accountMasterId,
  contacts,
  disabled = false,
  onChange,
}: ContactsGridProps) {
  const handleAddRow = () => {
    const hasPrimary = contacts.some((c) => c.isPrimary);
    onChange([
      ...contacts,
      {
        accountMasterContactId: 0,
        accountMasterId,
        isPrimary: !hasPrimary,
        contactName: "",
        roleDesignation: "",
        department: "",
        phone: "",
        phone2: "",
        email: "",
        email2: "",
        contactDate: "",
        isActive: true,
      },
    ]);
  };

  const handleSetPrimary = (idx: number) => {
    onChange(
      contacts.map((c, i) => ({
        ...c,
        isPrimary: i === idx,
      }))
    );
  };

  const handleFieldChange = (idx: number, key: keyof AccountMasterContact, val: string) => {
    onChange(
      contacts.map((c, i) => (i === idx ? { ...c, [key]: val } : c))
    );
  };

  const handleDelete = (idx: number) => {
    const remaining = contacts.filter((_, i) => i !== idx);
    if (remaining.length > 0 && !remaining.some((c) => c.isPrimary)) {
      remaining[0] = { ...remaining[0], isPrimary: true };
    }
    onChange(remaining);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-line dark:border-slate-800 shadow-xs overflow-hidden">
      <div className="px-4 py-2.5 border-b border-line/70 dark:border-slate-800 flex items-center justify-between">
        <span className="text-xs font-bold text-primary dark:text-sky-400">Contacts Grid</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[960px]">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/70 text-[11px] font-semibold text-slate-600 dark:text-slate-300 border-b border-line dark:border-slate-800">
              <th className="px-3 py-2 text-center w-20">Is Primary</th>
              <th className="px-2 py-2 text-left">
                Name <span className="text-rose-500">*</span>
              </th>
              <th className="px-2 py-2 text-left">Role / Designation</th>
              <th className="px-2 py-2 text-left">Department</th>
              <th className="px-2 py-2 text-left">Phone</th>
              <th className="px-2 py-2 text-left">Phone 2</th>
              <th className="px-2 py-2 text-left">Email</th>
              <th className="px-2 py-2 text-left">Email 2</th>
              <th className="px-2 py-2 text-left w-32">Date</th>
              <th className="px-2 py-2 w-10" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {contacts.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-6 text-center text-xs text-slate-400">
                  No contacts added yet. Click &ldquo;+ Add Row&rdquo; to add a contact.
                </td>
              </tr>
            ) : (
              contacts.map((row, idx) => (
                <tr key={row.accountMasterContactId || `new_${idx}`} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <td className="px-3 py-2 text-center">
                    <input
                      type="radio"
                      name="primary_party_contact"
                      checked={Boolean(row.isPrimary)}
                      disabled={disabled}
                      onChange={() => handleSetPrimary(idx)}
                      className="w-4 h-4 accent-primary cursor-pointer"
                      title="Set as Primary Contact (only one allowed)"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      disabled={disabled}
                      value={row.contactName}
                      onChange={(e) => handleFieldChange(idx, "contactName", e.target.value)}
                      placeholder="Name"
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      disabled={disabled}
                      value={row.roleDesignation ?? ""}
                      onChange={(e) => handleFieldChange(idx, "roleDesignation", e.target.value)}
                      placeholder="Role / Designation"
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      disabled={disabled}
                      value={row.department ?? ""}
                      onChange={(e) => handleFieldChange(idx, "department", e.target.value)}
                      placeholder="Department"
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      disabled={disabled}
                      value={row.phone ?? ""}
                      onChange={(e) => handleFieldChange(idx, "phone", e.target.value)}
                      placeholder="Phone"
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      disabled={disabled}
                      value={row.phone2 ?? ""}
                      onChange={(e) => handleFieldChange(idx, "phone2", e.target.value)}
                      placeholder="Phone 2"
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="email"
                      disabled={disabled}
                      value={row.email ?? ""}
                      onChange={(e) => handleFieldChange(idx, "email", e.target.value)}
                      placeholder="Email"
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="email"
                      disabled={disabled}
                      value={row.email2 ?? ""}
                      onChange={(e) => handleFieldChange(idx, "email2", e.target.value)}
                      placeholder="Email 2"
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="date"
                      disabled={disabled}
                      value={row.contactDate ? String(row.contactDate).slice(0, 10) : ""}
                      onChange={(e) => handleFieldChange(idx, "contactDate", e.target.value)}
                      className="w-full h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    {!disabled && (
                      <button
                        type="button"
                        onClick={() => handleDelete(idx)}
                        className="w-7 h-7 rounded-md text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center transition"
                        title="Remove contact"
                      >
                        <FontAwesomeIcon icon={faTrash} className="text-[11px]" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!disabled && (
        <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={handleAddRow}
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1.5"
          >
            <FontAwesomeIcon icon={faPlus} className="text-[11px]" />
            <span>Add Row</span>
          </button>
        </div>
      )}
    </div>
  );
}

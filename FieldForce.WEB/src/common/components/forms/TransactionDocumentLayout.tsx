import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronDown,
  faChevronLeft,
  faChevronUp,
  faPenToSquare,
  faSave,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import DynamicFormLayout from "./DynamicFormLayout";
import { useDynamicFormTitle } from "../../hooks/usePageParams";
import type { ControlSettingItem } from "../../../modules/settings/usecontrolsettings/types/ControlSetting.types";

interface TransactionDocumentLayoutProps {
  title: string;
  formId: string;
  onBack: () => void;
  onSubmit: (e: FormEvent) => void;
  saving: boolean;
  loading: boolean;
  isViewMode: boolean;
  isEdit: boolean;
  canEdit?: boolean;
  onEdit?: () => void;
  addSettings: ControlSettingItem[];
  formData: Record<string, unknown>;
  onFieldChange: (name: string, value: unknown) => void;
  summaryParty?: string;
  summaryDocNo?: string;
  summaryDate?: string;
  summaryContact?: string;
  summaryStatus?: string;
  itemCount: number;
  totalQty: number;
  totalAmount: number;
  fallbackBasicInfo: ReactNode;
  productSection: ReactNode;
}

const isHeaderSection = (name: string) =>
  name.toLowerCase().includes("header");

const isAttachmentSection = (name: string) => {
  const lower = name.toLowerCase();
  return lower.includes("media") || lower.includes("attachment");
};

const isBasicInfoSection = (name: string) =>
  !isHeaderSection(name) && !isAttachmentSection(name);

export default function TransactionDocumentLayout({
  title,
  formId,
  onBack,
  onSubmit,
  saving,
  loading,
  isViewMode,
  isEdit,
  canEdit = false,
  onEdit,
  addSettings,
  formData,
  onFieldChange,
  summaryParty,
  summaryDocNo,
  summaryDate,
  summaryContact,
  summaryStatus,
  itemCount,
  totalQty,
  totalAmount,
  fallbackBasicInfo,
  productSection,
}: TransactionDocumentLayoutProps) {
  const displayTitle = useDynamicFormTitle(title);
  const [headerExpanded, setHeaderExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<"basic" | "products" | "attachments">("basic");

  const hasHeaderFields = useMemo(
    () => addSettings.some((s) => s.isVisible && isHeaderSection(s.sectionName || "")),
    [addSettings]
  );

  const hasAttachmentFields = useMemo(
    () => addSettings.some((s) => s.isVisible && isAttachmentSection(s.sectionName || "")),
    [addSettings]
  );

  const basicInfoSectionCount = useMemo(() => {
    const names = new Set(
      addSettings
        .filter((s) => s.isVisible && isBasicInfoSection(s.sectionName || "General Information"))
        .map((s) => s.sectionName || "General Information")
    );
    return names.size;
  }, [addSettings]);

  const currentTab =
    activeTab === "attachments" && !hasAttachmentFields ? "basic" : activeTab;

  return (
    <div className="space-y-2">
      {/* Top Action Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-line dark:border-slate-800 p-2 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="h-7 w-7 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-xs text-gray-600 dark:text-slate-300 transition"
            title="Back to list"
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          <h1 className="text-base sm:text-lg font-bold text-secondary dark:text-white tracking-tight">
            {displayTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {isViewMode && canEdit && onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition"
              title="Edit"
            >
              <FontAwesomeIcon icon={faPenToSquare} />
              <span>Edit</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="px-3.5 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            {isViewMode ? "Back" : "Cancel"}
          </button>
          {!isViewMode && (
            <button
              type="submit"
              form={formId}
              disabled={saving || loading}
              className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 shadow-sm"
            >
              <FontAwesomeIcon icon={saving ? faSpinner : faSave} spin={saving} />
              <span>{saving ? "Saving..." : isEdit ? "Update" : "Save"}</span>
            </button>
          )}
        </div>
      </div>

      <form id={formId} onSubmit={onSubmit} className="space-y-2">
        {/* Unified Document Card: Summary + Header Details + Tabs + Content */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-line dark:border-slate-800 shadow-sm">
          <div className="px-4 py-2.5 bg-slate-50/70 dark:bg-slate-800/40 rounded-t-xl border-b border-line/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
              <div>
                <div className="text-[10px] font-medium text-secondary-sub">Party / Account</div>
                <div className="text-xs font-bold text-gray-800 dark:text-slate-100">
                  {summaryParty || "—"}
                </div>
              </div>
              <div className="h-6 w-px bg-line dark:bg-slate-700 hidden sm:block" />
              <div>
                <div className="text-[10px] font-medium text-secondary-sub">Doc No</div>
                <div className="text-xs font-bold text-gray-800 dark:text-slate-100">
                  {summaryDocNo || "New"}
                </div>
              </div>
              <div className="h-6 w-px bg-line dark:bg-slate-700 hidden sm:block" />
              <div>
                <div className="text-[10px] font-medium text-secondary-sub">Date</div>
                <div className="text-xs font-bold text-gray-800 dark:text-slate-100">
                  {summaryDate || "—"}
                </div>
              </div>
              {summaryContact && (
                <>
                  <div className="h-6 w-px bg-line dark:bg-slate-700 hidden md:block" />
                  <div className="hidden md:block">
                    <div className="text-[10px] font-medium text-secondary-sub">Contact Person</div>
                    <div className="text-xs font-bold text-gray-800 dark:text-slate-100">
                      {summaryContact}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              {summaryStatus && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
                  {summaryStatus}
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
                Qty: {totalQty.toFixed(2)}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20">
                Amt: {totalAmount.toFixed(2)}
              </span>
              {hasHeaderFields && (
                <button
                  type="button"
                  onClick={() => setHeaderExpanded((p) => !p)}
                  className="h-7 w-7 rounded-full border border-line dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-[11px] text-gray-500"
                  title={headerExpanded ? "Collapse header details" : "Expand header details"}
                >
                  <FontAwesomeIcon icon={headerExpanded ? faChevronUp : faChevronDown} />
                </button>
              )}
            </div>
          </div>

          {hasHeaderFields && headerExpanded && (
            <div className="p-4 pb-2">
              {loading ? (
                <div className="py-6 text-center text-xs text-secondary-sub">Loading...</div>
              ) : (
                <DynamicFormLayout
                  settings={addSettings}
                  formData={formData}
                  onChange={onFieldChange}
                  isViewMode={isViewMode}
                  sectionFilter={isHeaderSection}
                  hideAccordion={true}
                />
              )}
            </div>
          )}

          {/* Document Tabs (Basic Info | Product / Item | Attachments) */}
          <div className="border-b border-primary/80 dark:border-sky-500/70">
            <div className="-mb-px px-3 sm:px-6 pt-2 flex items-end gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: "basic", label: "Basic Info" },
                  { id: "products", label: "Product / Item", count: itemCount },
                  ...(hasAttachmentFields ? [{ id: "attachments", label: "Attachments" }] : []),
                ] as Array<{ id: "basic" | "products" | "attachments"; label: string; count?: number }>
              ).map((tab) => {
                const isActive = currentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative shrink-0 whitespace-nowrap px-3 sm:px-4 py-2 text-xs rounded-t-xl inline-flex items-center gap-1.5 transition ${isActive
                      ? "bg-white dark:bg-slate-900 text-gray-900 dark:text-white font-bold border-t border-l border-r border-primary/80 dark:border-sky-500/70 pb-[9px] z-10"
                      : "bg-transparent text-gray-600 dark:text-slate-300 font-semibold border-t border-l border-r border-transparent hover:text-primary"
                      }`}
                  >
                  {isActive && (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-[10px] bottom-0 w-[10px] h-[10px] rounded-br-[10px] border-b border-r border-primary/80 dark:border-sky-500/70 shadow-[3px_3px_0_0_#ffffff] dark:shadow-[3px_3px_0_0_#0f172a]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-[10px] bottom-0 w-[10px] h-[10px] rounded-bl-[10px] border-b border-l border-primary/80 dark:border-sky-500/70 shadow-[-3px_3px_0_0_#ffffff] dark:shadow-[-3px_3px_0_0_#0f172a]"
                      />
                    </>
                  )}
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-primary/10 text-primary font-semibold">
                      {tab.count}
                    </span>
                  )}
                </button>
                );
              })}
            </div>
          </div>

          <div className="p-4">
            {loading ? (
              <div className="py-10 text-center text-xs text-secondary-sub">Loading...</div>
            ) : currentTab === "basic" ? (
              addSettings.length > 0 ? (
                <DynamicFormLayout
                  settings={addSettings}
                  formData={formData}
                  onChange={onFieldChange}
                  isViewMode={isViewMode}
                  sectionFilter={isBasicInfoSection}
                  sectionGridClass={
                    basicInfoSectionCount > 1
                      ? "grid grid-cols-1 lg:grid-cols-2 gap-4 items-start"
                      : "space-y-2"
                  }
                />
              ) : (
                fallbackBasicInfo
              )
            ) : currentTab === "products" ? (
              productSection
            ) : (
              <DynamicFormLayout
                settings={addSettings}
                formData={formData}
                onChange={onFieldChange}
                isViewMode={isViewMode}
                sectionFilter={isAttachmentSection}
                hideAccordion={true}
              />
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

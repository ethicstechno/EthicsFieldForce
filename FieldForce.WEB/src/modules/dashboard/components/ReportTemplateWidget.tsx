import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope, faPrint } from "@fortawesome/free-solid-svg-icons";
import DashboardChartCard, { CardBadge } from "./DashboardChartCard";
import { FormInput, FormSelect } from "../../../common/components/Forms";
import type { DashboardComponentFilter } from "../types/DashboardConfig.types";
import { API_CONFIG } from "../../../common/config/api.config";
import {
  getCrystalReportPdf,
  getReportData,
  reportsList,
} from "../../reports/reports/services/ReportsService";
import { exportToExcel } from "../utils/exportUtils";
import { useAuth } from "../../../common/hooks/useAuth";

interface ReportTemplateWidgetProps {
  className?: string;
  title?: string;
  height?: number;
  componentId?: number;
  componentFilters?: DashboardComponentFilter[];
  filterParams?: Record<string, any>;
  isFilterEnabled?: boolean;
  isFullscreenEnabled?: boolean;
  onExpandClick?: () => void;
}

const FORMAT_OPTIONS = [
  { label: "PDF", value: "PDF" },
  { label: "Excel", value: "EXCEL" },
  { label: "Word", value: "WORD" },
  { label: "CSV", value: "CSV" },
];

export default function ReportTemplateWidget({
  className = "",
  title = "Report Control",
  height,
  componentFilters = [],
}: ReportTemplateWidgetProps) {
  const { user } = useAuth();
  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
    (user as Record<string, unknown> | null)?.userId ??
    0
  );

  const [filterValues, setFilterValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    componentFilters.forEach((f) => {
      const key = f.fieldName || f.controlName;
      if (key) init[key] = f.defaultValue || "";
    });
    return init;
  });

  const [templateOptions, setTemplateOptions] = useState<
    { label: string; value: string; spName?: string; crystalPath?: string }[]
  >([
    { label: "185_Lead1.rpt", value: "185_Lead1.rpt", crystalPath: "185_Lead1.rpt" },
    { label: "2_StockReport.rpt", value: "2_StockReport.rpt", crystalPath: "2_StockReport.rpt" },
  ]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("185_Lead1.rpt");
  const [selectedFormat, setSelectedFormat] = useState<string>("PDF");
  const [actionBusy, setActionBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    void reportsList(userId)
      .then((raw) => {
        const list = Array.isArray(raw)
          ? raw
          : raw && typeof raw === "object" && Array.isArray((raw as Record<string, unknown>).data)
            ? ((raw as Record<string, unknown>).data as Record<string, unknown>[])
            : [];
        const mapped = list
          .map((r) => {
            const name = String(r.reportName ?? r.ReportName ?? r.fileName ?? r.FileName ?? "").trim();
            const id = String(r.reportSetupId ?? r.ReportSetupId ?? r.reportId ?? r.ReportId ?? name);
            const spName = String(r.storeProcedureName ?? r.reportSPName ?? "").trim();
            const crystalPath = String(r.crystalReportPath ?? "").trim();
            return name ? { label: name, value: id, spName, crystalPath } : null;
          })
          .filter((x): x is { label: string; value: string; spName: string; crystalPath: string } => Boolean(x));
        if (mapped.length > 0) {
          setTemplateOptions(mapped);
          setSelectedTemplate(mapped[0].value);
        }
      })
      .catch(() => {
        // Keep default .rpt options if report list endpoint returns empty/error
      });
  }, [userId]);

  const activeFilters = useMemo(() => {
    if (componentFilters.length > 0) return componentFilters;
    return [
      {
        dashboardComponentFilterId: -1,
        dashboardComponentId: 0,
        controlName: "StartDate",
        controlType: "Date",
        fieldName: "StartDate",
        fieldCaption: "StartDate",
        dataType: "Date",
        displayOrder: 1,
        isActive: true,
      },
      {
        dashboardComponentFilterId: -2,
        dashboardComponentId: 0,
        controlName: "EndDate",
        controlType: "Date",
        fieldName: "EndDate",
        fieldCaption: "EndDate",
        dataType: "Date",
        displayOrder: 2,
        isActive: true,
      },
    ] as DashboardComponentFilter[];
  }, [componentFilters]);

  const handleAction = async (mode: "print" | "mail" | "whatsapp") => {
    setActionBusy(true);
    setStatusMessage(null);
    try {
      const selectedId = Number(selectedTemplate) || 0;
      const selectedMeta = templateOptions.find((t) => t.value === selectedTemplate);
      const selectedLabel = selectedMeta?.label || selectedTemplate;
      const spName = selectedMeta?.spName || "";
      const crystalPath = selectedMeta?.crystalPath || "";
      const fromDate = filterValues.StartDate || filterValues.FromDate || "2000-01-01";
      const toDate =
        filterValues.EndDate || filterValues.ToDate || new Date().toISOString().slice(0, 10);

      let res: { fileName?: string; status_cd?: number; status_msg?: string } | null = null;
      if (crystalPath || !spName) {
        res = await getCrystalReportPdf({
          reportSetupId: selectedId,
          reportName: crystalPath || (selectedId > 0 ? "" : selectedLabel),
          reportType: "R",
          format: selectedFormat,
          fromDate,
          toDate,
          reportGroupBy: "",
          parameterString: "",
          filter: "",
          formId: 0,
          documentId: 0,
          userId,
          ...filterValues,
        });

        if (res?.fileName) {
          const fileUrl = `${API_CONFIG.BASE_URL.replace(/\/$/, "")}/${res.fileName.replace(/^\/+/, "")}`;
          if (mode === "print") {
            window.open(fileUrl, "_blank", "noopener,noreferrer");
          } else if (mode === "whatsapp") {
            const text = encodeURIComponent(`${title}: ${fileUrl}`);
            window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
          } else {
            const subject = encodeURIComponent(title);
            const body = encodeURIComponent(`Please find the report link:\n${fileUrl}`);
            window.location.href = `mailto:?subject=${subject}&body=${body}`;
          }
          return;
        }
      }

      // Execute Web Report SP when no .rpt file is used/found
      if (spName) {
        const rows = await getReportData({
          reportSetupId: selectedId,
          reportName: selectedLabel,
          storeProcedureName: spName,
          reportGroupBy: "",
          parameterString: "",
          userId,
          fromDate,
          toDate,
          ...filterValues,
        });
        if (Array.isArray(rows) && rows.length > 0) {
          exportToExcel(selectedLabel || title, rows);
          if (mode === "whatsapp") {
            const text = encodeURIComponent(`${selectedLabel || title}: ${rows.length} records exported.`);
            window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
          } else if (mode === "mail") {
            const subject = encodeURIComponent(selectedLabel || title);
            window.location.href = `mailto:?subject=${subject}&body=${encodeURIComponent(`Report generated (${rows.length} records).`)}`;
          }
        } else {
          setStatusMessage("No records found for the selected date range.");
        }
      } else {
        setStatusMessage(res?.status_msg || "No report file or stored procedure configured.");
      }
    } catch {
      setStatusMessage("Report service is not configured for this template.");
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <DashboardChartCard
      title={title}
      headerAction={<CardBadge variant="info">Report Control</CardBadge>}
      className={className}
      bodyMaxHeight={height}
    >
      <div className="flex flex-col h-full gap-2 pt-1">
        {/* <p className="text-[11px] text-slate-500 -mt-1">
          Crystal Report generation, template selection, and export actions
        </p> */}
        {/* Filters Grid */}
        <div className="grid grid-cols-12 gap-3">
          {activeFilters.map((f, idx) => {
            const key = f.fieldName || f.controlName || `filter_${idx}`;
            const label = f.fieldCaption || f.controlName || `Filter ${idx + 1}`;
            const isDate = (f.controlType || "").toLowerCase().includes("date");
            return (
              <div key={f.dashboardComponentFilterId || key} className="lg:col-span-3 md:col-span-4 col-span-12">
                <FormInput
                  label={label}
                  type={isDate ? "date" : "text"}
                  value={filterValues[key] ?? ""}
                  onChange={(v) => setFilterValues((prev) => ({ ...prev, [key]: v }))}
                  required={Boolean(f.isMandatory)}
                />
              </div>
            );
          })}
        </div>

        {/* Select Template & Format & Actions */}
        <div className="flex flex-wrap items-end justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="w-[260px] max-w-full">
            <FormSelect
              label="Select Template"
              value={selectedTemplate}
              onChange={(v) => setSelectedTemplate(v)}
              options={templateOptions}
            />
          </div>

          <div className="w-[140px]">
            <FormSelect
              label="Format"
              value={selectedFormat}
              onChange={(v) => setSelectedFormat(v)}
              options={FORMAT_OPTIONS}
            />
          </div>

          <button
            type="button"
            disabled={actionBusy}
            onClick={() => void handleAction("print")}
            className="h-9 px-3.5 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-300 bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition shadow-xs disabled:opacity-60"
            title="Print Report"
          >
            <FontAwesomeIcon icon={faPrint} />
            <span>Print</span>
          </button>

          <button
            type="button"
            disabled={actionBusy}
            onClick={() => void handleAction("mail")}
            className="h-9 px-3.5 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition shadow-xs disabled:opacity-60"
            title="Send Email"
          >
            <FontAwesomeIcon icon={faEnvelope} />
            <span>Mail</span>
          </button>

          <button
            type="button"
            disabled={actionBusy}
            onClick={() => void handleAction("whatsapp")}
            className="h-9 px-3.5 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-300 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition shadow-xs disabled:opacity-60"
            title="Send WhatsApp"
          >
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.498 1.45 5.437 1.451 5.485 0 9.948-4.463 9.952-9.953.002-2.66-1.033-5.161-2.91-7.04C17.25 1.773 14.75 1.038 12.007 1.038c-5.49 0-9.956 4.464-9.96 9.959-.001 1.93.501 3.81 1.452 5.416l-.955 3.486 3.57-.936zm12.59-6.305c-.3-.15-1.77-.875-2.045-.975-.276-.1-.476-.15-.676.15-.2.3-.775.975-.95 1.175-.175.2-.35.225-.65.075-.3-.15-1.265-.467-2.41-1.485-.89-.795-1.49-1.77-1.665-2.07-.175-.3-.02-.46.13-.61.135-.135.3-.35.45-.525.15-.175.2-.3.3-.5.1-.2.05-.375-.025-.525-.075-.15-.675-1.625-.925-2.225-.244-.589-.496-.589-.676-.589H7.96c-.2 0-.525.075-.8.375-.275.3-1.05 1.025-1.05 2.5s1.075 2.9 1.225 3.1c.15.2 2.11 3.22 5.11 4.52.714.31 1.27.495 1.7.632.716.227 1.37.195 1.885.118.575-.085 1.77-.725 2.02-1.39.25-.665.25-1.23.175-1.39-.075-.16-.275-.26-.575-.41z" />
            </svg>
            <span>WhatsApp</span>
          </button>
        </div>

        {statusMessage && (
          <p className="text-[11px] text-amber-600 dark:text-amber-400 text-right">{statusMessage}</p>
        )}
      </div>
    </DashboardChartCard>
  );
}

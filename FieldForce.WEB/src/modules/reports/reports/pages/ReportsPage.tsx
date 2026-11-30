import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faFileExcel, faGrip, faPrint, faSearch, faSpinner, faTableList } from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import { getCrystalReportPdf, getReportData, getReportParameters, reportsList } from "../services/ReportsService";
import type { ReportsItem } from "../types/Reports.types";

const DEFAULT_COLUMNS: ColumnDef<ReportsItem>[] = [
  { key: "reportName", label: "Report Name" },
  { key: "reportType", label: "Type" },
];

const HIDDEN_REPORT_COLUMNS = new Set([
  "tablename",
  "referenceid",
  "drilldownflag",
  "reportgroupby",
  "backreportgroupby",
  "parameterstring",
  "backparameterstring",
  "redirectformid",
  "redirectdocumentid",
  "documentid",
  "viewtype",
  "reportname",
  "reportviewflag",
  "popupscreenflag",
  "filter",
  "filterparameterstring",
  "dashboardsettingid",
  "formids",
  "drilldown",
  "drilldownspname",
  "filterdashboard",
  "titlename",
  "reporttitle",
  "allowprint",
  "maproute",
  "userid",
  "date",
  "uniquekey",
]);

interface ReportParamDef {
  paramKey: string;
  lableName: string;
  controlName: string;
  databasefieldName: string;
  compareCriteria: string;
  parameterType: string;
  options?: Array<{ value: string; label: string }>;
}

function fmtYyyyMmDd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function stripHtmlTags(raw: string): string {
  return raw.replace(/<[^>]*>/g, "").trim();
}

function parseApiUrlLink(raw: string): { text: string; url: string } | null {
  if (!raw.includes("APIUrlFunction")) return null;
  const urlMatch = raw.match(/APIUrlFunction\(\s*['"]([^'"]*)['"]\s*\)/i);
  const text = stripHtmlTags(raw);
  const path = (urlMatch?.[1] ?? "").trim();
  if (!path) return null;
  return { text, url: path };
}

export default function ReportsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedName = (searchParams.get("name") || "").trim();
  const requestedFormId = Number(searchParams.get("formId") || 0);

  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);

  const [activeReport, setActiveReport] = useState<ReportsItem | null>(null);
  const [reportParams, setReportParams] = useState<ReportParamDef[]>([]);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [fromDate, setFromDate] = useState<string>(() => {
    const now = new Date();
    return fmtYyyyMmDd(new Date(now.getFullYear(), now.getMonth(), 1));
  });
  const [toDate, setToDate] = useState<string>(() => {
    const now = new Date();
    return fmtYyyyMmDd(new Date(now.getFullYear(), now.getMonth() + 1, 0));
  });
  const [reportRows, setReportRows] = useState<Record<string, unknown>[]>([]);
  const [colFilters, setColFilters] = useState<Record<string, string>>({});
  const [reportSearch, setReportSearch] = useState("");
  const [reportPage, setReportPage] = useState(1);
  const [reportPageSize, setReportPageSize] = useState(10);
  const [viewMode, setViewMode] = useState<"table" | "card">("table");
  const [runningReport, setRunningReport] = useState(false);
  const [printingReport, setPrintingReport] = useState(false);
  const [historyStack, setHistoryStack] = useState<Array<{ sp: string; groupBy: string; param: string }>>([]);
  const lastAutoOpenedRef = useRef<string>("");

  const listService = useCallback(() => reportsList(userId), [userId]);

  const master = useMasterPage<ReportsItem>({
    defaultTitle: "Reports",
    defaultSubtitle: "Attendance, visit, expense, order, and performance reports.",
    formId: 215,
    listService,
    idField: "reportSetupId",
    nameField: "reportName",
  });

  const showToast = master.showToast;

  const columns = useMemo(
    () => buildColumnsFromControlSettings<ReportsItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  const buildDynamicParamString = useCallback(
    (defs: ReportParamDef[], vals: Record<string, string>, fallbackParam: string) => {
      if (defs.length === 0) return fallbackParam;
      const parts: string[] = [];
      for (const p of defs) {
        const val = (vals[p.paramKey] ?? "").trim();
        if (!val || val === "0") continue;
        const op = (p.compareCriteria || "=").trim();
        parts.push(`${p.databasefieldName} ${op} '${val}'`);
      }
      return parts.length > 0 ? parts.join(" AND ") : fallbackParam;
    },
    []
  );

  const runReportQuery = useCallback(
    async (
      report: ReportsItem,
      spName: string,
      groupBy: string,
      paramString: string,
      overrideFrom?: string,
      overrideTo?: string,
      pushHistory?: { sp: string; groupBy: string; param: string }
    ) => {
      if (!spName) {
        showToast("No Stored Procedure configured for this report.", "danger");
        return;
      }
      setRunningReport(true);
      try {
        const res = await getReportData({
          storeProcedureName: spName,
          userId,
          fromDate: overrideFrom || fromDate,
          toDate: overrideTo || toDate,
          reportGroupBy: groupBy,
          parameterString: paramString,
          filter: "",
          filterParameterString: "",
          reportName: String(report.reportName ?? ""),
        });
        if (pushHistory) {
          setHistoryStack((prev) => [...prev, pushHistory]);
        }
        setColFilters({});
        setReportRows(Array.isArray(res) ? res : []);
      } catch {
        showToast("Failed to load report data.", "danger");
        setReportRows([]);
      } finally {
        setRunningReport(false);
      }
    },
    [userId, fromDate, toDate, showToast]
  );

  const handleOpenReport = useCallback(
    async (row: ReportsItem) => {
      setActiveReport(row);
      setReportRows([]);
      setColFilters({});
      setHistoryStack([]);
      setReportParams([]);

      const setupId = Number(row.reportSetupId ?? row.reportId ?? 0);
      const repName = String(row.reportName ?? "");
      const sp = String(row.storeProcedureName ?? row.reportSPName ?? "");
      const groupBy = String(row.reportGroupBy ?? "");
      const defaultParam = String(row.parameterString ?? "");

      let loadedDefs: ReportParamDef[] = [];
      const initVals: Record<string, string> = {};
      if (setupId > 0 || repName) {
        try {
          const rawParams = await getReportParameters(setupId, userId, repName);
          if (Array.isArray(rawParams) && rawParams.length > 0) {
            loadedDefs = rawParams.map((p, idx) => {
              const dbField = String(p.databasefieldName ?? p.databaseFieldName ?? p.lableName ?? "");
              const ctrl = String(p.controlName ?? "Text").trim();
              const paramType = String(p.parameterType ?? "").trim().toLowerCase();
              const paramKey = `${ctrl || dbField}_${idx}`;
              const isDate = paramType === "date" || ctrl.toLowerCase().includes("date");
              if (isDate) {
                const isStart =
                  ctrl.toLowerCase().includes("from") ||
                  ctrl.toLowerCase().includes("start") ||
                  dbField.toLowerCase().includes("start") ||
                  dbField.toLowerCase().includes("from");
                initVals[paramKey] = isStart ? fromDate : toDate;
              } else {
                initVals[paramKey] = "";
              }
              return {
                paramKey,
                lableName: String(p.lableName ?? dbField),
                controlName: ctrl,
                databasefieldName: dbField,
                compareCriteria: String(p.compareCriteria ?? "="),
                parameterType: paramType,
                options: Array.isArray(p.options) ? (p.options as Array<{ value: string; label: string }>) : undefined,
              };
            });
          }
        } catch {
          // fallback to StartDate / EndDate bar
        }
      }
      setReportParams(loadedDefs);
      setFilterValues(initVals);

      if (sp) {
        const builtParam = buildDynamicParamString(loadedDefs, initVals, defaultParam);
        void runReportQuery(row, sp, groupBy, builtParam);
      }
    },
    [userId, fromDate, toDate, buildDynamicParamString, runReportQuery]
  );

  useEffect(() => {
    const key = `${requestedName}|${requestedFormId}`;
    if (!requestedName && !requestedFormId) {
      lastAutoOpenedRef.current = "";
      setActiveReport(null);
      return;
    }
    if (master.allData.length === 0 || lastAutoOpenedRef.current === key) return;
    const match = master.allData.find((r) => {
      const rName = String(r.reportName ?? "").trim().toLowerCase();
      const rId = Number(r.reportSetupId ?? r.reportId ?? 0);
      return (
        (requestedName && rName === requestedName.toLowerCase()) ||
        (requestedFormId > 0 && rId === requestedFormId)
      );
    });
    if (match) {
      lastAutoOpenedRef.current = key;
      void handleOpenReport(match);
    }
  }, [requestedName, requestedFormId, master.allData, handleOpenReport]);

  const dynamicHeaders = useMemo(() => {
    if (reportRows.length === 0) return [];
    return Object.keys(reportRows[0]).filter((k) => !HIDDEN_REPORT_COLUMNS.has(k.toLowerCase()));
  }, [reportRows]);

  const filteredReportRows = useMemo(() => {
    const activeFilters = Object.entries(colFilters).filter(([, v]) => v.trim() !== "");
    if (activeFilters.length === 0) return reportRows;
    return reportRows.filter((row) =>
      activeFilters.every(([col, q]) =>
        stripHtmlTags(String(row[col] ?? "")).toLowerCase().includes(q.trim().toLowerCase())
      )
    );
  }, [reportRows, colFilters]);

  const handleExportCsv = () => {
    if (filteredReportRows.length === 0 || dynamicHeaders.length === 0) return;
    const escape = (v: unknown) => `"${stripHtmlTags(String(v ?? "")).replace(/"/g, '""')}"`;
    const csv = [
      dynamicHeaders.map(escape).join(","),
      ...filteredReportRows.map((r) => dynamicHeaders.map((h) => escape(r[h])).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${String(activeReport?.reportName ?? "Report").replace(/\s+/g, "_")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintReport = async () => {
    if (!activeReport) return;
    setPrintingReport(true);
    try {
      const builtParam = buildDynamicParamString(
        reportParams,
        filterValues,
        String(activeReport.parameterString ?? "")
      );
      const startParam = reportParams.find(
        (p) =>
          p.controlName.toLowerCase().includes("from") ||
          p.controlName.toLowerCase().includes("start")
      );
      const endParam = reportParams.find(
        (p) =>
          p.controlName.toLowerCase().includes("to") ||
          p.controlName.toLowerCase().includes("end")
      );
      const res = await getCrystalReportPdf({
        UserId: userId,
        FromDate: startParam ? filterValues[startParam.paramKey] : fromDate,
        ToDate: endParam ? filterValues[endParam.paramKey] : toDate,
        ReportGroupBy: String(activeReport.reportGroupBy ?? ""),
        ParameterString: builtParam,
        Filter: "",
        FormId: Number(activeReport.reportSetupId ?? activeReport.reportId ?? 0),
        ReportType: "R",
        ReportSetupId: Number(activeReport.reportSetupId ?? activeReport.reportId ?? 0),
        ReportName: String(activeReport.crystalReportPath ?? activeReport.reportName ?? ""),
        DocumentId: 0,
      });
      if (res?.status_cd === 200 && res?.fileName) {
        window.open(res.fileName, "_blank");
      } else {
        showToast(res?.status_msg || "Unable to generate PDF report.", "danger");
      }
    } catch {
      showToast("Failed to generate PDF report.", "danger");
    } finally {
      setPrintingReport(false);
    }
  };

  const renderCellValue = (rawVal: unknown) => {
    const str = String(rawVal ?? "");
    const linkInfo = parseApiUrlLink(str);
    if (linkInfo) {
      return (
        <a
          href={linkInfo.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-primary underline hover:text-primary/80 font-medium"
        >
          {linkInfo.text}
        </a>
      );
    }
    return str.includes("<") && str.includes(">") ? stripHtmlTags(str) : str;
  };

  const dynamicColumns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () =>
      dynamicHeaders.map((h) => ({
        key: h,
        label: h,
        render: (value: unknown) => renderCellValue(value),
      })),
    [dynamicHeaders]
  );

  const searchedReportRows = useMemo(() => {
    const q = reportSearch.trim().toLowerCase();
    if (!q) return filteredReportRows;
    return filteredReportRows.filter((row) =>
      dynamicHeaders.some((h) => String(row[h] ?? "").toLowerCase().includes(q))
    );
  }, [filteredReportRows, reportSearch, dynamicHeaders]);

  const pagedReportRows = useMemo(() => {
    const start = (reportPage - 1) * reportPageSize;
    return searchedReportRows.slice(start, start + reportPageSize);
  }, [searchedReportRows, reportPage, reportPageSize]);

  return (
    <div className="space-y-3">
      {!activeReport ? (
        <>
          <PageHeaderSection
            title={master.pageTitle}
            subtitle={master.pageSubtitle}
            showAdd={false}
            onAdd={master.handleAdd}
            onRefresh={() => void master.refresh()}
            showConfigure={true}
            onConfigure={master.openConfigure}
            loading={master.loading}
          />

          <DataTable
            columns={columns}
            data={master.data}
            loading={master.loading}
            totalItems={master.totalCount}
            currentPage={master.currentPage}
            rowsPerPage={master.pageSize}
            onPageChange={master.setCurrentPage}
            onRowsPerPageChange={master.setPageSize}
            searchValue={master.searchString}
            onSearch={master.handleSearch}
            onView={(r) => void handleOpenReport(r)}
            onEdit={undefined}
            onDelete={undefined}
          />
        </>
      ) : (
        <div className="space-y-3">
          {/* Full-Page Report Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold text-gray-800 dark:text-slate-100">
                {String(activeReport.reportName ?? "Report")}
              </h1>
              <p className="text-xs text-secondary-sub">
                Dynamic report filters, per-column search, and CSV export.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${
                    viewMode === "table" ? "bg-primary text-white" : "text-gray-600 dark:text-slate-300"
                  }`}
                >
                  <FontAwesomeIcon icon={faTableList} />
                  Table
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("card")}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${
                    viewMode === "card" ? "bg-primary text-white" : "text-gray-600 dark:text-slate-300"
                  }`}
                >
                  <FontAwesomeIcon icon={faGrip} />
                  Cards
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveReport(null);
                  if (requestedName || requestedFormId) navigate("/reports");
                }}
                className="px-3 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50"
              >
                <FontAwesomeIcon icon={faArrowLeft} />
                All Reports
              </button>
            </div>
          </div>

          {/* Dynamic Filter Card */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-line dark:border-slate-800 p-3 shadow-sm flex flex-wrap items-end gap-3">
            {reportParams.length > 0 ? (
              reportParams.map((p) => {
                const ctrlLower = p.controlName.toLowerCase();
                const isDate = p.parameterType === "date" || ctrlLower.includes("date");
                const val = filterValues[p.paramKey] ?? "";
                return (
                  <div key={p.paramKey} className="w-48 space-y-1">
                    <label className="block text-[12px] font-semibold text-gray-700 dark:text-slate-300">
                      {p.lableName}
                    </label>
                    {isDate ? (
                      <input
                        type="date"
                        value={val}
                        onChange={(e) =>
                          setFilterValues((prev) => ({ ...prev, [p.paramKey]: e.target.value }))
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                    ) : Array.isArray(p.options) ? (
                      <select
                        value={val}
                        onChange={(e) =>
                          setFilterValues((prev) => ({ ...prev, [p.paramKey]: e.target.value }))
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      >
                        <option value="">Please Select</option>
                        {p.options.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={val}
                        onChange={(e) =>
                          setFilterValues((prev) => ({ ...prev, [p.paramKey]: e.target.value }))
                        }
                        placeholder={`Enter ${p.lableName}`}
                        className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                    )}
                  </div>
                );
              })
            ) : (
              <>
                <div className="w-44 space-y-1">
                  <label className="block text-[12px] font-semibold text-gray-700 dark:text-slate-300">StartDate</label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
                <div className="w-44 space-y-1">
                  <label className="block text-[12px] font-semibold text-gray-700 dark:text-slate-300">EndDate</label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
              </>
            )}

            <button
              type="button"
              disabled={runningReport}
              onClick={() => {
                setHistoryStack([]);
                const builtParam = buildDynamicParamString(
                  reportParams,
                  filterValues,
                  String(activeReport.parameterString ?? "")
                );
                const startParam = reportParams.find(
                  (p) =>
                    p.controlName.toLowerCase().includes("from") ||
                    p.controlName.toLowerCase().includes("start")
                );
                const endParam = reportParams.find(
                  (p) =>
                    p.controlName.toLowerCase().includes("to") ||
                    p.controlName.toLowerCase().includes("end")
                );
                void runReportQuery(
                  activeReport,
                  String(activeReport.storeProcedureName ?? activeReport.reportSPName ?? ""),
                  String(activeReport.reportGroupBy ?? ""),
                  builtParam,
                  startParam ? filterValues[startParam.paramKey] : fromDate,
                  endParam ? filterValues[endParam.paramKey] : toDate
                );
              }}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <FontAwesomeIcon icon={runningReport ? faSpinner : faSearch} spin={runningReport} />
              <span>{runningReport ? "Loading..." : "Search"}</span>
            </button>
            <button
              type="button"
              disabled={filteredReportRows.length === 0}
              onClick={handleExportCsv}
              className="px-3.5 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
            >
              <FontAwesomeIcon icon={faFileExcel} />
              Export CSV
            </button>
            {Boolean(activeReport.crystalReportPath || activeReport.isPrint) && (
              <button
                type="button"
                disabled={printingReport}
                onClick={() => void handlePrintReport()}
                className="px-3.5 py-1.5 rounded-lg border border-sky-600 text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
              >
                <FontAwesomeIcon icon={printingReport ? faSpinner : faPrint} spin={printingReport} />
                Print
              </button>
            )}
            {historyStack.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const prev = historyStack[historyStack.length - 1];
                  setHistoryStack((s) => s.slice(0, -1));
                  void runReportQuery(activeReport, prev.sp, prev.groupBy, prev.param);
                }}
                className="px-3 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold inline-flex items-center gap-1"
              >
                <FontAwesomeIcon icon={faArrowLeft} />
                Back
              </button>
            )}
          </div>

          {/* Dynamic Report Grid / Card View */}
          {runningReport ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-line dark:border-slate-800 py-12 text-center text-xs text-secondary-sub">
              Loading report data...
            </div>
          ) : reportRows.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-line dark:border-slate-800 py-12 text-center text-xs text-gray-400">
              No report data found for the selected filters.
            </div>
          ) : viewMode === "card" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredReportRows.map((r, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-line dark:border-slate-800 p-3 shadow-sm space-y-1.5 text-xs"
                >
                  {dynamicHeaders.map((h) => (
                    <div key={h} className="flex items-start justify-between gap-2 border-b border-line/40 dark:border-slate-800/60 pb-1 last:border-0">
                      <span className="font-semibold text-gray-500 dark:text-slate-400">{h}</span>
                      <span className="text-right font-medium text-gray-800 dark:text-slate-100">{renderCellValue(r[h])}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <DataTable
              columns={dynamicColumns}
              data={pagedReportRows}
              loading={runningReport}
              totalItems={searchedReportRows.length}
              currentPage={reportPage}
              rowsPerPage={reportPageSize}
              onPageChange={setReportPage}
              onRowsPerPageChange={(size) => {
                setReportPageSize(size);
                setReportPage(1);
              }}
              searchValue={reportSearch}
              onSearch={(val) => {
                setReportSearch(val);
                setReportPage(1);
              }}
              onRowClick={(r) => {
                const canDrill =
                  Boolean(r.drillDownFlag ?? r.DrillDownFlag) &&
                  Boolean(activeReport.drillDownSPName || activeReport.storeProcedureName || activeReport.reportSPName);
                if (!canDrill) return;
                const nextSp = String(activeReport.drillDownSPName || activeReport.storeProcedureName || activeReport.reportSPName || "");
                void runReportQuery(
                  activeReport,
                  nextSp,
                  String(r.reportGroupBy ?? r.ReportGroupBy ?? ""),
                  String(r.parameterString ?? r.ParameterString ?? ""),
                  undefined,
                  undefined,
                  {
                    sp: String(activeReport.storeProcedureName ?? activeReport.reportSPName ?? ""),
                    groupBy: String(r.backReportGroupBy ?? r.BackReportGroupBy ?? activeReport.reportGroupBy ?? ""),
                    param: String(r.backParameterString ?? r.BackParameterString ?? activeReport.parameterString ?? ""),
                  }
                );
              }}
              emptyMessage="No report data found for the selected filters."
            />
          )}
        </div>
      )}

      <ConfigureColumnsModal
        isOpen={master.isConfigureOpen}
        onClose={master.closeConfigure}
        formId={master.formId}
        userId={master.userId}
        userRoleId={master.userRoleId}
        settings={master.listSettings}
        onSaved={() => {
          void master.refreshControlSettings();
          master.showToast("Column configuration saved.", "success");
        }}
      />

      <DeleteModal
        isOpen={Boolean(master.deleteTarget)}
        onClose={() => master.setDeleteTarget(null)}
        onConfirm={() => void master.handleDeleteConfirm()}
        itemName={String(master.deleteTarget?.reportName ?? "Reports")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}

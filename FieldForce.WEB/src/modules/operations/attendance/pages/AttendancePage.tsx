import { useCallback, useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDays,
  faChevronLeft,
  faChevronRight,
  faCircleCheck,
  faClock,
  faFingerprint,
  faLocationDot,
  faSpinner,
  faTableList,
} from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { API_CONFIG, API_ENDPOINTS } from "../../../../common/config/api.config";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import { calculateDistanceKM } from "../../../../common/utils/geoDistance";
import { usersGetById } from "../../../users/users/services/UsersService";
import AddAttendance from "../components/AddAttendance";
import {
  attendanceClockIn,
  attendanceClockOut,
  attendanceList,
  getLastSyncLocation,
  getTodayAttendance,
} from "../services/AttendanceService";
import type { AttendanceItem } from "../types/Attendance.types";

const DEFAULT_COLUMNS: ColumnDef<AttendanceItem>[] = [
  { key: "userName", label: "Employee" },
  { key: "punchInDate", label: "Date" },
  { key: "punchInTime", label: "Punch In" },
  { key: "punchOutTime", label: "Punch Out" },
  { key: "attendanceStatus", label: "Status" },
];

const WEEK_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const ADDRESS_CACHE = new Map<string, string>();

async function reverseGeocode(raw: string): Promise<string> {
  const key = raw.trim();
  if (!key) return "";
  const cached = ADDRESS_CACHE.get(key);
  if (cached) return cached;

  const match = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/.exec(key);
  if (!match) return key;

  try {
    const res = await fetch(
      `${API_CONFIG.baseUrl}${API_ENDPOINTS.DAYLOG_REVERSE_GEOCODE}?lat=${encodeURIComponent(match[1])}&lon=${encodeURIComponent(match[2])}&lng=${encodeURIComponent(match[2])}`
    );
    if (!res.ok) return "";
    const json = (await res.json()) as { data?: { address?: string } };
    const addr = String(json?.data?.address ?? "").trim();
    if (addr) ADDRESS_CACHE.set(key, addr);
    return addr;
  } catch {
    return "";
  }
}

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function normalizeDateToIso(raw: unknown): string {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  const iso = /^(\d{4})[/-](\d{2})[/-](\d{2})/.exec(s);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.exec(s);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  return "";
}

function captureGpsCoords(): Promise<{ lat: number; lng: number; location: string }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not supported in this browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        resolve({ lat, lng, location: `${lat}, ${lng}` });
      },
      (err) => {
        reject(new Error(err.message || "Unable to fetch GPS location. Please allow location permission."));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

export default function AttendancePage() {
  const { user } = useAuth();
  const userObj = (user as Record<string, unknown> | null) ?? {};
  const userId = Number(userObj.userID ?? userObj.userId ?? 0);
  const displayUserName = String(userObj.userName ?? userObj.fullName ?? userObj.name ?? "");

  const [viewMode, setViewMode] = useState<"daylog" | "table">("daylog");
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => new Date());
  const [selectedDateIso, setSelectedDateIso] = useState<string>(() => toIsoDate(new Date()));
  const [todayRecord, setTodayRecord] = useState<Record<string, unknown> | null>(null);
  const [lastSync, setLastSync] = useState<{ dateTime?: string; location?: string }>({});
  const [resolvedAddresses, setResolvedAddresses] = useState<Record<string, string>>({});
  const [punching, setPunching] = useState<"in" | "out" | null>(null);

  const monthStartIso = useMemo(
    () => toIsoDate(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1)),
    [calendarMonth]
  );
  const monthEndIso = useMemo(() => {
    const endOfMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0);
    const today = new Date();
    return toIsoDate(endOfMonth > today ? today : endOfMonth);
  }, [calendarMonth]);

  const listService = useCallback(async () => {
    const res = await attendanceList(userId, monthStartIso, monthEndIso);
    if (Array.isArray(res)) {
      return res.map((row) => ({
        ...(row as Record<string, unknown>),
        userName: String((row as Record<string, unknown>).userName ?? "") || displayUserName,
      }));
    }
    return res;
  }, [userId, displayUserName, monthStartIso, monthEndIso]);

  const master = useMasterPage<AttendanceItem>({
    defaultTitle: "Attendance Entry",
    defaultSubtitle: "Track daily check-ins, monthly attendance calendar, and shift timeline.",
    formId: 230,
    listService,
    idField: "attendanceId",
    nameField: "userName",
  });

  const loadTodayAndSync = useCallback(async () => {
    if (!userId) return;
    try {
      const [todayRes, syncRes] = await Promise.all([
        getTodayAttendance(userId).catch(() => []),
        getLastSyncLocation(userId).catch(() => []),
      ]);
      if (Array.isArray(todayRes) && todayRes.length > 0) {
        setTodayRecord(todayRes[0]);
      } else {
        setTodayRecord(null);
      }
      if (Array.isArray(syncRes) && syncRes.length > 0) {
        const s = syncRes[0];
        setLastSync({
          dateTime: String(s.lastSyncDateTime ?? s.createDateTime ?? s.locationDateTime ?? ""),
          location: String(s.lastSyncLocation ?? s.location ?? s.address ?? ""),
        });
      }
    } catch {
      // ignore non-critical status load errors
    }
  }, [userId]);

  useEffect(() => {
    void loadTodayAndSync();
  }, [loadTodayAndSync]);

  const todayAttendanceId = Number(todayRecord?.attendanceId ?? 0);
  const hasPunchedIn = todayAttendanceId > 0;
  const hasPunchedOut = Boolean(String(todayRecord?.punchOutTime ?? "").trim());

  const handlePunchIn = async () => {
    if (!userId) return;
    setPunching("in");
    try {
      const [gps, userRes] = await Promise.all([
        captureGpsCoords(),
        usersGetById(userId).catch(() => null),
      ]);
      const uObj = (
        userRes && typeof userRes === "object" && "data" in userRes
          ? (userRes as { data?: Record<string, unknown> }).data
          : userRes
      ) as Record<string, unknown> | null;
      const hqLat = Number(uObj?.hqLatitude ?? uObj?.latitude ?? 0);
      const hqLng = Number(uObj?.hqLongitude ?? uObj?.longitude ?? 0);
      const mapKMFromHQ = calculateDistanceKM(hqLat, hqLng, gps.lat, gps.lng);

      const res = await attendanceClockIn({
        attendanceId: 0,
        userId,
        punchInLatitude: gps.lat,
        punchInLongitude: gps.lng,
        punchInLocation: gps.location,
        mapKMFromHQ,
        isActive: true,
        attendanceStatus: "P",
      });
      if (res?.success === true || Number(res?.attendanceId ?? 0) > 0) {
        master.showToast(String(res.returnMessage || "Day started successfully"), "success");
        await Promise.all([master.refresh(), loadTodayAndSync()]);
      } else {
        master.showToast(String(res?.returnMessage || "Punch In failed"), "danger");
      }
    } catch (err) {
      master.showToast(err instanceof Error ? err.message : "Punch In failed", "danger");
    } finally {
      setPunching(null);
    }
  };

  const handlePunchOut = async () => {
    if (!userId || !todayAttendanceId) return;
    setPunching("out");
    try {
      const gps = await captureGpsCoords();
      const res = await attendanceClockOut({
        attendanceId: todayAttendanceId,
        userId,
        punchOutLatitude: gps.lat,
        punchOutLongitude: gps.lng,
        punchOutLocation: gps.location,
        remarks: "",
        isActive: true,
        updateBy: userId,
      });
      if (res?.success === true) {
        master.showToast(String(res.returnMessage || "Day ended successfully"), "success");
        await Promise.all([master.refresh(), loadTodayAndSync()]);
      } else {
        master.showToast(String(res?.returnMessage || "Punch Out failed"), "danger");
      }
    } catch (err) {
      master.showToast(err instanceof Error ? err.message : "Punch Out failed", "danger");
    } finally {
      setPunching(null);
    }
  };

  const recordsByDate = useMemo(() => {
    const map = new Map<string, AttendanceItem>();
    for (const row of master.allData) {
      const iso = normalizeDateToIso(row.punchInDate);
      if (iso) map.set(iso, row);
    }
    return map;
  }, [master.allData]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ day: number | null; iso: string }> = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, iso: `empty-${i}` });
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        day: d,
        iso: toIsoDate(new Date(year, month, d)),
      });
    }
    return cells;
  }, [calendarMonth]);

  const selectedRecord = recordsByDate.get(selectedDateIso) ?? null;

  useEffect(() => {
    const candidates = [
      String(lastSync.location ?? "").trim(),
      String(selectedRecord?.punchInLocation ?? "").trim(),
      String(selectedRecord?.punchOutLocation ?? "").trim(),
    ].filter((c) => c && /^\s*-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?\s*$/.test(c));

    if (candidates.length === 0) return;

    let cancelled = false;
    void Promise.all(
      candidates.map(async (coords) => [coords, await reverseGeocode(coords)] as const)
    ).then((entries) => {
      if (cancelled) return;
      setResolvedAddresses((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const [k, v] of entries) {
          if (v && next[k] !== v) {
            next[k] = v;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [lastSync.location, selectedRecord?.punchInLocation, selectedRecord?.punchOutLocation]);
  const selectedDateLabel = useMemo(() => {
    const parts = selectedDateIso.split("-");
    if (parts.length !== 3) return selectedDateIso;
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  }, [selectedDateIso]);

  const columns = useMemo(
    () => buildColumnsFromControlSettings<AttendanceItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  return (
    <div className="space-y-2">
      <PageHeaderSection
        title={master.pageTitle}
        subtitle={master.pageSubtitle}
        showAdd={false}
        onAdd={master.handleAdd}
        onRefresh={() => {
          void master.refresh();
          void loadTodayAndSync();
        }}
        showConfigure={true}
        onConfigure={master.openConfigure}
        loading={master.loading}
      />

      {/* View Mode Switcher */}
      <div className="flex items-center justify-end">
        <div className="inline-flex rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => setViewMode("daylog")}
            className={`px-3 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition ${viewMode === "daylog"
              ? "bg-primary text-white"
              : "text-gray-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
          >
            <FontAwesomeIcon icon={faCalendarDays} />
            Day Log
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`px-3 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition ${viewMode === "table"
              ? "bg-primary text-white"
              : "text-gray-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
          >
            <FontAwesomeIcon icon={faTableList} />
            Table
          </button>
        </div>
      </div>

      {viewMode === "daylog" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Column: Circular Start/End Day + Timestamps + Location */}
          <div className="lg:col-span-4 h-full bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 p-5 shadow-sm flex flex-col items-center justify-center gap-4">
            {/* Circular Fingerprint Button */}
            {!hasPunchedIn ? (
              <button
                type="button"
                disabled={punching !== null}
                onClick={() => void handlePunchIn()}
                className="w-24 h-24 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25 flex flex-col items-center justify-center gap-1 transition transform hover:scale-105 disabled:opacity-60"
              >
                <FontAwesomeIcon icon={punching === "in" ? faSpinner : faFingerprint} spin={punching === "in"} className="text-2xl" />
                <span className="text-[10px] font-bold tracking-wider uppercase">
                  {punching === "in" ? "Starting..." : "START DAY"}
                </span>
              </button>
            ) : !hasPunchedOut ? (
              <button
                type="button"
                disabled={punching !== null}
                onClick={() => void handlePunchOut()}
                className="w-24 h-24 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/25 flex flex-col items-center justify-center gap-1 transition transform hover:scale-105 disabled:opacity-60"
              >
                <FontAwesomeIcon icon={punching === "out" ? faSpinner : faFingerprint} spin={punching === "out"} className="text-2xl" />
                <span className="text-[10px] font-bold tracking-wider uppercase">
                  {punching === "out" ? "Ending..." : "END DAY"}
                </span>
              </button>
            ) : (
              <div className="w-24 h-24 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 flex flex-col items-center justify-center gap-1">
                <FontAwesomeIcon icon={faCircleCheck} className="text-2xl" />
                <span className="text-[10px] font-bold tracking-wider uppercase">COMPLETED</span>
              </div>
            )}

            {/* Start / End Time Pills */}
            <div className="w-full grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900 px-3 py-2 flex items-center gap-2">
                <FontAwesomeIcon icon={faClock} className="text-emerald-600 text-xs" />
                <span className="text-xs font-bold text-gray-800 dark:text-slate-100">
                  {String(todayRecord?.punchInTime || "--:-- --")}
                </span>
              </div>
              <div className="rounded-xl bg-rose-50/90 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900 px-3 py-2 flex items-center gap-2">
                <FontAwesomeIcon icon={faClock} className="text-rose-500 text-xs" />
                <span className="text-xs font-bold text-gray-800 dark:text-slate-100">
                  {String(todayRecord?.punchOutTime || "--:-- --")}
                </span>
              </div>
            </div>

            {/* GPS Coordinates & Last Sync */}
            <div className="w-full pt-2 border-t border-line/60 dark:border-slate-800 text-center space-y-1 text-[11px] text-secondary-sub">
              <div className="inline-flex items-center justify-center gap-1.5 font-medium text-gray-700 dark:text-slate-300">
                <FontAwesomeIcon icon={faLocationDot} className="text-emerald-600" />
                <span>Coords: {lastSync.location || "Not synced yet"}</span>
              </div>
              {lastSync.location && (
                <div className="text-[11px] text-gray-600 dark:text-slate-300 leading-snug px-2">
                  <span className="font-semibold">Address:</span>{" "}
                  {resolvedAddresses[lastSync.location.trim()] || "Resolving address..."}
                </div>
              )}
              <div>Last Sync: {lastSync.dateTime || "--"}</div>
            </div>
          </div>

          {/* Middle Column: Mini Month Calendar with Status Dots */}
          <div className="lg:col-span-4 h-full bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}
                  className="h-7 w-7 rounded-full border border-line dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs flex items-center justify-center"
                >
                  <FontAwesomeIcon icon={faChevronLeft} />
                </button>
                <span className="text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-slate-100">
                  {calendarMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                </span>
                <button
                  type="button"
                  onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}
                  className="h-7 w-7 rounded-full border border-line dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs flex items-center justify-center"
                >
                  <FontAwesomeIcon icon={faChevronRight} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  const t = new Date();
                  setCalendarMonth(t);
                  setSelectedDateIso(toIsoDate(t));
                }}
                className="h-7 w-7 rounded-full border border-line dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs text-primary flex items-center justify-center"
                title="Today"
              >
                <FontAwesomeIcon icon={faCalendarDays} />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {WEEK_DAYS.map((d) => (
                <div key={d} className="text-[11px] font-semibold text-gray-400">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-2 text-center">
              {calendarDays.map(({ day, iso }) => {
                if (!day) return <div key={iso} />;
                const rec = recordsByDate.get(iso);
                const st = String(rec?.attendanceStatus ?? "").toUpperCase();
                const hasPunch = Boolean(String(rec?.punchInTime ?? "").trim());
                const isSelected = iso === selectedDateIso;

                let dotColor = "";
                if (hasPunch || st === "P") dotColor = "bg-emerald-500";
                else if (st === "W") dotColor = "bg-amber-400";
                else if (st === "A") dotColor = "bg-rose-500";

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDateIso(iso)}
                    className="flex flex-col items-center justify-center py-0.5 group"
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition ${isSelected
                        ? "bg-primary text-white shadow-sm"
                        : "text-gray-700 dark:text-slate-200 group-hover:bg-slate-100 dark:group-hover:bg-slate-800"
                        }`}
                    >
                      {day}
                    </span>
                    <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${dotColor || "bg-transparent"}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Day Timeline */}
          <div className="lg:col-span-4 h-full bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 p-5 shadow-sm">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-gray-800 dark:text-slate-100">Timeline</h3>
              <p className="text-xs text-secondary-sub">{selectedDateLabel}</p>
            </div>

            {!selectedRecord || (!String(selectedRecord.punchInTime ?? "").trim() && !String(selectedRecord.punchOutTime ?? "").trim()) ? (
              <div className="py-10 text-center text-xs text-gray-400">
                {selectedRecord
                  ? `Status: ${String(selectedRecord.attendanceStatus ?? "Absent")} — No punch logs for this date.`
                  : "No attendance record for this date."}
              </div>
            ) : (
              <div className="space-y-2">
                {String(selectedRecord.punchInTime ?? "").trim() && (
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center pt-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {String(selectedRecord.punchOutTime ?? "").trim() && (
                        <span className="w-0.5 h-12 bg-slate-200 dark:bg-slate-700 mt-1" />
                      )}
                    </div>
                    <div className="w-16 pt-1 text-[11px] font-semibold text-gray-500 shrink-0">
                      {String(selectedRecord.punchInTime)}
                    </div>
                    <div className="flex-1 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-2.5 text-xs space-y-0.5">
                      <div className="font-bold text-emerald-700 dark:text-emerald-300">Day Started</div>
                      <div className="text-[11px] text-emerald-700/80 dark:text-emerald-400 leading-snug">
                        {resolvedAddresses[String(selectedRecord.punchInLocation ?? "").trim()] ||
                          String(selectedRecord.punchInLocation || "Location captured")}
                      </div>
                    </div>
                  </div>
                )}

                {String(selectedRecord.punchOutTime ?? "").trim() && (
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center pt-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    </div>
                    <div className="w-16 pt-1 text-[11px] font-semibold text-gray-500 shrink-0">
                      {String(selectedRecord.punchOutTime)}
                    </div>
                    <div className="flex-1 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-2.5 text-xs space-y-0.5">
                      <div className="font-bold text-rose-700 dark:text-rose-300">Day Ended</div>
                      <div className="text-[11px] text-rose-700/80 dark:text-rose-400 leading-snug">
                        {resolvedAddresses[String(selectedRecord.punchOutLocation ?? "").trim()] ||
                          String(selectedRecord.punchOutLocation || "Location captured")}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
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
          onView={master.permissions.allowView ? master.handleView : undefined}
          onEdit={undefined}
          onDelete={undefined}
        />
      )}

      <AddAttendance
        isOpen={master.isDrawerOpen}
        onClose={master.handleCloseDrawer}
        recordIdToEdit={master.editId}
        selectedRow={master.selectedRow}
        onSaveSuccess={master.handleSaveSuccess}
        onSaveError={master.handleSaveError}
        isViewMode={master.isViewMode}
        canEdit={master.permissions.allowEdit}
        onSwitchToEdit={master.switchToEdit}
        addSettings={master.addSettings}
      />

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
        itemName={String(master.deleteTarget?.userName ?? "Attendance Entry")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}

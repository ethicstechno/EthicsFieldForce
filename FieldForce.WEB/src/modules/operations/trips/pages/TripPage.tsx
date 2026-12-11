import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFlagCheckered,
  faLocationCrosshairs,
  faPlay,
  faSpinner,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import { FormInput, FormSelect } from "../../../../common/components/Forms";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import { calculateDistanceKM } from "../../../../common/utils/geoDistance";
import { getTodayAttendance } from "../../attendance/services/AttendanceService";
import { reverseGeocodeCoords } from "../../dayLog/services/DayLogService";
import AddTrip from "../components/AddTrip";
import { getTripVehicleTypes, tripEnd, tripList, tripStart } from "../services/TripService";
import type { TripItem } from "../types/Trip.types";

const DEFAULT_COLUMNS: ColumnDef<TripItem>[] = [
  { key: "vehicleTypeName", label: "Vehicle Type" },
  {
    key: "tripStartTime",
    label: "Start Time",
    render: (_val, row) => {
      const r = row as Record<string, unknown>;
      const dt = [r.tripStartDate ?? r.tripDate, r.tripStartTime ?? r.tripTime]
        .filter((x) => String(x ?? "").trim() !== "")
        .join(" ");
      return dt || String(r.createDateTime ?? "") || "—";
    },
  },
  {
    key: "tripEndTime",
    label: "End Time",
    render: (_val, row) => {
      const r = row as Record<string, unknown>;
      const dt = [r.tripEndDate, r.tripEndTime]
        .filter((x) => String(x ?? "").trim() !== "")
        .join(" ");
      return dt || String(r.tripCompletionDateTime ?? "") || "—";
    },
  },
  {
    key: "totalKM",
    label: "Total KM",
    render: (val, row) => {
      const r = row as Record<string, unknown>;
      return String(val ?? r.totalTripKM ?? r.actualKM ?? 0);
    },
  },
];

function captureGpsCoords(): Promise<{ lat: number; lng: number; location: string }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not supported in this browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const address = await reverseGeocodeCoords(lat, lng);
        resolve({ lat, lng, location: address || `${lat}, ${lng}` });
      },
      (err) => {
        reject(new Error(err.message || "Unable to fetch GPS location. Please allow location permission."));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result ?? "");
      const idx = raw.indexOf("base64,");
      resolve(idx >= 0 ? raw.slice(idx + 7) : raw);
    };
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

export default function TripPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);

  const [attendanceChecked, setAttendanceChecked] = useState(false);
  const [canOperateTrip, setCanOperateTrip] = useState(true);
  const [vehicleTypes, setVehicleTypes] = useState<{ id: number; name: string }[]>([]);
  const [gps, setGps] = useState<{ lat: number; lng: number; location: string }>({ lat: 0, lng: 0, location: "" });

  // Start Trip form state
  const [vehicleTypeId, setVehicleTypeId] = useState<number>(0);
  const [startMeter, setStartMeter] = useState<string>("");
  const [startPhoto, setStartPhoto] = useState<string>("");

  // End Trip form state
  const [endMeter, setEndMeter] = useState<string>("");
  const [endPhoto, setEndPhoto] = useState<string>("");
  const [endRemarks, setEndRemarks] = useState<string>("");

  const [submitting, setSubmitting] = useState(false);

  const listService = useCallback(() => tripList(userId), [userId]);

  const master = useMasterPage<TripItem>({
    defaultTitle: "Trip & Meter Reading",
    defaultSubtitle: "Monitor field trips, start/end odometer readings, and distance.",
    formId: 231,
    listService,
    idField: "tripId",
    nameField: "vehicleTypeName",
  });

  const refreshGps = useCallback(() => {
    captureGpsCoords()
      .then((coords) => setGps(coords))
      .catch(() => {
        // user can click refresh GPS later
      });
  }, []);

  useEffect(() => {
    refreshGps();
  }, [refreshGps]);

  useEffect(() => {
    if (!userId) return;
    getTodayAttendance(userId)
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          const r = res[0];
          const punchedIn = Number(r.attendanceId ?? 0) > 0;
          const punchedOut = Boolean(String(r.punchOutTime ?? "").trim());
          setCanOperateTrip(punchedIn && !punchedOut);
        } else {
          setCanOperateTrip(false);
        }
      })
      .catch(() => setCanOperateTrip(true))
      .finally(() => setAttendanceChecked(true));

    getTripVehicleTypes(userId)
      .then((res) => {
        if (Array.isArray(res)) {
          setVehicleTypes(
            res.map((v) => ({
              id: Number(v.vehicleTypeId ?? v.keyId ?? v.id ?? 0),
              name: String(v.vehicleTypeName ?? v.keyName ?? v.name ?? ""),
            }))
          );
        }
      })
      .catch(() => { });
  }, [userId]);

  const activeTrip = useMemo(() => {
    return master.allData.find((t) => {
      const hasEnd = Boolean(String(t.endDateTime ?? t.tripCompletionDateTime ?? "").trim());
      const completed = Boolean(t.isTripCompleted);
      return Number(t.tripId ?? 0) > 0 && !hasEnd && !completed;
    });
  }, [master.allData]);

  const selectedVehicleName = useMemo(() => {
    if (activeTrip) return String(activeTrip.vehicleTypeName ?? "");
    return vehicleTypes.find((v) => v.id === vehicleTypeId)?.name ?? "";
  }, [activeTrip, vehicleTypes, vehicleTypeId]);

  const isMeterOptional = useMemo(() => {
    const lower = selectedVehicleName.trim().toLowerCase();
    return lower === "n/a" || lower === "other" || lower === "";
  }, [selectedVehicleName]);

  const handleStartTrip = async () => {
    if (!vehicleTypeId) {
      master.showToast("Please select Vehicle Type.", "danger");
      return;
    }
    if (!isMeterOptional && (startMeter.trim() === "" || Number(startMeter) < 0)) {
      master.showToast("Please enter Start Meter Reading.", "danger");
      return;
    }
    if (!isMeterOptional && !startPhoto) {
      master.showToast("Please upload Start Meter Reading photo.", "danger");
      return;
    }
    setSubmitting(true);
    try {
      const coords = gps.lat && gps.lng ? gps : await captureGpsCoords();
      setGps(coords);
      const res = await tripStart({
        tripId: 0,
        userId,
        vehicleTypeId,
        fromPlace: coords.location,
        fromPlaceLatitude: coords.lat,
        fromPlaceLongitude: coords.lng,
        startMeterReading: Number(startMeter || 0),
        startMeterReadingPhoto: startPhoto,
      });
      if (res?.success === true || Number(res?.tripId ?? 0) > 0) {
        master.showToast(String(res.returnMessage || "Trip started successfully."), "success");
        setVehicleTypeId(0);
        setStartMeter("");
        setStartPhoto("");
        await master.refresh();
      } else {
        master.showToast(String(res?.returnMessage || "Failed to start trip."), "danger");
      }
    } catch (err) {
      master.showToast(err instanceof Error ? err.message : "Failed to start trip.", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndTrip = async () => {
    if (!activeTrip) return;
    if (!isMeterOptional && (endMeter.trim() === "" || Number(endMeter) < 0)) {
      master.showToast("Please enter End Meter Reading.", "danger");
      return;
    }
    if (!isMeterOptional && !endPhoto) {
      master.showToast("Please upload End Meter Reading photo.", "danger");
      return;
    }
    setSubmitting(true);
    try {
      const coords = await captureGpsCoords();
      setGps(coords);
      const startLat = Number(activeTrip.fromPlaceLatitude ?? activeTrip.startTripLatitude ?? 0);
      const startLng = Number(activeTrip.fromPlaceLongitude ?? activeTrip.startTripLongitude ?? 0);
      const totalTripKM = calculateDistanceKM(startLat, startLng, coords.lat, coords.lng);
      const res = await tripEnd({
        tripId: Number(activeTrip.tripId ?? 0),
        userId,
        endTripLocation: coords.location,
        endTripLatitude: coords.lat,
        endTripLongitude: coords.lng,
        endMeterReading: Number(endMeter || 0),
        endMeterReadingPhoto: endPhoto,
        totalTripKM,
        remarks: endRemarks.trim(),
      });
      if (res?.success === true) {
        master.showToast(String(res.returnMessage || "Trip ended successfully."), "success");
        setEndMeter("");
        setEndPhoto("");
        setEndRemarks("");
        await master.refresh();
      } else {
        master.showToast(String(res?.returnMessage || "Failed to end trip."), "danger");
      }
    } catch (err) {
      master.showToast(err instanceof Error ? err.message : "Failed to end trip.", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const columns = useMemo(
    () => buildColumnsFromControlSettings<TripItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  return (
    <div className="space-y-2">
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

      {attendanceChecked && !canOperateTrip && !activeTrip && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-200">
          <span className="inline-flex items-center gap-2 font-medium">
            <FontAwesomeIcon icon={faTriangleExclamation} className="text-amber-600" />
            Please punch in your attendance for today (and ensure you have not punched out) before starting a trip.
          </span>
          <button
            type="button"
            onClick={() => navigate("/attendance")}
            className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold"
          >
            Go to Attendance Entry
          </button>
        </div>
      )}

      {/* Start Trip / End Trip Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-line dark:border-slate-800 p-2 shadow-sm space-y-2">
        {!activeTrip ? (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-primary uppercase tracking-wide">Start New Trip</h3>
              <button
                type="button"
                onClick={refreshGps}
                className="text-[11px] text-primary hover:underline inline-flex items-center gap-1"
              >
                <FontAwesomeIcon icon={faLocationCrosshairs} />
                Refresh GPS
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-3">
                <FormInput
                  label="From Place"
                  required
                  disabled
                  value={gps.location || "Fetching GPS..."}
                  onChange={() => { }}
                />
              </div>

              <div className="md:col-span-3">
                <FormSelect
                  label="Vehicle Type"
                  required
                  value={vehicleTypeId || ""}
                  onChange={(val) => setVehicleTypeId(Number(val) || 0)}
                  options={vehicleTypes.map((v) => ({ label: v.name, value: v.id }))}
                  placeholder="Select Vehicle Type"
                />
              </div>

              <div className="md:col-span-3">
                <FormInput
                  label="Start Meter Reading"
                  type="number"
                  required={!isMeterOptional}
                  value={startMeter}
                  onChange={setStartMeter}
                  placeholder="0"
                />
              </div>

              <div className="md:col-span-3 space-y-1">
                <label className="text-[12px] font-semibold text-gray-700 dark:text-slate-300 flex items-center gap-1">
                  <span>Start Meter Photo</span>
                  {!isMeterOptional && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void fileToBase64(f).then(setStartPhoto);
                  }}
                  className="block w-full px-2 py-1 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-secondary-sub file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                disabled={submitting || (attendanceChecked && !canOperateTrip)}
                onClick={() => void handleStartTrip()}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <FontAwesomeIcon icon={submitting ? faSpinner : faPlay} spin={submitting} />
                <span>{submitting ? "Starting..." : "Start Trip"}</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-rose-600 uppercase tracking-wide">
                Active Trip In Progress (Trip #{String(activeTrip.tripId)})
              </h3>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                {String(activeTrip.vehicleTypeName ?? "")} Â· Started: {String(activeTrip.startDateTime ?? "")}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-3">
                <FormInput
                  label="End Meter Reading"
                  type="number"
                  required={!isMeterOptional}
                  value={endMeter}
                  onChange={setEndMeter}
                  placeholder="0"
                />
              </div>

              <div className="md:col-span-4 space-y-1">
                <label className="text-[12px] font-semibold text-gray-700 dark:text-slate-300 flex items-center gap-1">
                  <span>End Meter Photo</span>
                  {!isMeterOptional && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void fileToBase64(f).then(setEndPhoto);
                  }}
                  className="block w-full px-2 py-1 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-secondary-sub file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary"
                />
              </div>

              <div className="md:col-span-5">
                <FormInput
                  label="Remarks"
                  maxLength={50}
                  value={endRemarks}
                  onChange={setEndRemarks}
                  placeholder="Enter remarks..."
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleEndTrip()}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <FontAwesomeIcon icon={submitting ? faSpinner : faFlagCheckered} spin={submitting} />
                <span>{submitting ? "Ending..." : "End Trip"}</span>
              </button>
            </div>
          </>
        )}
      </div>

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

      <AddTrip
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
        itemName={String(master.deleteTarget?.vehicleTypeName ?? "Trip & Meter Reading")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}

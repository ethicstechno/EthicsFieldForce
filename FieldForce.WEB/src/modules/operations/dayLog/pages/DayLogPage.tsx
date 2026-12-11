import { useCallback, useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleExclamation, faCircleCheck, faCircleInfo, faXmark } from "@fortawesome/free-solid-svg-icons";
import { ToastContainer, type ToastMessage } from "../../../../common/components/Toast";
import { useAuth } from "../../../../common/hooks/useAuth";
import { usePageParams } from "../../../../common/hooks/usePageParams";
import { calculateDistanceKM } from "../../../../common/utils/geoDistance";
import ClockCard from "../components/ClockCard";
import CalendarCard from "../components/CalendarCard";
import { StartDayForm, EndDayForm } from "../components/StartDayForm";
import SelfieModal from "../components/SelfieModal";
import DayLogDetailView from "../components/DayLogDetailView";
import {
  getDayLogMonthStatus,
  getDayLogTodayStatus,
  getTravelModes,
  insertUpdateDayLog,
  reverseGeocodeCoords,
  uploadDayLogFiles,
} from "../services/DayLogService";
import type { DayLogModel, DayLogMonthEntry, TravelModeOption } from "../types/DayLog.types";

function toYyyyMmDd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function toLocalISOString(d: Date = new Date()): string {
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, "0")}`
  );
}

export default function DayLogPage() {
  const { user } = useAuth();
  const userObj = (user as Record<string, unknown> | null) ?? {};
  const userId = Number(userObj.userID ?? userObj.userId ?? userObj.userMasterId ?? 0);
  const { formId } = usePageParams();
  const sourceFormId = formId || 231;

  const todayStr = toYyyyMmDd(new Date());
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const [todayLog, setTodayLog] = useState<DayLogModel | null>(null);
  const [hasPunchedIn, setHasPunchedIn] = useState(false);
  const [isDayEnd, setIsDayEnd] = useState(false);
  const [selectedDateLog, setSelectedDateLog] = useState<DayLogModel | null>(null);
  const [loadingSelectedDate, setLoadingSelectedDate] = useState(false);

  const [monthEntries, setMonthEntries] = useState<DayLogMonthEntry[]>([]);
  const [loadingMonth, setLoadingMonth] = useState(false);
  const [travelModes, setTravelModes] = useState<TravelModeOption[]>([]);

  const [travelModeId, setTravelModeId] = useState<number>(0);
  const [startReading, setStartReading] = useState("");
  const [startReadingPhotoPath, setStartReadingPhotoPath] = useState("");
  const [startRemarks, setStartRemarks] = useState("");

  const [endReading, setEndReading] = useState("");
  const [endReadingPhotoPath, setEndReadingPhotoPath] = useState("");
  const [endRemarks, setEndRemarks] = useState("");

  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [geoAddress, setGeoAddress] = useState("");

  const [busy, setBusy] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [selfieMode, setSelfieMode] = useState<"punchin" | "punchout" | null>(null);
  const [alertMsg, setAlertMsg] = useState<{ text: string; type: "error" | "success" | "info" } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: "success" | "danger" = "success") => {
    setAlertMsg({ text: message, type: type === "danger" ? "error" : "success" });
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const refreshLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setLatitude(lat);
        setLongitude(lng);
        setGeoAddress(`${lat}, ${lng}`);
        void reverseGeocodeCoords(lat, lng).then((addr) => {
          if (addr) setGeoAddress(addr);
        });
      },
      () => {
        // Ignore geolocation errors
      },
      { timeout: 6000 }
    );
  }, []);

  const loadToday = useCallback(async () => {
    if (userId <= 0) return;
    try {
      const res = await getDayLogTodayStatus(userId, todayStr);
      const data = res?.data;
      setHasPunchedIn(Boolean(data?.hasPunchedIn));
      setIsDayEnd(Boolean(data?.isDayEnd));
      const log = data?.dayLog ?? null;
      setTodayLog(log);
      if (selectedDate === todayStr) {
        setSelectedDateLog(log);
      }
      if (log) {
        setTravelModeId(Number(log.travelModeId ?? 0));
        setStartReading(log.startReading != null ? String(log.startReading) : "");
        setStartReadingPhotoPath(String(log.startReadingPhotoPath ?? ""));
        setStartRemarks(String(log.startRemarks ?? ""));
        setEndReading(log.endReading != null ? String(log.endReading) : "");
        setEndReadingPhotoPath(String(log.endReadingPhotoPath ?? ""));
        setEndRemarks(String(log.endRemarks ?? ""));
      }
    } catch {
      showToast("Failed to load today's day log.", "danger");
    }
  }, [userId, todayStr, selectedDate, showToast]);

  const loadMonth = useCallback(async () => {
    if (userId <= 0) return;
    setLoadingMonth(true);
    try {
      const res = await getDayLogMonthStatus(userId, calYear, calMonth);
      setMonthEntries(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setMonthEntries([]);
    } finally {
      setLoadingMonth(false);
    }
  }, [userId, calYear, calMonth]);

  const loadDateDetail = useCallback(
    async (isoDate: string) => {
      setSelectedDate(isoDate);
      if (userId <= 0) return;
      setLoadingSelectedDate(true);
      try {
        const res = await getDayLogTodayStatus(userId, isoDate);
        setSelectedDateLog(res?.data?.dayLog ?? null);
      } catch {
        setSelectedDateLog(null);
      } finally {
        setLoadingSelectedDate(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    refreshLocation();
    void loadToday();
    void getTravelModes(userId).then(setTravelModes);
  }, [refreshLocation, loadToday, userId]);

  useEffect(() => {
    void loadMonth();
  }, [loadMonth]);

  const mapDistanceKM =
    todayLog?.startGeoLatitude && todayLog?.startGeoLongitude && latitude && longitude
      ? calculateDistanceKM(
        Number(todayLog.lastGeoLatitude ?? todayLog.startGeoLatitude),
        Number(todayLog.lastGeoLongitude ?? todayLog.startGeoLongitude),
        latitude,
        longitude
      )
      : Number(todayLog?.totalMapDistanceKM ?? 0);

  const handleUploadReadingPhoto = async (file: File, target: "start" | "end") => {
    setUploadingPhoto(true);
    try {
      const res = await uploadDayLogFiles([file], sourceFormId, todayLog?.dayLogId ?? 0);
      const url = res?.data?.[0]?.url ?? "";
      if (url) {
        if (target === "start") setStartReadingPhotoPath(url);
        else setEndReadingPhotoPath(url);
        showToast("Odometer photo uploaded.", "success");
      } else {
        showToast("Upload failed.", "danger");
      }
    } catch {
      showToast("Failed to upload photo.", "danger");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmitSelfie = async (file: File | null) => {
    const mode = selfieMode;
    setSelfieMode(null);
    if (!mode || userId <= 0) return;

    setBusy(true);
    try {
      let selfieUrl = "";
      if (file) {
        try {
          const upRes = await uploadDayLogFiles([file], sourceFormId, todayLog?.dayLogId ?? 0);
          selfieUrl = upRes?.data?.[0]?.url ?? "";
        } catch {
          // Proceed if upload is unavailable
        }
      }

      const nowIso = toLocalISOString();
      if (mode === "punchin") {
        const res = await insertUpdateDayLog({
          dayLogId: 0,
          userMasterId: userId,
          logDate: todayStr,
          isDayEnd: false,
          startDateTime: nowIso,
          startGeoLatitude: latitude || 0,
          startGeoLongitude: longitude || 0,
          startGeoAddress: geoAddress || "",
          startSelfiePhotoFilePath: selfieUrl,
          travelModeId: travelModeId || null,
          startReading: startReading ? Number(startReading) : null,
          startReadingPhotoPath: startReadingPhotoPath || null,
          startRemarks: startRemarks || null,
          clientId: 1,
          sourceFormId,
          isActive: true,
          isDeleted: false,
          createdByUserMasterId: userId,
        });
        if (res?.code === 200) {
          showToast(res.message || "Punched in successfully.", "success");
          await Promise.all([loadToday(), loadMonth()]);
        } else {
          showToast(res?.message || "Punch in failed.", "danger");
        }
      } else {
        const startReadNum = Number(todayLog?.startReading ?? startReading ?? 0);
        const endReadNum = endReading ? Number(endReading) : 0;
        const readingDiff = endReadNum > 0 ? Math.max(0, endReadNum - startReadNum) : 0;

        const res = await insertUpdateDayLog({
          dayLogId: Number(todayLog?.dayLogId ?? 0),
          userMasterId: userId,
          logDate: todayStr,
          isDayEnd: true,
          endDateTime: nowIso,
          endGeoLatitude: latitude || 0,
          endGeoLongitude: longitude || 0,
          endGeoAddress: geoAddress || "",
          endSelfiePhotoFilePath: selfieUrl,
          endReading: endReading ? endReadNum : null,
          endReadingPhotoPath: endReadingPhotoPath || null,
          endRemarks: endRemarks || null,
          totalReadingDifferenceKM: readingDiff,
          totalMapDistanceKM: mapDistanceKM,
          clientId: 1,
          sourceFormId,
          isActive: true,
          isDeleted: false,
          createdByUserMasterId: userId,
          updatedByUserMasterId: userId,
        });
        if (res?.code === 200) {
          showToast(res.message || "Punched out successfully.", "success");
          await Promise.all([loadToday(), loadMonth()]);
        } else {
          showToast(res?.message || "Punch out failed.", "danger");
        }
      }
    } catch {
      showToast("Failed to save Day Log.", "danger");
    } finally {
      setBusy(false);
    }
  };

  const selectedTravelModeObj = travelModes.find(
    (m) => Number(m.travelModeId ?? m.vehicleTypeId ?? 0) === Number(travelModeId)
  ) as Record<string, unknown> | undefined;
  const readingReqVal = Number(
    selectedTravelModeObj?.readingReuiredVal ??
    selectedTravelModeObj?.readingRequiredVal ??
    selectedTravelModeObj?.isMeterReading ??
    0
  );

  const handleUpdateStartDetails = async () => {
    if (!todayLog?.dayLogId || userId <= 0) return;
    if (!travelModeId || travelModeId <= 0) {
      showToast("Please select Travel Type.", "danger");
      return;
    }
    if (readingReqVal >= 1 && !String(startReading).trim()) {
      showToast("Please enter Start Meter Reading.", "danger");
      return;
    }
    if (readingReqVal >= 2 && !startReadingPhotoPath) {
      showToast("Please upload Start Meter Reading Photo.", "danger");
      return;
    }
    setBusy(true);
    try {
      const res = await insertUpdateDayLog({
        dayLogId: todayLog.dayLogId,
        userMasterId: userId,
        logDate: todayStr,
        isDayEnd: false,
        travelModeId: travelModeId || null,
        startReading: startReading ? Number(startReading) : null,
        startReadingPhotoPath: startReadingPhotoPath || null,
        startRemarks: startRemarks || null,
        isActive: true,
        isDeleted: false,
        createdByUserMasterId: userId,
        updatedByUserMasterId: userId,
      });
      if (res?.code === 200) {
        showToast(res.message || "Travel details saved.", "success");
        await loadToday();
      } else {
        showToast(res?.message || "Failed to update.", "danger");
      }
    } catch {
      showToast("Failed to save travel details.", "danger");
    } finally {
      setBusy(false);
    }
  };

  const hasSavedTravelMode = Number(todayLog?.travelModeId ?? 0) > 0;

  const handleEndDayClick = () => {
    if (!hasSavedTravelMode) {
      showToast("Please save your Start Travel Details before ending your day.", "danger");
      return;
    }
    const startReadNum = Number(todayLog?.startReading ?? startReading ?? 0);
    const endReadStr = String(endReading).trim();
    const endReadNum = Number(endReadStr);
    if (readingReqVal >= 1 && !endReadStr) {
      showToast("Please enter End Meter Reading.", "danger");
      return;
    }
    if (endReadStr && !Number.isNaN(endReadNum) && endReadNum < startReadNum) {
      showToast("End Meter Reading cannot be less than Start Meter Reading.", "danger");
      return;
    }
    if (readingReqVal >= 2 && !endReadingPhotoPath) {
      showToast("Please upload End Meter Reading Photo.", "danger");
      return;
    }
    setAlertMsg(null);
    setSelfieMode("punchout");
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">Day Log</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Column: Alert + Start/End Button + Travel Details */}
        <div className="lg:col-span-4 space-y-2">
          {alertMsg && (
            <div
              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-medium ${alertMsg.type === "error"
                  ? "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300"
                  : alertMsg.type === "info"
                    ? "bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300"
                    : "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                }`}
            >
              <div className="flex items-center gap-2">
                <FontAwesomeIcon
                  icon={
                    alertMsg.type === "error"
                      ? faCircleExclamation
                      : alertMsg.type === "info"
                        ? faCircleInfo
                        : faCircleCheck
                  }
                  className="shrink-0"
                />
                <span>{alertMsg.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setAlertMsg(null)}
                className="opacity-70 hover:opacity-100 p-0.5"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
          )}

          <ClockCard
            hasPunchedIn={hasPunchedIn}
            isDayEnd={isDayEnd}
            startDateTime={todayLog?.startDateTime}
            endDateTime={todayLog?.endDateTime}
            geoAddress={geoAddress}
            latitude={latitude}
            longitude={longitude}
            busy={busy}
            onPunchIn={() => {
              if (isDayEnd) {
                setAlertMsg({
                  text: "You have already ended your day. No further punch-in is allowed for today.",
                  type: "info",
                });
                return;
              }
              setAlertMsg(null);
              setSelfieMode("punchin");
            }}
            onPunchOut={handleEndDayClick}
          />

          {hasPunchedIn && !hasSavedTravelMode && (
            <StartDayForm
              travelModes={travelModes}
              travelModeId={travelModeId}
              startReading={startReading}
              startReadingPhotoPath={startReadingPhotoPath}
              startRemarks={startRemarks}
              isDayEnd={isDayEnd}
              busy={busy}
              uploadingPhoto={uploadingPhoto}
              onTravelModeChange={setTravelModeId}
              onStartReadingChange={setStartReading}
              onStartRemarksChange={setStartRemarks}
              onUploadStartPhoto={(f) => void handleUploadReadingPhoto(f, "start")}
              onSaveTravelDetails={() => void handleUpdateStartDetails()}
            />
          )}

          {hasPunchedIn && hasSavedTravelMode && (
            <EndDayForm
              travelModes={travelModes}
              travelModeId={Number(todayLog?.travelModeId ?? travelModeId ?? 0)}
              endReading={endReading}
              endReadingPhotoPath={endReadingPhotoPath}
              endRemarks={endRemarks}
              isDayEnd={isDayEnd}
              uploadingPhoto={uploadingPhoto}
              onEndReadingChange={setEndReading}
              onEndRemarksChange={setEndRemarks}
              onUploadEndPhoto={(f) => void handleUploadReadingPhoto(f, "end")}
            />
          )}
        </div>

        {/* Middle Column: Monthly Calendar */}
        <div className="lg:col-span-4">
          <CalendarCard
            year={calYear}
            month={calMonth}
            selectedDate={selectedDate}
            entries={monthEntries}
            loading={loadingMonth}
            onChangeMonth={(y, m) => {
              setCalYear(y);
              setCalMonth(m);
            }}
            onSelectDate={(d) => void loadDateDetail(d)}
          />
        </div>

        {/* Right Column: Timeline */}
        <div className="lg:col-span-4">
          <DayLogDetailView
            selectedDate={selectedDate}
            dayLog={selectedDateLog}
            travelModes={travelModes}
            loading={loadingSelectedDate}
          />
        </div>
      </div>

      <SelfieModal
        isOpen={Boolean(selfieMode)}
        title={selfieMode === "punchout" ? "End Day Selfie" : "Start Day Selfie"}
        onClose={() => setSelfieMode(null)}
        onCapture={(file) => void handleSubmitSelfie(file)}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

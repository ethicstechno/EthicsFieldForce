import { API_CONFIG } from "../../../../common/config/api.config";
import type { DayLogModel, TravelModeOption } from "../types/DayLog.types";

interface DayLogDetailViewProps {
  selectedDate: string;
  dayLog: DayLogModel | null;
  travelModes?: TravelModeOption[];
  loading?: boolean;
}

function buildImgUrl(path?: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob:") || path.startsWith("data:")) return path;
  return `${API_CONFIG.baseUrl.replace(/\/$/, "")}/${path.replace(/^\/+/, "")}`;
}

function fmtTime(val?: string | null): string {
  if (!val) return "--:--";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function fmtHeadingDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}

export default function DayLogDetailView({
  selectedDate,
  dayLog,
  travelModes = [],
  loading = false,
}: DayLogDetailViewProps) {
  const travelModeLabel = (() => {
    if (!dayLog?.travelModeId) return "Select Travel Mode";
    const found = travelModes.find(
      (m) => Number(m.travelModeId ?? m.vehicleTypeId ?? 0) === Number(dayLog.travelModeId)
    );
    return found ? String(found.travelModeName ?? found.vehicleTypeName ?? "") : "Select Travel Mode";
  })();

  const startSelfie = buildImgUrl(dayLog?.startSelfiePhotoFilePath);
  const endSelfie = buildImgUrl(dayLog?.endSelfiePhotoFilePath);
  const startMeter = buildImgUrl(dayLog?.startReadingPhotoPath);
  const endMeter = buildImgUrl(dayLog?.endReadingPhotoPath);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs h-full flex flex-col">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Timeline</h3>
        <p className="text-xs text-slate-400 mt-0.5">{fmtHeadingDate(selectedDate)}</p>
      </div>

      {loading ? (
        <div className="text-xs text-slate-400 py-8 text-center">Loading timeline...</div>
      ) : !dayLog ? (
        <div className="text-xs text-slate-400 py-8 text-center">
          No activity recorded for this date.
        </div>
      ) : (
        <div className="space-y-2">
          {/* Day Started Item */}
          <div className="flex items-start gap-3">
            <div className="flex items-center gap-2 pt-1 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-semibold text-slate-500 w-14 tabular-nums">
                {fmtTime(dayLog.startDateTime)}
              </span>
            </div>

            <div className="flex-1 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50 p-3.5 space-y-1.5">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                Day Started
              </div>
              <div className="text-[11px] text-emerald-600/90 dark:text-emerald-400">
                {dayLog.startGeoAddress ||
                  (dayLog.startGeoLatitude ? `${dayLog.startGeoLatitude}, ${dayLog.startGeoLongitude}` : "Address not found")}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  Type: <strong className="text-slate-700 dark:text-slate-200">{travelModeLabel}</strong>
                </span>
                {dayLog.startReading != null && (
                  <span>
                    Meter: <strong className="text-slate-700 dark:text-slate-200">{dayLog.startReading} km</strong>
                  </span>
                )}
              </div>
              {dayLog.startRemarks && (
                <div className="text-[11px] text-slate-500">Remark: {dayLog.startRemarks}</div>
              )}
              {(startSelfie || startMeter) && (
                <div className="flex items-center gap-2 pt-1">
                  {startSelfie && (
                    <a href={startSelfie} target="_blank" rel="noreferrer">
                      <img src={startSelfie} alt="Start selfie" className="w-10 h-10 rounded-lg object-cover border" />
                    </a>
                  )}
                  {startMeter && (
                    <a href={startMeter} target="_blank" rel="noreferrer">
                      <img src={startMeter} alt="Start meter" className="w-10 h-10 rounded-lg object-cover border" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Day Ended Item */}
          {dayLog.isDayEnd && (
            <div className="flex items-start gap-3">
              <div className="flex items-center gap-2 pt-1 shrink-0">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span className="text-[11px] font-semibold text-slate-500 w-14 tabular-nums">
                  {fmtTime(dayLog.endDateTime)}
                </span>
              </div>

              <div className="flex-1 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/50 p-3.5 space-y-1.5">
                <div className="text-xs font-bold text-rose-700 dark:text-rose-300">
                  Day Ended
                </div>
                <div className="text-[11px] text-rose-600/90 dark:text-rose-400">
                  {dayLog.endGeoAddress ||
                    (dayLog.endGeoLatitude ? `${dayLog.endGeoLatitude}, ${dayLog.endGeoLongitude}` : "Address not found")}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  {dayLog.endReading != null && (
                    <span>
                      End Meter: <strong className="text-slate-700 dark:text-slate-200">{dayLog.endReading} km</strong>
                    </span>
                  )}
                  <span>
                    Diff: <strong className="text-slate-700 dark:text-slate-200">{Number(dayLog.totalReadingDifferenceKM ?? 0).toFixed(2)} km</strong>
                  </span>
                  {dayLog.workingMinutes != null && (
                    <span>
                      Duration:{" "}
                      <strong className="text-slate-700 dark:text-slate-200">
                        {Math.floor(dayLog.workingMinutes / 60)}h {dayLog.workingMinutes % 60}m
                      </strong>
                    </span>
                  )}
                </div>
                {dayLog.endRemarks && (
                  <div className="text-[11px] text-slate-500">Remark: {dayLog.endRemarks}</div>
                )}
                {(endSelfie || endMeter) && (
                  <div className="flex items-center gap-2 pt-1">
                    {endSelfie && (
                      <a href={endSelfie} target="_blank" rel="noreferrer">
                        <img src={endSelfie} alt="End selfie" className="w-10 h-10 rounded-lg object-cover border" />
                      </a>
                    )}
                    {endMeter && (
                      <a href={endMeter} target="_blank" rel="noreferrer">
                        <img src={endMeter} alt="End meter" className="w-10 h-10 rounded-lg object-cover border" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFingerprint, faClock, faLocationDot } from "@fortawesome/free-solid-svg-icons";

interface ClockCardProps {
  hasPunchedIn: boolean;
  isDayEnd: boolean;
  startDateTime?: string | null;
  endDateTime?: string | null;
  geoAddress?: string;
  latitude?: number;
  longitude?: number;
  busy?: boolean;
  onPunchIn: () => void;
  onPunchOut: () => void;
}

function fmtTime(val?: string | null): string {
  if (!val) return "--:--";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "--:--";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function ClockCard({
  hasPunchedIn,
  isDayEnd,
  startDateTime,
  endDateTime,
  geoAddress,
  latitude = 0,
  longitude = 0,
  busy = false,
  onPunchIn,
  onPunchOut,
}: ClockCardProps) {
  const hasLocation = Boolean(geoAddress) || (latitude !== 0 && longitude !== 0);
  const isEndDayMode = hasPunchedIn && !isDayEnd;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col items-center gap-5">
      <style>{`
        @keyframes ffScannerLine {
          0% { top: 14%; opacity: 0.25; }
          50% { top: 82%; opacity: 1; }
          100% { top: 14%; opacity: 0.25; }
        }
        .ff-scanner-line {
          animation: ffScannerLine 1.4s ease-in-out infinite;
        }
      `}</style>

      {/* Center Circular Fingerprint Button with 114x114 Outer Ring */}
      <div className="pt-1">
        <div
          className={`relative w-[114px] h-[114px] rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
            busy
              ? "border-cyan-400/80 shadow-[0_0_24px_rgba(34,211,238,0.35)]"
              : isEndDayMode
              ? "border-rose-400/50 shadow-[0_0_20px_rgba(244,63,94,0.22)]"
              : "border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.22)]"
          }`}
        >
          <button
            type="button"
            disabled={busy}
            onClick={isEndDayMode ? onPunchOut : onPunchIn}
            className={`group relative overflow-hidden w-[104px] h-[104px] rounded-full flex flex-col items-center justify-center gap-1.5 text-white transition-all duration-300 ${
              busy
                ? "scale-95 bg-slate-800 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)] cursor-wait"
                : isEndDayMode
                ? "bg-gradient-to-br from-rose-500 to-red-600 hover:scale-105 active:scale-95 shadow-lg shadow-rose-500/30"
                : "bg-gradient-to-br from-emerald-500 to-teal-600 hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/30"
            }`}
          >
            <FontAwesomeIcon
              icon={faFingerprint}
              className={`text-3xl transition-transform duration-300 ${
                busy ? "animate-pulse text-cyan-400" : "group-hover:scale-110"
              }`}
            />
            <span className="text-[10px] font-bold tracking-wider uppercase">
              {busy ? "SCANNING..." : isEndDayMode ? "END DAY" : "START DAY"}
            </span>

            {busy && (
              <span className="ff-scanner-line pointer-events-none absolute left-2 right-2 h-0.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />
            )}
          </button>
        </div>
      </div>

      {/* Start / End Time Pills */}
      <div className="w-full grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60">
          <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <FontAwesomeIcon icon={faClock} className="text-[11px]" />
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-100 tabular-nums">
            {fmtTime(startDateTime)}
          </span>
        </div>

        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/60">
          <span className="w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
            <FontAwesomeIcon icon={faClock} className="text-[11px]" />
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-100 tabular-nums">
            {fmtTime(endDateTime)}
          </span>
        </div>
      </div>

      {/* Location Check Footer */}
      <div className="w-full pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wide text-slate-400 dark:text-slate-500 uppercase">
        <FontAwesomeIcon icon={faLocationDot} className={hasLocation ? "text-emerald-500" : "text-slate-400"} />
        <span className="truncate max-w-[260px]">
          {hasLocation ? `LOCATION: ${geoAddress || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`}` : "LOCATION CHECK: REQUIRED"}
        </span>
      </div>
    </div>
  );
}

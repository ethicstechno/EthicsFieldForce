import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCamera, faChevronDown, faChevronUp } from "@fortawesome/free-solid-svg-icons";
import { FormInput, FormSelect, FormTextarea, type FormOption } from "../../../../common/components/Forms";
import type { TravelModeOption } from "../types/DayLog.types";

interface StartDayFormProps {
  travelModes: TravelModeOption[];
  travelModeId: number;
  startReading: string;
  startReadingPhotoPath: string;
  startRemarks: string;
  isDayEnd: boolean;
  busy?: boolean;
  uploadingPhoto?: boolean;
  onTravelModeChange: (id: number) => void;
  onStartReadingChange: (val: string) => void;
  onStartRemarksChange: (val: string) => void;
  onUploadStartPhoto: (file: File) => void;
  onSaveTravelDetails: () => void;
}

export function StartDayForm({
  travelModes,
  travelModeId,
  startReading,
  startReadingPhotoPath,
  startRemarks,
  isDayEnd,
  busy = false,
  uploadingPhoto = false,
  onTravelModeChange,
  onStartReadingChange,
  onStartRemarksChange,
  onUploadStartPhoto,
  onSaveTravelDetails,
}: StartDayFormProps) {
  const [collapsed, setCollapsed] = useState(false);

  const travelOptions: FormOption[] = useMemo(
    () =>
      travelModes.map((m) => ({
        value: String(Number(m.travelModeId ?? m.vehicleTypeId ?? 0)),
        label: String(m.travelModeName ?? m.vehicleTypeName ?? ""),
      })),
    [travelModes]
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="w-full px-5 py-3.5 flex items-center justify-between text-left border-b border-slate-100 dark:border-slate-800"
      >
        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">Travel Details</span>
        <FontAwesomeIcon icon={collapsed ? faChevronDown : faChevronUp} className="text-xs text-slate-400" />
      </button>

      {!collapsed && (
        <div className="p-5 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormSelect
              label="Travel Type"
              value={travelModeId ? String(travelModeId) : ""}
              onChange={(val) => onTravelModeChange(Number(val) || 0)}
              options={travelOptions}
              placeholder="Select Travel Type"
              disabled={isDayEnd}
            />

            <div className="relative">
              <FormInput
                label="Start Meter Reading"
                type="number"
                step="0.01"
                disabled={isDayEnd}
                value={startReading}
                onChange={onStartReadingChange}
                placeholder="Enter Start Meter Reading"
                inputClassName="pr-10"
              />
              <label
                title={startReadingPhotoPath ? "Photo attached" : "Upload Start Meter Photo"}
                className={`absolute right-1.5 bottom-[5px] w-7 h-7 rounded-md border flex items-center justify-center cursor-pointer transition ${startReadingPhotoPath
                    ? "border-emerald-300 bg-emerald-50 text-emerald-600"
                    : "border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700"
                  }`}
              >
                <FontAwesomeIcon icon={faCamera} className="text-xs" />
                <input
                  type="file"
                  accept="image/*"
                  disabled={isDayEnd || uploadingPhoto}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadStartPhoto(f);
                  }}
                />
              </label>
            </div>
          </div>

          <FormTextarea
            label="Remark"
            rows={2}
            disabled={isDayEnd}
            value={startRemarks}
            onChange={onStartRemarksChange}
            placeholder="Enter remark"
          />

          <button
            type="button"
            disabled={busy || isDayEnd}
            onClick={onSaveTravelDetails}
            className="w-full h-10 rounded-xl bg-[#0a3880] hover:bg-[#082d68] text-white text-xs font-bold transition shadow-xs disabled:opacity-60"
          >
            {busy ? "Saving..." : "Save Travel Details"}
          </button>
        </div>
      )}
    </div>
  );
}

interface EndDayFormProps {
  travelModes: TravelModeOption[];
  travelModeId: number;
  endReading: string;
  endReadingPhotoPath: string;
  endRemarks: string;
  isDayEnd: boolean;
  uploadingPhoto?: boolean;
  onEndReadingChange: (val: string) => void;
  onEndRemarksChange: (val: string) => void;
  onUploadEndPhoto: (file: File) => void;
}

export function EndDayForm({
  travelModes,
  travelModeId,
  endReading,
  endReadingPhotoPath,
  endRemarks,
  isDayEnd,
  uploadingPhoto = false,
  onEndReadingChange,
  onEndRemarksChange,
  onUploadEndPhoto,
}: EndDayFormProps) {
  const [collapsed, setCollapsed] = useState(false);

  const travelOptions: FormOption[] = useMemo(
    () =>
      travelModes.map((m) => ({
        value: String(Number(m.travelModeId ?? m.vehicleTypeId ?? 0)),
        label: String(m.travelModeName ?? m.vehicleTypeName ?? ""),
      })),
    [travelModes]
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="w-full px-5 py-3.5 flex items-center justify-between text-left border-b border-slate-100 dark:border-slate-800"
      >
        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">Travel Details</span>
        <FontAwesomeIcon icon={collapsed ? faChevronDown : faChevronUp} className="text-xs text-slate-400" />
      </button>

      {!collapsed && (
        <div className="p-5 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormSelect
              label="Travel Type"
              value={travelModeId ? String(travelModeId) : ""}
              onChange={() => { }}
              options={travelOptions}
              placeholder="Select Travel Type"
              disabled
            />

            <div className="relative">
              <FormInput
                label="End Meter Reading"
                type="number"
                step="0.01"
                disabled={isDayEnd}
                value={endReading}
                onChange={onEndReadingChange}
                placeholder="Enter End Meter Reading"
                inputClassName="pr-10"
              />
              <label
                title={endReadingPhotoPath ? "Photo attached" : "Upload End Meter Photo"}
                className={`absolute right-1.5 bottom-[5px] w-7 h-7 rounded-md border flex items-center justify-center cursor-pointer transition ${endReadingPhotoPath
                    ? "border-emerald-300 bg-emerald-50 text-emerald-600"
                    : "border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700"
                  }`}
              >
                <FontAwesomeIcon icon={faCamera} className="text-xs" />
                <input
                  type="file"
                  accept="image/*"
                  disabled={isDayEnd || uploadingPhoto}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadEndPhoto(f);
                  }}
                />
              </label>
            </div>
          </div>

          <FormTextarea
            label="Remark"
            rows={2}
            disabled={isDayEnd}
            value={endRemarks}
            onChange={onEndRemarksChange}
            placeholder="Enter remark"
          />
        </div>
      )}
    </div>
  );
}

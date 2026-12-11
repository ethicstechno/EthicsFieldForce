import { useState, useEffect, useRef, type ChangeEvent, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCloudUploadAlt, faFilePdf, faSave, faSpinner, faTrash } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../../../../common/components/OffCanvas";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import { API_CONFIG } from "../../../../common/config/api.config";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { buildUdfSqlPayload } from "../../../../common/utils/udfValueConvert";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import {
  mediaLibraryDetailsDelete,
  mediaLibraryGetById,
  mediaLibraryInsertUpdate,
} from "../services/MediaLibraryService";

interface MediaFileEntry {
  mediaFileId: number;
  fileName: string;
  filePath: string;
  status: boolean;
  mediaId: number;
}

const MEDIA_TYPE_OPTIONS = [
  { value: "1", label: "Catalogue" },
  { value: "2", label: "Card" },
  { value: "3", label: "Gallery" },
  { value: "4", label: "Greeting" },
  { value: "5", label: "Flash Image" },
];

function resolveFilePreviewUrl(filePath: string): string {
  if (!filePath) return "";
  if (filePath.startsWith("data:") || filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }
  const base = (API_CONFIG.BASE_URL || "").replace(/\/+$/, "");
  return `${base}/${filePath.replace(/^\/+/, "")}`;
}

function normalizeMediaFiles(raw: unknown): MediaFileEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const r = (item ?? {}) as Record<string, unknown>;
      return {
        mediaFileId: Number(r.mediaFileId ?? r.MediaFileId ?? 0),
        fileName: String(r.fileName ?? r.FileName ?? ""),
        filePath: String(r.filePath ?? r.FilePath ?? ""),
        status: Boolean(r.status ?? r.Status ?? true),
        mediaId: Number(r.mediaId ?? r.MediaId ?? 0),
      };
    })
    .filter((f) => Boolean(f.fileName || f.filePath));
}

interface AddMediaLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  selectedRow?: Record<string, unknown> | null;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  isViewMode?: boolean;
  canEdit?: boolean;
  onSwitchToEdit?: () => void;
  addSettings?: ControlSettingItem[];
  sourceFormId?: number;
}

const DEFAULT_FORM: Record<string, unknown> = { mediaId: 0, mediaName: "", mediaType: "1", description: "", status: true };
const FALLBACK_FIELDS: FieldDefinition[] = [
  { name: "mediaName", label: "Media Name", type: "text", required: true },
  { name: "mediaType", label: "Media Type", type: "select", required: true, options: MEDIA_TYPE_OPTIONS },
  { name: "description", label: "Description", type: "textarea" },
  { name: "status", label: "Active", type: "checkbox" },
];

export default function AddMediaLibrary({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  canEdit = false,
  onSwitchToEdit,
  addSettings = [],
  sourceFormId = 232,
}: AddMediaLibraryProps) {
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [mediaFiles, setMediaFiles] = useState<MediaFileEntry[]>([]);
  const [deletingFileIdx, setDeletingFileIdx] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      setFormData(DEFAULT_FORM);
      setMediaFiles([]);
      return;
    }
    if (selectedRow) {
      setFormData({ ...DEFAULT_FORM, ...selectedRow });
      setMediaFiles(normalizeMediaFiles((selectedRow as Record<string, unknown>).mediaFiles));
    }
    setLoading(true);
    mediaLibraryGetById(recordIdToEdit)
      .then((res) => {
        if (res?.data && typeof res.data === "object") {
          setFormData({ ...DEFAULT_FORM, ...res.data });
          setMediaFiles(normalizeMediaFiles((res.data as Record<string, unknown>).mediaFiles));
        }
      })
      .catch(() => {
        if (!selectedRow) onSaveError("Failed to load Media Library details");
      })
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, selectedRow, onSaveError]);

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFilesSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const readAsDataUrl = (file: File) =>
      new Promise<MediaFileEntry>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            mediaFileId: 0,
            fileName: file.name,
            filePath: String(reader.result ?? ""),
            status: true,
            mediaId: Number(formData.mediaId ?? recordIdToEdit ?? 0),
          });
        };
        reader.readAsDataURL(file);
      });

    const loaded = await Promise.all(files.map(readAsDataUrl));
    setMediaFiles((prev) => [...prev, ...loaded.filter((f) => Boolean(f.filePath))]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveFile = async (idx: number) => {
    const target = mediaFiles[idx];
    if (!target) return;
    if (target.mediaFileId > 0) {
      setDeletingFileIdx(idx);
      try {
        const res = await mediaLibraryDetailsDelete(target.mediaFileId);
        if (res.code !== 200) {
          onSaveError(res.message || "Failed to delete file");
          return;
        }
      } catch {
        onSaveError("Failed to delete file");
        return;
      } finally {
        setDeletingFileIdx(null);
      }
    }
    setMediaFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;
    if (addSettings.length > 0) {
      const check = validateUdfForm(formData, addSettings);
      if (!check.isValid) {
        onSaveError(check.firstError || "Please fill required fields");
        return;
      }
    }
    setSaving(true);
    try {
      const udfPayload = buildUdfSqlPayload(addSettings, formData);
      const payload = {
        ...formData,
        mediaId: Number(formData.mediaId ?? recordIdToEdit ?? 0),
        mediaName: String(formData.mediaName ?? formData.title ?? ""),
        mediaType: String(formData.mediaType ?? "1"),
        status: Boolean(formData.status ?? true),
        sourceFormId: sourceFormId > 0 ? sourceFormId : 232,
        mediaFiles,
        ...(udfPayload.hasUdf ? udfPayload : {}),
      };
      const res = await mediaLibraryInsertUpdate(payload);
      if (res.code === 200) {
        onSaveSuccess(res.message || "Media Library saved successfully");
      } else {
        onSaveError(res.message || "Failed to save Media Library");
      }
    } catch {
      onSaveError("Failed to save Media Library");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Media Library" : recordIdToEdit ? "Edit Media Library" : "Add Media Library";

  return (
    <OffCanvas
      isViewMode={isViewMode}
      canEdit={canEdit}
      onEdit={onSwitchToEdit}
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            {isViewMode ? "Close" : "Cancel"}
          </button>
          {!isViewMode && (
            <button
              type="submit"
              form="add-mediaLibrary-form"
              disabled={saving || loading}
              className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <FontAwesomeIcon icon={saving ? faSpinner : faSave} spin={saving} />
              <span>{saving ? "Saving..." : "Save"}</span>
            </button>
          )}
        </>
      }
    >
      {loading ? (
        <div className="py-10 text-center text-xs text-secondary-sub">
          <FontAwesomeIcon icon={faSpinner} spin className="mr-2 text-primary" />
          Loading...
        </div>
      ) : (
        <form id="add-mediaLibrary-form" onSubmit={handleSubmit} className="space-y-2">
          {addSettings.length > 0 ? (
            <DynamicFormLayout
              settings={addSettings}
              formData={formData}
              isViewMode={isViewMode}
              onChange={handleFieldChange}
              optionsOverrides={{ mediaType: MEDIA_TYPE_OPTIONS }}
            />
          ) : (
            <FormAccordionSection title="General Information" defaultOpen={true}>
              {FALLBACK_FIELDS.map((field) => (
                <DynamicFormField key={field.name} field={field} value={formData[field.name]} disabled={isViewMode} onChange={handleFieldChange} />
              ))}
            </FormAccordionSection>
          )}

          <FormAccordionSection title={`Media Files (${mediaFiles.length})`} defaultOpen={true}>
            <div className="col-span-full space-y-3">
              {!isViewMode && (
                <label className="flex flex-col items-center justify-center gap-1.5 px-4 py-5 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 hover:border-primary/50 cursor-pointer transition-colors">
                  <FontAwesomeIcon icon={faCloudUploadAlt} className="text-xl text-primary" />
                  <span className="text-xs font-semibold text-gray-700 dark:text-slate-200">
                    Click to upload multiple images or PDFs
                  </span>
                  <span className="text-[11px] text-slate-400">PNG, JPG, WEBP, GIF, PDF</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,.pdf"
                    onChange={(e) => void handleFilesSelected(e)}
                    className="hidden"
                  />
                </label>
              )}

              {mediaFiles.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {mediaFiles.map((file, idx) => {
                    const previewUrl = resolveFilePreviewUrl(file.filePath);
                    const isPdf =
                      file.fileName.toLowerCase().endsWith(".pdf") ||
                      file.filePath.startsWith("data:application/pdf") ||
                      file.filePath.toLowerCase().endsWith(".pdf");
                    const busy = deletingFileIdx === idx;
                    return (
                      <div
                        key={`${file.mediaFileId}_${file.fileName}_${idx}`}
                        className="relative group rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
                      >
                        <div className="h-24 bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                          {isPdf ? (
                            <a
                              href={previewUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex flex-col items-center gap-1 text-rose-500 hover:underline"
                            >
                              <FontAwesomeIcon icon={faFilePdf} className="text-2xl" />
                              <span className="text-[10px] font-medium">Open PDF</span>
                            </a>
                          ) : (
                            <img
                              src={previewUrl}
                              alt={file.fileName}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="px-2 py-1.5 flex items-center justify-between gap-1.5 border-t border-slate-100 dark:border-slate-800">
                          <span className="text-[11px] text-gray-700 dark:text-slate-200 truncate" title={file.fileName}>
                            {file.fileName || `File #${idx + 1}`}
                          </span>
                          {!isViewMode && (
                            <button
                              type="button"
                              disabled={busy}
                              title="Delete file"
                              onClick={() => void handleRemoveFile(idx)}
                              className="text-rose-500 hover:text-rose-600 disabled:opacity-50 shrink-0 p-1"
                            >
                              <FontAwesomeIcon icon={busy ? faSpinner : faTrash} spin={busy} className="text-[11px]" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-slate-400">
                  No media files uploaded yet.
                </div>
              )}
            </div>
          </FormAccordionSection>
        </form>
      )}
    </OffCanvas>
  );
}

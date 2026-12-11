import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCamera, faRotateRight, faCheck, faTimes, faUpload, faVideoSlash } from "@fortawesome/free-solid-svg-icons";

interface SelfieModalProps {
  isOpen: boolean;
  title?: string;
  onClose: () => void;
  onCapture: (file: File | null, previewUrl: string | null) => void;
}

export default function SelfieModal({
  isOpen,
  title = "Capture Selfie",
  onClose,
  onCapture,
}: SelfieModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setPreviewUrl(null);
      setCapturedFile(null);
      setCameraError(null);
      return;
    }

    let cancelled = false;
    const startCamera = async () => {
      setCameraError(null);
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setCameraError("Camera is not available on this device/browser.");
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => { });
        }
      } catch {
        if (!cancelled) {
          setCameraError("Unable to access camera. You can upload a selfie photo instead.");
        }
      }
    };

    void startCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSnap = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `selfie_${Date.now()}.jpg`, { type: "image/jpeg" });
        const url = URL.createObjectURL(blob);
        setCapturedFile(file);
        setPreviewUrl(url);
      },
      "image/jpeg",
      0.85
    );
  };

  const handleFileFallback = (fileList: FileList | null) => {
    const f = fileList?.[0];
    if (!f) return;
    setCapturedFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-2"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition"
          >
            <FontAwesomeIcon icon={faTimes} className="text-xs" />
          </button>
        </div>

        <div className="p-5 space-y-2">
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
            {previewUrl ? (
              <img src={previewUrl} alt="Selfie preview" className="w-full h-full object-cover" />
            ) : cameraError ? (
              <div className="p-6 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <FontAwesomeIcon icon={faVideoSlash} className="text-lg" />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed max-w-xs mx-auto">{cameraError}</p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0a3880] hover:bg-[#082d68] text-white text-xs font-bold cursor-pointer transition shadow-xs">
                    <FontAwesomeIcon icon={faUpload} />
                    <span>Choose Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="user"
                      className="hidden"
                      onChange={(e) => handleFileFallback(e.target.files)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => onCapture(null, null)}
                    className="px-3.5 py-2 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs font-semibold transition"
                  >
                    Continue Without Photo
                  </button>
                </div>
              </div>
            ) : (
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover -scale-x-100" />
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="flex items-center justify-end gap-2">
            {previewUrl ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewUrl(null);
                    setCapturedFile(null);
                  }}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  <FontAwesomeIcon icon={faRotateRight} />
                  <span>Retake</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (capturedFile && previewUrl) {
                      onCapture(capturedFile, previewUrl);
                    }
                  }}
                  className="h-9 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <FontAwesomeIcon icon={faCheck} />
                  <span>Confirm & Submit</span>
                </button>
              </>
            ) : (
              !cameraError && (
                <button
                  type="button"
                  onClick={handleSnap}
                  className="w-full h-10 rounded-xl bg-[#0a3880] hover:bg-[#082d68] text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <FontAwesomeIcon icon={faCamera} />
                  <span>Capture Photo</span>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

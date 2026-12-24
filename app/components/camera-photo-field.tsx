"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { IconCamera, IconClose } from "@components/icons";
import { preparePhotoImage } from "@components/photo-utils";

type CameraPhotoFieldProps = {
  label: string;
  description: string;
  facingMode: "environment" | "user";
  maxSide: number;
  outputName: string;
  onFileChange: (file: File | null) => void;
};

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

function getCameraErrorMessage(error: unknown) {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "SecurityError") {
      return "No tenemos permiso para usar tu cámara. Habilita el acceso e inténtalo de nuevo.";
    }

    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "No encontramos una cámara disponible en este dispositivo.";
    }

    if (error.name === "NotReadableError") {
      return "La cámara está siendo usada por otra aplicación.";
    }

    if (error.name === "NotSupportedError") {
      return "Tu navegador no permite usar la cámara. Debes tomar la foto en el momento para continuar.";
    }
  }

  return "No pudimos abrir la cámara. Inténtalo de nuevo.";
}

export default function CameraPhotoField({
  label,
  description,
  facingMode,
  maxSide,
  outputName,
  onFileChange,
}: CameraPhotoFieldProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestRef = useRef(0);
  const titleId = useId();

  const closeCamera = useCallback(() => {
    requestRef.current += 1;
    stopStream(streamRef.current);
    streamRef.current = null;
    setStream(null);
    setIsCameraOpen(false);
    setIsStartingCamera(false);
    setIsProcessing(false);
  }, []);

  useEffect(() => {
    if (!isCameraOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeCamera();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isCameraOpen, closeCamera]);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !stream) {
      return;
    }

    video.srcObject = stream;
    void video.play().catch(() => undefined);

    return () => {
      video.srcObject = null;
    };
  }, [stream]);

  useEffect(() => {
    return () => {
      requestRef.current += 1;
      stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, []);

  async function openCamera() {
    setError(null);
    setIsProcessing(false);
    setIsStartingCamera(true);
    setIsCameraOpen(true);

    const requestId = requestRef.current + 1;
    requestRef.current = requestId;

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new DOMException("Camera API unavailable", "NotSupportedError");
      }

      stopStream(streamRef.current);
      streamRef.current = null;
      setStream(null);

      const media = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      if (requestId !== requestRef.current) {
        stopStream(media);
        return;
      }

      streamRef.current = media;
      setStream(media);
    } catch (cameraError) {
      if (requestId === requestRef.current) {
        setError(getCameraErrorMessage(cameraError));
      }
    } finally {
      if (requestId === requestRef.current) {
        setIsStartingCamera(false);
      }
    }
  }

  async function capturePhoto() {
    const video = videoRef.current;

    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      stopStream(streamRef.current);
      streamRef.current = null;
      setStream(null);
      setError("La cámara aún no está lista. Espera un momento e inténtalo de nuevo.");
      return;
    }

    const requestId = requestRef.current;
    setError(null);
    setIsProcessing(true);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("No pudimos capturar la imagen.");
      }

      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((result) => resolve(result), "image/jpeg", 0.9);
      });

      if (!blob) {
        throw new Error("No pudimos capturar la imagen.");
      }

      const frameFile = new File([blob], `${outputName}-captura.jpg`, {
        type: "image/jpeg",
        lastModified: 0,
      });
      const prepared = await preparePhotoImage(frameFile, { maxSide, name: outputName });

      if (requestId !== requestRef.current) {
        return;
      }

      setPreviewUrl(prepared.previewUrl);
      onFileChange(prepared.file);
      setError(null);
      closeCamera();
    } catch (captureError) {
      if (requestId === requestRef.current) {
        stopStream(streamRef.current);
        streamRef.current = null;
        setStream(null);
        setError(
          captureError instanceof Error
            ? captureError.message
            : "No pudimos capturar la foto. Inténtalo de nuevo.",
        );
      }
    } finally {
      if (requestId === requestRef.current) {
        setIsProcessing(false);
      }
    }
  }

  function handleRemove() {
    setError(null);
    setPreviewUrl(null);
    onFileChange(null);
  }

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/70">{label}</p>
      <p className="mt-1 min-h-10 text-xs leading-relaxed text-muted">{description}</p>

      <div className="mt-3 overflow-hidden rounded-2xl border border-ink/10 bg-cream">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- vista previa local de la foto tomada
          <img src={previewUrl} alt={label} className="h-44 w-full object-contain" />
        ) : (
          <div className="grid h-44 place-items-center px-4 text-center">
            <div>
              <IconCamera className="mx-auto h-8 w-8 text-ink/25" />
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Aún no has tomado esta foto.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void openCamera()}
          disabled={isCameraOpen || isProcessing}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-ink px-3 text-xs font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          <IconCamera className="h-4 w-4 text-lime" />
          {previewUrl ? "Tomar otra" : "Tomar foto"}
        </button>
        {previewUrl ? (
          <button
            type="button"
            onClick={handleRemove}
            disabled={isCameraOpen || isProcessing}
            className="inline-flex h-10 items-center justify-center rounded-xl px-3 text-xs font-semibold text-muted transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Quitar
          </button>
        ) : null}
      </div>

      {error && !isCameraOpen ? (
        <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
          {error}
        </p>
      ) : null}

      {isCameraOpen ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-ink/80 p-4 backdrop-blur-sm"
          onClick={closeCamera}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="relative w-full max-w-2xl rounded-[2rem] border border-ink/10 bg-cream p-5 text-ink shadow-[0_40px_80px_-30px_rgba(10,20,16,0.6)] outline-none sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeCamera}
              aria-label="Cerrar cámara"
              disabled={isProcessing}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-xl text-muted transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <IconClose className="h-4 w-4" />
            </button>

            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
              Solo cámara
            </p>
            <h2
              id={titleId}
              className="mt-3 pr-10 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl"
            >
              {label}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>

            <div className="relative mt-4 overflow-hidden rounded-2xl bg-ink">
              {error ? (
                <div
                  role="alert"
                  className="grid min-h-64 place-items-center px-6 py-10 text-center text-sm leading-relaxed text-cream/80 sm:min-h-80"
                >
                  <div>
                    <IconCamera className="mx-auto h-9 w-9 text-cream/30" />
                    <p className="mt-3">{error}</p>
                  </div>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    aria-label={`Vista previa de la cámara para ${label}`}
                    className="h-64 w-full object-contain sm:h-80"
                    style={facingMode === "user" ? { transform: "scaleX(-1)" } : undefined}
                  />
                  {isStartingCamera ? (
                    <div className="absolute inset-0 grid place-items-center bg-ink/70 text-cream">
                      <div className="text-center">
                        <span
                          aria-hidden="true"
                          className="mx-auto block h-7 w-7 animate-spin rounded-full border-2 border-cream/20 border-t-lime"
                        />
                        <p className="mt-3 text-xs font-semibold">Preparando cámara...</p>
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </div>

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              {error ? (
                <>
                  <button
                    type="button"
                    onClick={closeCamera}
                    className="inline-flex h-11 w-full items-center justify-center rounded-2xl border border-ink/15 px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:w-auto"
                  >
                    Cerrar
                  </button>
                  <button
                    type="button"
                    onClick={() => void openCamera()}
                    disabled={isStartingCamera || isProcessing}
                    className="inline-flex h-11 w-full items-center justify-center rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    Reintentar
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={closeCamera}
                    disabled={isProcessing}
                    className="inline-flex h-11 w-full items-center justify-center rounded-2xl border border-ink/15 px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => void capturePhoto()}
                    disabled={isStartingCamera || isProcessing || !stream}
                    className="inline-flex h-11 w-full items-center justify-center rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {isProcessing ? "Procesando..." : "Capturar foto"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

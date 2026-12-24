"use client";

import { useState, useTransition } from "react";
import type { FormEvent } from "react";
import CameraPhotoField from "@components/camera-photo-field";
import FormMessage from "@components/form-message";
import LoginField from "@components/login/login-field";
import VerifyPending from "@components/verify/verify-pending";
import { IconArrowRight } from "@components/icons";
import { submitVerification } from "@/lib/verify-actions";

export default function VerifyForm() {
  const [ciImage, setCiImage] = useState<File | null>(null);
  const [faceImage, setFaceImage] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isPending) {
      return;
    }

    if (!ciImage) {
      setError("Toma la foto de tu cédula.");
      return;
    }

    if (!faceImage) {
      setError("Toma la foto de tu rostro.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    formData.set("ci_image", ciImage, ciImage.name);
    formData.set("face_image", faceImage, faceImage.name);

    startTransition(async () => {
      const result = await submitVerification(formData);

      if (result.ok) {
        setIsSubmitted(true);
      } else {
        setError(result.message);
      }
    });
  }

  if (isSubmitted) {
    return <VerifyPending />;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
          Verificación de identidad
        </p>
        <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-5xl">
          Valida tus datos.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          Completa tu información y toma una foto de tu cédula y otra de tu rostro. Revisaremos
          tu solicitud en un máximo de 12 a 24 horas.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-[2rem] border border-ink/10 bg-cream-soft p-6 sm:p-8"
      >
        <fieldset>
          <legend className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
            Datos personales
          </legend>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <LoginField
              id="verify-ci"
              label="Cédula de identidad"
              name="ci"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="12345678"
              pattern="[0-9]*"
              minLength={5}
              maxLength={10}
              required
            />
            <LoginField
              id="verify-date-of-birth"
              label="Fecha de nacimiento"
              name="date_of_birth"
              type="date"
              autoComplete="bday"
              required
            />
            <div className="sm:col-span-2">
              <LoginField
                id="verify-full-name"
                label="Nombre completo"
                name="full_name"
                type="text"
                autoComplete="name"
                placeholder="Tal como aparece en tu cédula"
                maxLength={150}
                required
              />
            </div>
          </div>
        </fieldset>

        <div className="mt-8 border-t border-ink/10 pt-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
            Fotos de verificación
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Toma las fotos en el momento con tu cámara. No se permite subir imágenes desde la
            galería.
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <CameraPhotoField
              label="Foto de tu cédula"
              description="Toma una foto clara del frente de tu cédula. Asegúrate de que se lea toda la información."
              facingMode="environment"
              maxSide={1600}
              outputName="cedula"
              onFileChange={(file) => {
                setCiImage(file);
                setError(null);
              }}
            />
            <CameraPhotoField
              label="Foto de tu rostro"
              description="Toma una selfie mirando de frente, con buena luz y sin accesorios que cubran tu rostro."
              facingMode="user"
              maxSide={1280}
              outputName="rostro"
              onFileChange={(file) => {
                setFaceImage(file);
                setError(null);
              }}
            />
          </div>
        </div>

        {error ? <FormMessage className="mt-6">{error}</FormMessage> : null}

        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="group mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Enviando verificación..." : "Enviar verificación"}
          {isPending ? null : (
            <IconArrowRight className="h-4 w-4 text-lime transition-transform group-hover:translate-x-0.5" />
          )}
        </button>

        <p className="mt-4 text-center text-xs leading-relaxed text-muted">
          Tus datos se usarán únicamente para validar tu identidad.
        </p>
      </form>
    </div>
  );
}

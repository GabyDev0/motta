"use client";

import { useState, useTransition } from "react";
import type { FormEvent } from "react";
import CameraPhotoField from "@components/camera-photo-field";
import FormMessage from "@components/form-message";
import LoginField from "@components/login/login-field";
import RiderPending from "@components/rider/rider-pending";
import { IconArrowRight } from "@components/icons";
import { submitRiderVerification } from "@/lib/rider-actions";

export default function RiderVerifyForm() {
  const [plateImage, setPlateImage] = useState<File | null>(null);
  const [motorcycleImage, setMotorcycleImage] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isPending) {
      return;
    }

    if (!plateImage) {
      setError("Toma la foto de la placa.");
      return;
    }

    if (!motorcycleImage) {
      setError("Toma la foto de tu moto.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    formData.set("plate_url", plateImage, plateImage.name);
    formData.set("motorcycle_photo_url", motorcycleImage, motorcycleImage.name);

    startTransition(async () => {
      const result = await submitRiderVerification(formData);

      if (result.ok) {
        setIsSubmitted(true);
      } else {
        setError(result.message);
      }
    });
  }

  if (isSubmitted) {
    return <RiderPending />;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
          Quiero ser rider
        </p>
        <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-5xl">
          Conviértete en rider.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          Completa los datos de tu moto y toma las fotos correspondientes. Revisaremos tu solicitud
          antes de activar tu cuenta de rider.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <section
          aria-labelledby="rider-info-title"
          className="rounded-[2rem] border border-ink/10 bg-cream-soft p-6 sm:p-8"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Parte 1</p>
          <h2
            id="rider-info-title"
            className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink"
          >
            Información de tu moto
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Incluye el año en el modelo de la moto.
          </p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <LoginField
              id="rider-motorcycle-brand"
              label="Marca de la moto"
              name="motorcycle_brand"
              type="text"
              placeholder="Ej. Honda"
              maxLength={100}
              required
            />
            <LoginField
              id="rider-motorcycle-model"
              label="Modelo y año"
              name="motorcycle_model"
              type="text"
              placeholder="Ej. CB 190R 2023"
              maxLength={100}
              required
            />
            <LoginField
              id="rider-motorcycle-color"
              label="Color"
              name="motorcycle_color"
              type="text"
              placeholder="Ej. Rojo"
              maxLength={100}
              required
            />
            <LoginField
              id="rider-plate-number"
              label="Número de placa"
              name="plate_number"
              type="text"
              placeholder="Ej. AB123CD"
              maxLength={20}
              autoCapitalize="characters"
              required
            />
          </div>
        </section>

        <section
          aria-labelledby="rider-photos-title"
          className="rounded-[2rem] border border-ink/10 bg-cream-soft p-6 sm:p-8"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Parte 2</p>
          <h2
            id="rider-photos-title"
            className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink"
          >
            Fotos de tu moto
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Toma las fotos en el momento con tu cámara. No se permite subir imágenes desde la
            galería.
          </p>

          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <CameraPhotoField
              label="Foto de la placa"
              description="Toma una foto clara de la placa de tu moto. Debe verse completa y legible."
              facingMode="environment"
              maxSide={1600}
              outputName="placa"
              onFileChange={(file) => {
                setPlateImage(file);
                setError(null);
              }}
            />
            <CameraPhotoField
              label="Foto de tu moto"
              description="Toma una foto general de tu moto, con buena luz y sin filtros."
              facingMode="environment"
              maxSide={1600}
              outputName="moto"
              onFileChange={(file) => {
                setMotorcycleImage(file);
                setError(null);
              }}
            />
          </div>
        </section>

        {error ? <FormMessage>{error}</FormMessage> : null}

        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Enviando solicitud..." : "Enviar solicitud de rider"}
          {isPending ? null : (
            <IconArrowRight className="h-4 w-4 text-lime transition-transform group-hover:translate-x-0.5" />
          )}
        </button>

        <p className="text-center text-xs leading-relaxed text-muted">
          Usaremos estos datos únicamente para verificar tu moto y tu cuenta de rider.
        </p>
      </form>
    </div>
  );
}

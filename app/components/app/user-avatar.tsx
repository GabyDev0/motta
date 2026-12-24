"use client";

import { useState } from "react";
import { IconUser } from "@components/icons";
import { cn } from "@/lib/cn";

type UserAvatarProps = {
  src: string | null;
  name: string | null;
  className?: string;
};

const BASE_CLASSES =
  "inline-grid shrink-0 place-items-center overflow-hidden rounded-full border border-ink/15 bg-ink text-lime";

export default function UserAvatar({ src, name, className }: UserAvatarProps) {
  const [hasError, setHasError] = useState(false);
  const cleanSrc = src?.trim();
  const label = name?.trim() ? `Avatar de ${name.trim()}` : "Avatar de usuario";

  if (cleanSrc && !hasError) {
    return (
      <span className={cn(BASE_CLASSES, className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- el avatar puede ser una URL externa */}
        <img
          src={cleanSrc}
          alt={label}
          className="h-full w-full object-cover"
          onError={() => setHasError(true)}
        />
      </span>
    );
  }

  return (
    <span role="img" aria-label={label} className={cn(BASE_CLASSES, className)}>
      <IconUser className="h-1/2 w-1/2" />
    </span>
  );
}

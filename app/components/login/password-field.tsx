"use client";

import { useState } from "react";
import type { InputHTMLAttributes } from "react";
import LoginField from "@components/login/login-field";
import { IconEye, IconEyeOff } from "@components/icons";

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type" | "className"> & {
  id: string;
  label: string;
  visibilityNoun?: string;
};

export default function PasswordField({
  id,
  label,
  visibilityNoun = "contraseña",
  ...inputProps
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <LoginField
      id={id}
      label={label}
      type={isVisible ? "text" : "password"}
      {...inputProps}
      trailing={
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? `Ocultar ${visibilityNoun}` : `Mostrar ${visibilityNoun}`}
          aria-pressed={isVisible}
          className="grid h-9 w-9 place-items-center rounded-xl text-muted transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
        >
          {isVisible ? <IconEyeOff className="h-4 w-4" /> : <IconEye className="h-4 w-4" />}
        </button>
      }
    />
  );
}

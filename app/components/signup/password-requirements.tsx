import { IconCheck } from "@components/icons";
import {
  PASSWORD_MIN_LENGTH,
  type PasswordRequirements as PasswordRequirementsState,
} from "@/lib/password";
import { cn } from "@/lib/cn";

type PasswordRequirementsProps = {
  requirements: PasswordRequirementsState;
  showErrors?: boolean;
};

export default function PasswordRequirements({
  requirements,
  showErrors = false,
}: PasswordRequirementsProps) {
  const items = [
    { met: requirements.length, label: `Mínimo ${PASSWORD_MIN_LENGTH} caracteres` },
    { met: requirements.uppercase, label: "Al menos una mayúscula" },
    { met: requirements.numberOrSpecial, label: "Un número o carácter especial" },
  ];

  return (
    <div>
      <ul
        id="signup-password-requirements"
        aria-label="Requisitos de la contraseña"
        className="mt-3 grid gap-1.5 text-xs"
      >
        {items.map((item) => (
          <li
            key={item.label}
            className={cn(
              "flex items-center gap-2 transition-colors",
              item.met ? "text-ink" : "text-muted",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                item.met
                  ? "border-lime-deep bg-lime text-ink"
                  : "border-ink/15 bg-cream-soft",
              )}
            >
              {item.met ? <IconCheck className="h-2.5 w-2.5" /> : null}
            </span>
            {item.label}
            <span className="sr-only">{item.met ? "(cumplido)" : "(pendiente)"}</span>
          </li>
        ))}
      </ul>
      {showErrors && !requirements.isValid ? (
        <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
          La contraseña aún no cumple todos los requisitos.
        </p>
      ) : null}
    </div>
  );
}

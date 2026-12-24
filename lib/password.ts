export const PASSWORD_MIN_LENGTH = 6;

const HAS_UPPERCASE = /[A-ZÁÉÍÓÚÜÑ]/;
const HAS_NUMBER_OR_SPECIAL = /[0-9]|[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ\s]/;

export type PasswordRequirements = {
  length: boolean;
  uppercase: boolean;
  numberOrSpecial: boolean;
  isValid: boolean;
};

export function getPasswordRequirements(password: string): PasswordRequirements {
  const length = password.length >= PASSWORD_MIN_LENGTH;
  const uppercase = HAS_UPPERCASE.test(password);
  const numberOrSpecial = HAS_NUMBER_OR_SPECIAL.test(password);

  return {
    length,
    uppercase,
    numberOrSpecial,
    isValid: length && uppercase && numberOrSpecial,
  };
}

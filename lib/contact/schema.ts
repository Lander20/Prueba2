import { z } from "zod";

export const NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 254;

// Fixed messages: they never echo the received value, so they are safe to return and to log.
export const CONTACT_MESSAGES = {
  nameRequired: "El nombre es obligatorio",
  nameTooLong: `El nombre no puede superar ${NAME_MAX_LENGTH} caracteres`,
  nameInvalidChars: "El nombre contiene caracteres no permitidos",
  emailRequired: "El email es obligatorio",
  emailInvalid: "El email no tiene un formato válido",
  invalidRequest: "Solicitud inválida",
} as const;

const KNOWN_MESSAGES = new Set<string>(Object.values(CONTACT_MESSAGES));

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

export const contactSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, CONTACT_MESSAGES.nameRequired)
      .max(NAME_MAX_LENGTH, CONTACT_MESSAGES.nameTooLong)
      .refine((value) => !hasControlChars(value), CONTACT_MESSAGES.nameInvalidChars),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, CONTACT_MESSAGES.emailRequired)
      .max(EMAIL_MAX_LENGTH, CONTACT_MESSAGES.emailInvalid)
      .email(CONTACT_MESSAGES.emailInvalid),
  })
  .strict();

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactField = "name" | "email";

export interface ContactErrors {
  name?: string;
  email?: string;
  /** Error not tied to a field (unknown keys, body that is not an object). */
  form?: string;
}

export type ParseContactResult =
  { ok: true; data: ContactInput } | { ok: false; errors: ContactErrors };

// Used for issues without one of our messages (missing field, wrong type).
const FIELD_FALLBACK: Record<ContactField, string> = {
  name: CONTACT_MESSAGES.nameRequired,
  email: CONTACT_MESSAGES.emailRequired,
};

function isContactField(value: unknown): value is ContactField {
  return value === "name" || value === "email";
}

export function parseContact(input: unknown): ParseContactResult {
  const result = contactSchema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };

  const errors: ContactErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (isContactField(field)) {
      // Zod's default messages (e.g. wrong type) are replaced by our fixed ones.
      errors[field] ??= KNOWN_MESSAGES.has(issue.message) ? issue.message : FIELD_FALLBACK[field];
    } else {
      errors.form ??= CONTACT_MESSAGES.invalidRequest;
    }
  }
  return { ok: false, errors };
}

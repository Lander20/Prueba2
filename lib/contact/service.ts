import { parseContact, type ContactErrors } from "./schema";
import { saveContact, type SaveContactOptions } from "./store";

export type SubmitContactResult = { status: 201 } | { status: 400; errors: ContactErrors };

/** Validates and saves a contact. Storage errors propagate as ContactStoreError. */
export async function submitContact(
  input: unknown,
  options?: SaveContactOptions,
): Promise<SubmitContactResult> {
  const parsed = parseContact(input);
  if (!parsed.ok) return { status: 400, errors: parsed.errors };

  await saveContact(parsed.data, options);
  return { status: 201 };
}

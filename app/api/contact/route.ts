import { CONTACT_MESSAGES } from "@/lib/contact/schema";
import { submitContact } from "@/lib/contact/service";
import { ContactStoreError } from "@/lib/contact/store";
import { BodyTooLargeError, readLimitedText } from "@/lib/http/read-limited-text";

// The handler writes to the file system.
export const runtime = "nodejs";

const MAX_BODY_BYTES = 4 * 1024;

const MESSAGES = {
  notJson: "La solicitud debe enviarse como JSON",
  tooLarge: "La solicitud es demasiado grande",
  invalidData: "Revisa los datos del formulario",
  saveFailed: "No se pudo guardar el contacto. Inténtalo más tarde.",
} as const;

// Never include the name, the email or internal details in responses or logs.
function errorResponse(status: number, error: string, fields?: { name?: string; email?: string }) {
  return Response.json(fields ? { error, fields } : { error }, { status });
}

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return errorResponse(400, MESSAGES.notJson);
  }

  let body: unknown;
  try {
    body = JSON.parse(await readLimitedText(request, MAX_BODY_BYTES));
  } catch (error) {
    if (error instanceof BodyTooLargeError) return errorResponse(413, MESSAGES.tooLarge);
    return errorResponse(400, CONTACT_MESSAGES.invalidRequest);
  }

  try {
    const result = await submitContact(body);
    if (result.status === 400) {
      const { form, name, email } = result.errors;
      return errorResponse(400, form ?? MESSAGES.invalidData, { name, email });
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    const reason = error instanceof ContactStoreError ? error.reason : "unexpected";
    console.error(`[api/contact] No se pudo guardar el contacto (${reason})`);
    return errorResponse(500, MESSAGES.saveFailed);
  }
}

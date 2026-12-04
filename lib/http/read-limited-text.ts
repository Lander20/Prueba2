export class BodyTooLargeError extends Error {
  constructor() {
    super("El cuerpo de la solicitud supera el tamaño permitido");
    this.name = "BodyTooLargeError";
  }
}

export class InvalidBodyEncodingError extends Error {
  constructor() {
    super("El cuerpo de la solicitud no es UTF-8 válido");
    this.name = "InvalidBodyEncodingError";
  }
}

/**
 * Reads a request body as UTF-8 text, stopping as soon as it exceeds maxBytes
 * so a huge body is never fully loaded into memory.
 */
export async function readLimitedText(request: Request, maxBytes: number): Promise<string> {
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) throw new BodyTooLargeError();
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new BodyTooLargeError();
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new InvalidBodyEncodingError();
  }
}

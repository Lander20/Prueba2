import { describe, expect, it } from "vitest";
import { CONTACT_MESSAGES, parseContact } from "@/lib/contact/schema";

describe("parseContact", () => {
  it("acepta un nombre y un email válidos, recortando espacios y normalizando el email", () => {
    const result = parseContact({ name: "  Ana Pérez ", email: " Ana@Example.COM " });
    expect(result).toEqual({ ok: true, data: { name: "Ana Pérez", email: "ana@example.com" } });
  });

  it("rechaza un email con formato inválido", () => {
    const result = parseContact({ name: "Ana", email: "no-es-un-email" });
    expect(result).toEqual({ ok: false, errors: { email: CONTACT_MESSAGES.emailInvalid } });
  });

  it("rechaza un email vacío", () => {
    const result = parseContact({ name: "Ana", email: "   " });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.email).toBe(CONTACT_MESSAGES.emailRequired);
  });

  it("rechaza un email de más de 254 caracteres", () => {
    const email = `${"a".repeat(250)}@example.com`;
    const result = parseContact({ name: "Ana", email });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.email).toBe(CONTACT_MESSAGES.emailInvalid);
  });

  it.each(["", "    "])("rechaza un nombre vacío o solo con espacios (%j)", (name) => {
    const result = parseContact({ name, email: "ana@example.com" });
    expect(result).toEqual({ ok: false, errors: { name: CONTACT_MESSAGES.nameRequired } });
  });

  it("acepta un nombre de exactamente 100 caracteres", () => {
    const result = parseContact({ name: "a".repeat(100), email: "ana@example.com" });
    expect(result.ok).toBe(true);
  });

  it("rechaza un nombre de 101 caracteres", () => {
    const result = parseContact({ name: "a".repeat(101), email: "ana@example.com" });
    expect(result).toEqual({ ok: false, errors: { name: CONTACT_MESSAGES.nameTooLong } });
  });

  it("rechaza caracteres de control en el nombre", () => {
    const result = parseContact({ name: "Ana\u0000Pérez", email: "ana@example.com" });
    expect(result).toEqual({ ok: false, errors: { name: CONTACT_MESSAGES.nameInvalidChars } });
  });

  it("acepta HTML en el nombre como texto (se escapa al mostrarlo, no al validar)", () => {
    const result = parseContact({ name: "<script>alert(1)</script>", email: "ana@example.com" });
    expect(result).toEqual({
      ok: true,
      data: { name: "<script>alert(1)</script>", email: "ana@example.com" },
    });
  });

  it("rechaza claves extra", () => {
    const result = parseContact({ name: "Ana", email: "ana@example.com", isAdmin: true });
    expect(result).toEqual({ ok: false, errors: { form: CONTACT_MESSAGES.invalidRequest } });
  });

  it.each([null, "texto", 42, [], undefined])(
    "rechaza un cuerpo que no es un objeto (%j)",
    (input) => {
      const result = parseContact(input);
      expect(result).toEqual({ ok: false, errors: { form: CONTACT_MESSAGES.invalidRequest } });
    },
  );

  it("usa mensajes fijos cuando los campos faltan o tienen otro tipo", () => {
    expect(parseContact({})).toEqual({
      ok: false,
      errors: { name: CONTACT_MESSAGES.nameRequired, email: CONTACT_MESSAGES.emailRequired },
    });
    expect(parseContact({ name: 123, email: ["ana@example.com"] })).toEqual({
      ok: false,
      errors: { name: CONTACT_MESSAGES.nameRequired, email: CONTACT_MESSAGES.emailRequired },
    });
  });

  it("nunca repite el valor recibido en los mensajes de error", () => {
    const name = `Secreto${"x".repeat(100)}`;
    const email = "secreto@@dominio";
    const result = parseContact({ name, email });
    expect(result.ok).toBe(false);
    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain("Secreto");
    expect(serialized).not.toContain(email);
  });
});

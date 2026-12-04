import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { POST } from "@/app/api/contact/route";
import type { ContactRecord } from "@/lib/contact/store";

const NAME = "Ana Testeo Privado";
const EMAIL = "ana.privada@example.com";
const CONSOLE_METHODS = ["log", "info", "warn", "error", "debug"] as const;

let dir: string;
let filePath: string;
let consoleSpies: MockInstance[];
const originalFilePath = process.env.CONTACTS_FILE_PATH;

function postRequest(body: string, contentType = "application/json"): Request {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "content-type": contentType },
    body,
  });
}

function postJson(payload: unknown): Promise<Response> {
  return POST(postRequest(JSON.stringify(payload)));
}

async function readRecords(): Promise<ContactRecord[]> {
  return JSON.parse(await readFile(filePath, "utf8")) as ContactRecord[];
}

async function fileExists(): Promise<boolean> {
  return readFile(filePath).then(
    () => true,
    () => false,
  );
}

function loggedText(): string {
  return JSON.stringify(consoleSpies.flatMap((spy) => spy.mock.calls));
}

beforeEach(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), "contacts-route-"));
  filePath = path.join(dir, "contacts.json");
  process.env.CONTACTS_FILE_PATH = filePath;
  consoleSpies = CONSOLE_METHODS.map((method) =>
    vi.spyOn(console, method).mockImplementation(() => undefined),
  );
});

afterEach(async () => {
  // Every case, valid or not, must leave the name and email out of the logs.
  expect(loggedText()).not.toContain(NAME);
  expect(loggedText()).not.toContain(EMAIL);
  vi.restoreAllMocks();
  if (originalFilePath === undefined) delete process.env.CONTACTS_FILE_PATH;
  else process.env.CONTACTS_FILE_PATH = originalFilePath;
  await rm(dir, { recursive: true, force: true });
});

describe("POST /api/contact", () => {
  it("responde 201 y guarda el registro cuando los datos son válidos", async () => {
    const response = await postJson({ name: NAME, email: EMAIL });

    expect(response.status).toBe(201);
    const records = await readRecords();
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({ name: NAME, email: EMAIL });
  });

  it("no devuelve el nombre ni el email en la respuesta 201", async () => {
    const response = await postJson({ name: NAME, email: EMAIL });
    const text = await response.text();

    expect(JSON.parse(text)).toEqual({ ok: true });
    expect(text).not.toContain(NAME);
    expect(text).not.toContain(EMAIL);
  });

  it("responde 400 con un mensaje claro y no guarda nada si el email es inválido", async () => {
    const response = await postJson({ name: NAME, email: "no-es-un-email" });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Revisa los datos del formulario",
      fields: { email: "El email no tiene un formato válido" },
    });
    expect(await fileExists()).toBe(false);
  });

  it.each([
    ["vacío", ""],
    ["de 101 caracteres", "a".repeat(101)],
  ])("responde 400 y no guarda nada si el nombre es %s", async (_label, name) => {
    const response = await postJson({ name, email: EMAIL });

    expect(response.status).toBe(400);
    const body = (await response.json()) as { fields: { name?: string } };
    expect(body.fields.name).toBeDefined();
    expect(await fileExists()).toBe(false);
  });

  it("no modifica un archivo existente cuando los datos son inválidos", async () => {
    await postJson({ name: NAME, email: EMAIL });
    const before = await readFile(filePath, "utf8");

    const response = await postJson({ name: "", email: EMAIL });

    expect(response.status).toBe(400);
    expect(await readFile(filePath, "utf8")).toBe(before);
  });

  it("responde 400 si el JSON está mal formado", async () => {
    const response = await POST(postRequest('{"name": "Ana", '));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Solicitud inválida" });
    expect(await fileExists()).toBe(false);
  });

  it("responde 400 si la solicitud no tiene cuerpo", async () => {
    const response = await POST(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
      }),
    );

    expect(response.status).toBe(400);
    expect(await fileExists()).toBe(false);
  });

  it("responde 400 si el cuerpo no es UTF-8 válido", async () => {
    const response = await POST(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: new Uint8Array([0x7b, 0xff, 0xfe, 0x7d]),
      }),
    );

    expect(response.status).toBe(400);
    expect(await fileExists()).toBe(false);
  });

  it("responde 400 si el content-type no es JSON", async () => {
    const response = await POST(
      postRequest(JSON.stringify({ name: NAME, email: EMAIL }), "text/plain"),
    );

    expect(response.status).toBe(400);
    expect(await fileExists()).toBe(false);
  });

  it("responde 400 si hay claves extra", async () => {
    const response = await postJson({ name: NAME, email: EMAIL, role: "admin" });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: "Solicitud inválida" });
    expect(await fileExists()).toBe(false);
  });

  it("responde 413 si el cuerpo supera 4 KB", async () => {
    const response = await postJson({ name: NAME, email: EMAIL, padding: "x".repeat(5000) });

    expect(response.status).toBe(413);
    expect(await fileExists()).toBe(false);
  });

  it("responde 413 si el content-length declarado supera 4 KB", async () => {
    const response = await POST(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json", "content-length": "999999" },
        body: JSON.stringify({ name: NAME, email: EMAIL }),
      }),
    );

    expect(response.status).toBe(413);
    expect(await fileExists()).toBe(false);
  });

  it("responde 500 genérico y registra el error sin datos personales si no puede guardar", async () => {
    const blocker = path.join(dir, "blocker");
    await writeFile(blocker, "");
    process.env.CONTACTS_FILE_PATH = path.join(blocker, "contacts.json");

    const response = await postJson({ name: NAME, email: EMAIL });
    const text = await response.text();

    expect(response.status).toBe(500);
    expect(JSON.parse(text)).toEqual({
      error: "No se pudo guardar el contacto. Inténtalo más tarde.",
    });
    expect(text).not.toContain(NAME);
    expect(text).not.toContain(EMAIL);
    expect(text).not.toContain(dir);

    const errorSpy = consoleSpies[CONSOLE_METHODS.indexOf("error")];
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(loggedText()).not.toContain(dir);
  });
});

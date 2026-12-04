import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  ContactStoreError,
  resolveContactsFilePath,
  saveContact,
  type ContactRecord,
} from "@/lib/contact/store";

let dir: string;
let filePath: string;

async function readRecords(): Promise<ContactRecord[]> {
  return JSON.parse(await readFile(filePath, "utf8")) as ContactRecord[];
}

beforeEach(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), "contacts-store-"));
  filePath = path.join(dir, "nested", "contacts.json");
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("saveContact", () => {
  it("crea el archivo y el directorio si no existen", async () => {
    const now = () => new Date("2026-12-04T10:00:00.000Z");
    const record = await saveContact({ name: "Ana", email: "ana@example.com" }, { filePath, now });

    expect(record).toMatchObject({
      name: "Ana",
      email: "ana@example.com",
      createdAt: "2026-12-04T10:00:00.000Z",
    });
    expect(record.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(await readRecords()).toEqual([record]);
  });

  it("agrega registros sin perder los anteriores", async () => {
    await saveContact({ name: "Ana", email: "ana@example.com" }, { filePath });
    await saveContact({ name: "Beto", email: "beto@example.com" }, { filePath });

    const records = await readRecords();
    expect(records.map((r) => r.name)).toEqual(["Ana", "Beto"]);
  });

  it("no pierde registros con 20 escrituras concurrentes", async () => {
    await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        saveContact({ name: `Persona ${i}`, email: `p${i}@example.com` }, { filePath }),
      ),
    );

    const records = await readRecords();
    expect(records).toHaveLength(20);
    expect(new Set(records.map((r) => r.email)).size).toBe(20);
  });

  it("guarda HTML literal y el archivo sigue siendo JSON válido", async () => {
    const name = '<script>alert("x")</script>';
    await saveContact({ name, email: "ana@example.com" }, { filePath });

    const records = await readRecords();
    expect(records[0]?.name).toBe(name);
  });

  it.skipIf(process.platform === "win32")("crea el archivo con permisos 0600", async () => {
    await saveContact({ name: "Ana", email: "ana@example.com" }, { filePath });
    const { mode } = await stat(filePath);
    expect(mode & 0o777).toBe(0o600);
  });

  it("no sobrescribe un archivo corrupto", async () => {
    await saveContact({ name: "Ana", email: "ana@example.com" }, { filePath });
    await writeFile(filePath, "esto no es json");

    await expect(
      saveContact({ name: "Beto", email: "beto@example.com" }, { filePath }),
    ).rejects.toThrow(ContactStoreError);
    expect(await readFile(filePath, "utf8")).toBe("esto no es json");
  });

  it("rechaza un archivo que no contiene una lista", async () => {
    await saveContact({ name: "Ana", email: "ana@example.com" }, { filePath });
    await writeFile(filePath, '{"no":"lista"}');

    await expect(
      saveContact({ name: "Beto", email: "beto@example.com" }, { filePath }),
    ).rejects.toMatchObject({ reason: "corrupt_file" });
  });

  it("falla con un error sin datos personales si no puede leer", async () => {
    // A directory in place of the file makes readFile fail with EISDIR.
    const error = await saveContact(
      { name: "Ana", email: "ana@example.com" },
      { filePath: dir },
    ).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ContactStoreError);
    expect((error as ContactStoreError).reason).toBe("read_failed");
    expect(String(error)).not.toContain("ana@example.com");
  });

  it("sigue funcionando después de un error anterior", async () => {
    await saveContact({ name: "Ana", email: "ana@example.com" }, { filePath: dir }).catch(
      () => undefined,
    );
    await saveContact({ name: "Beto", email: "beto@example.com" }, { filePath });
    expect(await readRecords()).toHaveLength(1);
  });
});

describe("resolveContactsFilePath", () => {
  const original = process.env.CONTACTS_FILE_PATH;

  afterEach(() => {
    if (original === undefined) delete process.env.CONTACTS_FILE_PATH;
    else process.env.CONTACTS_FILE_PATH = original;
  });

  it("usa ./data/contacts.json por defecto", () => {
    delete process.env.CONTACTS_FILE_PATH;
    expect(resolveContactsFilePath()).toBe(path.join(process.cwd(), "data", "contacts.json"));
  });

  it("ignora una variable vacía", () => {
    process.env.CONTACTS_FILE_PATH = "   ";
    expect(resolveContactsFilePath()).toBe(path.join(process.cwd(), "data", "contacts.json"));
  });

  it("usa CONTACTS_FILE_PATH cuando está definida", () => {
    process.env.CONTACTS_FILE_PATH = "/var/app/shared/contacts.json";
    expect(resolveContactsFilePath()).toBe(path.resolve("/var/app/shared/contacts.json"));
  });
});

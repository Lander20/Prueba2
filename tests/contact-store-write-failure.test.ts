import type * as FsPromises from "node:fs/promises";
import { mkdtemp, readdir, readFile, rename, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContactStoreError, saveContact } from "@/lib/contact/store";

// A real write failure (disk full, permissions) can't be reproduced reliably
// (CI may run as root), so the final rename is made to fail.
vi.mock("node:fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof FsPromises>();
  return { ...actual, rename: vi.fn(actual.rename) };
});

let dir: string;
let filePath: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), "contacts-write-failure-"));
  filePath = path.join(dir, "contacts.json");
});

afterEach(async () => {
  vi.mocked(rename).mockClear();
  await rm(dir, { recursive: true, force: true });
});

describe("saveContact cuando falla la escritura", () => {
  it("lanza write_failed sin rutas ni datos personales, conserva el archivo y limpia el temporal", async () => {
    await saveContact({ name: "Ana", email: "ana@example.com" }, { filePath });
    const before = await readFile(filePath, "utf8");

    vi.mocked(rename).mockRejectedValueOnce(
      Object.assign(new Error(`EACCES: permission denied, rename '${filePath}'`), {
        code: "EACCES",
      }),
    );
    const error = await saveContact(
      { name: "Beto", email: "beto@example.com" },
      { filePath },
    ).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ContactStoreError);
    expect((error as ContactStoreError).reason).toBe("write_failed");
    expect(String(error)).not.toContain(dir);
    expect(String(error)).not.toContain("beto@example.com");
    expect(await readFile(filePath, "utf8")).toBe(before);
    expect(await readdir(dir)).toEqual(["contacts.json"]);
  });

  it("vuelve a guardar normalmente después del fallo", async () => {
    vi.mocked(rename).mockRejectedValueOnce(new Error("EIO"));
    await saveContact({ name: "Ana", email: "ana@example.com" }, { filePath }).catch(
      () => undefined,
    );

    await saveContact({ name: "Beto", email: "beto@example.com" }, { filePath });
    const records = JSON.parse(await readFile(filePath, "utf8")) as { name: string }[];
    expect(records.map((r) => r.name)).toEqual(["Beto"]);
  });
});

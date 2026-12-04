import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ContactInput } from "./schema";

export interface ContactRecord {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface SaveContactOptions {
  /** Destination file. Defaults to CONTACTS_FILE_PATH or ./data/contacts.json. Never taken from the request. */
  filePath?: string;
  now?: () => Date;
}

export type ContactStoreErrorReason = "read_failed" | "corrupt_file" | "write_failed";

/** Error with a fixed message and no paths or personal data, safe to log. */
export class ContactStoreError extends Error {
  constructor(readonly reason: ContactStoreErrorReason) {
    super(`No se pudo guardar el contacto (${reason})`);
    this.name = "ContactStoreError";
  }
}

export function resolveContactsFilePath(): string {
  const fromEnv = process.env.CONTACTS_FILE_PATH?.trim();
  return fromEnv ? path.resolve(fromEnv) : path.join(process.cwd(), "data", "contacts.json");
}

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

async function readRecords(filePath: string): Promise<ContactRecord[]> {
  let raw: string;
  try {
    raw = await readFile(filePath, "utf8");
  } catch (error) {
    if (isMissingFile(error)) return [];
    throw new ContactStoreError("read_failed");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Never overwrite a corrupt file: someone has to look at it first.
    throw new ContactStoreError("corrupt_file");
  }
  if (!Array.isArray(parsed)) throw new ContactStoreError("corrupt_file");
  return parsed as ContactRecord[];
}

async function writeRecordsAtomically(filePath: string, records: ContactRecord[]): Promise<void> {
  const dir = path.dirname(filePath);
  const tmpPath = path.join(dir, `.${path.basename(filePath)}.${randomUUID()}.tmp`);
  try {
    await mkdir(dir, { recursive: true, mode: 0o700 });
    await writeFile(tmpPath, `${JSON.stringify(records, null, 2)}\n`, {
      encoding: "utf8",
      mode: 0o600,
    });
    await rename(tmpPath, filePath);
  } catch {
    await unlink(tmpPath).catch(() => undefined);
    throw new ContactStoreError("write_failed");
  }
}

async function appendRecord(
  input: ContactInput,
  options: SaveContactOptions,
): Promise<ContactRecord> {
  const filePath = options.filePath ?? resolveContactsFilePath();
  const now = options.now ?? (() => new Date());

  const records = await readRecords(filePath);
  const record: ContactRecord = {
    id: randomUUID(),
    name: input.name,
    email: input.email,
    createdAt: now().toISOString(),
  };
  await writeRecordsAtomically(filePath, [...records, record]);
  return record;
}

// Serializes writes inside this process so that concurrent requests don't lose records.
let writeQueue: Promise<unknown> = Promise.resolve();

/**
 * Appends a contact to the JSON file. The value is stored as received (already validated);
 * escaping happens when it is rendered, not here.
 */
export function saveContact(
  input: ContactInput,
  options: SaveContactOptions = {},
): Promise<ContactRecord> {
  const task = writeQueue.then(() => appendRecord(input, options));
  writeQueue = task.catch(() => undefined);
  return task;
}

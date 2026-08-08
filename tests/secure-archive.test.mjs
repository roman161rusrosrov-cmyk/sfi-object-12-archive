import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const envelopePath = new URL("../public/assets/secure/archive.sfi.json", import.meta.url);
const appPath = new URL("../src/App.tsx", import.meta.url);

test("secure envelope uses the required authenticated encryption profile", async () => {
  const serialized = await readFile(envelopePath, "utf8");
  const envelope = JSON.parse(serialized);

  assert.equal(envelope.magic, "SFI12");
  assert.equal(envelope.version, 1);
  assert.equal(envelope.kdf.name, "PBKDF2-HMAC-SHA-256");
  assert.equal(envelope.kdf.iterations, 900_000);
  assert.equal(envelope.cipher.name, "AES-256-GCM");
  assert.ok(envelope.kdf.salt.length >= 20);
  assert.ok(envelope.cipher.iv.length >= 16);
  assert.ok(envelope.payload.length > 1_000_000);
});

test("encrypted artifact contains no Cyrillic plaintext", async () => {
  const serialized = await readFile(envelopePath, "utf8");
  assert.doesNotMatch(serialized, /[А-Яа-яЁё]/);
});

test("client keeps access state out of browser storage", async () => {
  const source = await readFile(appPath, "utf8");
  assert.doesNotMatch(source, /\b(?:localStorage|sessionStorage)\b/);
  assert.doesNotMatch(source, /serviceWorker\s*\.\s*register/);
  assert.doesNotMatch(source, /ПАРОЛЬ ВЛАДЕЛЬЦА/);
});

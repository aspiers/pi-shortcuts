import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  configuredShortcut,
  DEFAULT_SHORTCUT,
  normalizeShortcut,
  readShortcutSetting,
} from "../settings.ts";

test("normalizeShortcut preserves the default when no setting exists", () => {
  assert.equal(normalizeShortcut(undefined), DEFAULT_SHORTCUT);
});

test("normalizeShortcut accepts valid Pi key identifiers", () => {
  assert.equal(normalizeShortcut(" Alt + Shift + S "), "alt+shift+s");
  assert.equal(normalizeShortcut("ctrl+pageUp"), "ctrl+pageUp");
});

test("normalizeShortcut disables aliases and boolean false", () => {
  for (const value of ["", "none", "off", "false", false]) {
    assert.equal(normalizeShortcut(value), undefined);
  }
});

test("normalizeShortcut falls back for malformed key identifiers", () => {
  assert.equal(normalizeShortcut("ctrl+ctrl+k"), DEFAULT_SHORTCUT);
  assert.equal(normalizeShortcut("ctrl+not-a-key"), DEFAULT_SHORTCUT);
});

test("configuredShortcut gives PI_SHORTCUTS_KEY precedence", () => {
  assert.equal(configuredShortcut("/missing/settings.json", "alt+x"), "alt+x");
  assert.equal(configuredShortcut("/missing/settings.json", "none"), undefined);
});

test("configuredShortcut reads package configuration", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "pi-shortcuts-settings-"));
  const settingsPath = path.join(directory, "settings.json");
  await writeFile(settingsPath, JSON.stringify({ shortcut: "none" }));

  assert.equal(readShortcutSetting(settingsPath), "none");
  assert.equal(configuredShortcut(settingsPath, null), undefined);
});

test("configuredShortcut tolerates missing or malformed settings", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "pi-shortcuts-settings-"));
  const settingsPath = path.join(directory, "settings.json");

  assert.equal(configuredShortcut(settingsPath, null), DEFAULT_SHORTCUT);
  await writeFile(settingsPath, "not json");
  assert.equal(configuredShortcut(settingsPath, null), DEFAULT_SHORTCUT);
});

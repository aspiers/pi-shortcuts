import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getAgentDir } from "@earendil-works/pi-coding-agent";
import { Key, type KeyId } from "@earendil-works/pi-tui";

export const DEFAULT_SHORTCUT = Key.ctrlAlt("k");

const MODIFIERS = new Set(["alt", "ctrl", "shift", "super"]);
const SYMBOL_KEYS = new Set([
  "`", "-", "=", "[", "]", "\\", ";", "'", ",", ".", "/",
  "!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "_", "+",
  "|", "~", "{", "}", ":", "<", ">", "?",
]);
const SPECIAL_KEYS = new Set([
  "escape", "esc", "enter", "return", "tab", "space", "backspace", "delete",
  "insert", "clear", "home", "end", "pageup", "pagedown", "up", "down", "left", "right",
  ...Array.from({ length: 12 }, (_, index) => `f${index + 1}`),
]);

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function userConfigPath(): string {
  return join(getAgentDir(), "pi-shortcuts.json");
}

export function readShortcutSetting(configPath = userConfigPath()): unknown {
  try {
    const config = asRecord(JSON.parse(readFileSync(configPath, "utf8")));
    return config?.shortcut;
  } catch {
    return undefined;
  }
}

function normalizeBaseKey(value: string): string | undefined {
  if (/^[a-z0-9]$/.test(value) || SYMBOL_KEYS.has(value)) return value;
  if (!SPECIAL_KEYS.has(value)) return undefined;
  if (value === "pageup") return "pageUp";
  if (value === "pagedown") return "pageDown";
  return value;
}

export function normalizeShortcut(value: unknown): KeyId | undefined {
  if (value === false) return undefined;
  if (typeof value !== "string") return DEFAULT_SHORTCUT;

  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized === "none" || normalized === "off" || normalized === "false") {
    return undefined;
  }

  const parts = normalized.split("+").map((part) => part.trim());
  const baseKey = normalizeBaseKey(parts.pop() ?? "");
  const modifiers = parts;
  if (!baseKey || modifiers.some((modifier) => !MODIFIERS.has(modifier)) || new Set(modifiers).size !== modifiers.length) {
    return DEFAULT_SHORTCUT;
  }

  return [...modifiers, baseKey].join("+") as KeyId;
}

export function configuredShortcut(
  configPath?: string,
  environmentValue: string | null = process.env.PI_SHORTCUTS_KEY ?? null,
): KeyId | undefined {
  return normalizeShortcut(environmentValue ?? readShortcutSetting(configPath));
}

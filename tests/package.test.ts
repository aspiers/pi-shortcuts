import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const CURRENT_AGENT_PACKAGE = "@earendil-works/pi-coding-agent";
const CURRENT_TUI_PACKAGE = "@earendil-works/pi-tui";
const LEGACY_AGENT_PACKAGE = "@mariozechner/pi-coding-agent";
const LEGACY_TUI_PACKAGE = "@mariozechner/pi-tui";

interface PackageJson {
  peerDependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

async function readPackageJson(): Promise<PackageJson> {
  return JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
}

test("pi package targets the current @earendil-works package namespace", async () => {
  const pkg = await readPackageJson();

  assert.equal(pkg.peerDependencies?.[CURRENT_AGENT_PACKAGE], "*");
  assert.equal(pkg.peerDependencies?.[CURRENT_TUI_PACKAGE], "*");
  assert.equal(pkg.peerDependencies?.[LEGACY_AGENT_PACKAGE], undefined);
  assert.equal(pkg.peerDependencies?.[LEGACY_TUI_PACKAGE], undefined);
  assert.equal(pkg.devDependencies?.[CURRENT_AGENT_PACKAGE], "latest");
  assert.equal(pkg.devDependencies?.[CURRENT_TUI_PACKAGE], "latest");
});

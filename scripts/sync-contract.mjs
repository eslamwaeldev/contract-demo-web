#!/usr/bin/env node
// Pull the backend's committed openapi.json into contract/ and regenerate types.
// Usage: npm run sync:contract                       (backend dev)
//        npm run sync:contract -- --ref <branch|sha> (e.g. a backend PR head)
//        npm run sync:contract -- --file <path>      (a local file)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const BACKEND_REPO = process.env.BACKEND_REPO || process.env.npm_package_config_backendRepo;
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const ref = opt("--ref") ?? "dev";
const file = opt("--file");

const dirty = execFileSync("git", ["status", "--porcelain", "--", "contract/"], { encoding: "utf8" }).trim();
if (dirty) {
  console.error("contract/ has uncommitted changes; commit or discard them first.");
  process.exit(1);
}

let spec;
let source;
if (file) {
  spec = readFileSync(file, "utf8");
  source = file;
} else {
  if (!BACKEND_REPO || BACKEND_REPO.startsWith("OWNER/")) {
    console.error('Set the backend repo in package.json ("config": {"backendRepo": "owner/name"}) or BACKEND_REPO.');
    process.exit(1);
  }
  // Uses the developer's own `gh auth login`; no new secrets.
  spec = execFileSync(
    "gh",
    ["api", "-H", "Accept: application/vnd.github.raw", `repos/${BACKEND_REPO}/contents/openapi.json?ref=${encodeURIComponent(ref)}`],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  const sha = execFileSync(
    "gh",
    ["api", `repos/${BACKEND_REPO}/commits/${encodeURIComponent(ref)}`, "--jq", ".sha"],
    { encoding: "utf8" },
  ).trim();
  source = `${BACKEND_REPO}@${sha} (${ref})`;
}

JSON.parse(spec); // fail fast if it isn't JSON
writeFileSync("contract/openapi.json", spec);
execFileSync("npm", ["run", "gen:api"], { stdio: "inherit", shell: process.platform === "win32" });
console.log(`Synced contract from ${source}`);

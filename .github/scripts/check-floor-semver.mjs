// Fails a pull request that raises a declared minimum platform version
// (package.json "node-red.version" or "engines.node") unless
// semantic-release would publish it as a major release. Raising a minimum
// drops users on older platforms, which is a breaking change.
//
// Usage: node .github/scripts/check-floor-semver.mjs [base-ref]
// Default base: origin/$GITHUB_BASE_REF (set on pull_request runs).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { analyzeCommits } from "@semantic-release/commit-analyzer";

const base = process.argv[2] || `origin/${process.env.GITHUB_BASE_REF || "master"}`;
// The base ref ends up in git arguments: accept only a plain ref name, so it
// can never be read as an option (e.g. "--output=...").
if (!/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(base) || base.includes("..")) {
  console.error(`Refusing unexpected base ref: ${JSON.stringify(base)}`);
  process.exit(2);
}
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

const floors = (pkg) => ({
  "node-red.version": pkg["node-red"]?.version,
  "engines.node": pkg.engines?.node,
});
const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
// Lowest version mentioned in a range such as ">=4.0.0" or "^22 || >=24".
const minOf = (range) =>
  [...String(range ?? "").matchAll(/(\d+)(?:\.(\d+))?(?:\.(\d+))?/g)]
    .map((m) => [Number(m[1]), Number(m[2] ?? 0), Number(m[3] ?? 0)])
    .sort(cmp)[0] ?? [0, 0, 0];

const before = floors(JSON.parse(git("show", "--end-of-options", `${base}:package.json`)));
const after = floors(JSON.parse(readFileSync("package.json", "utf8")));
const raised = Object.keys(after).filter((k) => cmp(minOf(after[k]), minOf(before[k])) > 0);
if (raised.length === 0) {
  console.log(`No minimum platform version raised since ${base}.`);
  process.exit(0);
}
for (const k of raised) console.log(`Minimum raised: ${k} ${before[k]} -> ${after[k]}`);

// Analyse the PR's commits exactly as the release will: same plugin, same
// options as .releaserc (the default Angular preset when none are given).
const releaserc = JSON.parse(readFileSync(".releaserc", "utf8"));
const entry = releaserc.plugins.find(
  (p) => (Array.isArray(p) ? p[0] : p) === "@semantic-release/commit-analyzer",
);
const pluginConfig = Array.isArray(entry) ? entry[1] : {};
const commits = git("log", "--no-merges", "--format=%H%x1f%B%x1e", "--end-of-options", `${base}..HEAD`)
  .split("\x1e")
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => {
    const [hash, message] = s.split("\x1f");
    return { hash, message };
  });
const type = await analyzeCommits(pluginConfig, {
  commits,
  cwd: process.cwd(),
  options: {},
  logger: { log() {}, error: console.error },
});
const kind = type ? `a ${type}` : "no";
console.log(`semantic-release would make ${kind} release from ${commits.length} commit(s).`);
if (type !== "major") {
  console.error(
    "Raising a minimum platform version is a breaking change. Add a footer\n" +
      "  BREAKING CHANGE: Requires Node-RED X / Node.js Y or later.\n" +
      "to one of the commits, under a normal header such as 'fix: ...'.\n" +
      "Note: a '!' after the type (fix!:) is NOT recognised by this repo's\n" +
      "release config and makes semantic-release skip the commit.",
  );
  process.exit(1);
}

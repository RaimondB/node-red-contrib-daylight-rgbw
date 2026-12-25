# Contributing: development process

This is how a change gets from idea to a published npm release, and the
rules that keep releases working and versions honest. It applies to people
and to AI assistants (see `CLAUDE.md`).

## 1. Change flow

1. **Branch** from `master`. Never push to `master` directly: every push to
   `master` runs `npm-publish.yml` and can publish a release.
2. **Check locally** before pushing:
   ```sh
   npm ci && npm test
   node .github/scripts/check-floor-semver.mjs origin/master   # if you touched package.json
   ```
3. **Open a PR** to `master`, then enable auto-merge:
   `gh pr merge <N> --auto --merge --delete-branch`.
   Use a **merge commit**, not squash, so semantic-release sees every
   commit message (including `BREAKING CHANGE:` footers). If you do squash,
   put the footer in the squash commit body.
4. **CI must pass** (`.github/workflows/npm-ci.yml`):
   | Job | What it guarantees |
   |---|---|
   | `build (22.x/24.x/26.x)` | Tests pass on every supported Node.js. Installs with the release Node (npm 11+), then tests on the matrix Node. |
   | `floor` | Tests pass on the **declared minimum**: Node-RED `node-red.version` on Node.js `engines.node`, read from `package.json`. |
   | `release-check` | The publish toolchain works on the release Node (`.node-version`): semantic-release starts and loads every plugin, `node_modules/.bin/npm` >= 11.5.1 (npm OIDC trusted publishing), and a raised minimum is released as a major. |
5. **Release** happens automatically on merge: `npm-publish.yml` runs
   semantic-release, which picks the version from the commit messages,
   publishes to npm with provenance (OIDC, no token), and creates the GitHub
   release.
   If the [Node-RED site](https://flows.nodered.org/node/node-red-contrib-daylight-rgbw)
   still shows the old version after a while, sign in there and use its
   refresh button.

Dependabot PRs follow the same path. `dependabot-auto-merge.yml` auto-merges
npm patch/minor updates and `actions/*` updates once CI is green; npm
**majors stay manual**. A major bump of the release toolchain
(semantic-release, its plugins, npm) must pass `release-check` before you
merge it. Example: semantic-release 26 needs Node >= 26.13, so it can only
land together with a `.node-version` bump.

## 2. Commit messages and versioning

[Semantic Versioning](https://semver.org) driven by commit messages in the
**Angular** convention (the semantic-release default used by `.releaserc`):

| Commit | Release |
|---|---|
| `fix: ...`, `fix(deps): ...` | patch |
| `feat: ...` | minor |
| any type + a `BREAKING CHANGE: <what users must do>` footer | **major** |
| `docs:`, `ci:`, `build:`, `chore:`, `test:`, `refactor:` | no release |

A `!` after the type (`fix!: ...`) is **not** understood by this repo's
release config. semantic-release silently skips such a commit, so use the
footer.

Breaking changes include removing or renaming a node, config property or
output, changing message formats, and **raising a minimum platform
version** (section 3).

## 3. Platform support policy

The package declares the platform versions it supports in `package.json`:
`node-red.version` (Node-RED's palette manager enforces it) and
`engines.node`. We only support platform versions their own projects still
support:

- **Node-RED:** the oldest major that is still *active* or in
  *maintenance* per the [Node-RED release plan](https://nodered.org/about/releases/).
- **Node.js:** the oldest LTS that is not end-of-life per the
  [Node.js release schedule](https://github.com/nodejs/Release#release-schedule),
  and at least what that Node-RED major requires.
- The test matrix covers every supported Node.js LTS.

Rules:

- **Raising a minimum is a breaking change**: release it as a major version
  with a `BREAKING CHANGE:` footer that names the new minimum.
  `release-check` fails the PR otherwise. Lowering a minimum is not breaking.
- The declared minimum must be the tested minimum. The `floor` job reads it
  from `package.json`, so change the two fields and CI follows.
- Review the minimums when a platform version reaches end-of-life, and batch
  the raises into one major release where the dates allow.

Upcoming end-of-life dates (as of 2026-12):

| Platform | End-of-life | Action |
|---|---|---|
| Node-RED 4.x | 2026-12-31 | raise `node-red.version` to `>=5.0.0`. Node-RED 5 needs Node.js >= 22.9; keep `engines.node` in step. |
| Node.js 22 | 2027-04-30 | raise `engines.node` to `>=24`, drop `22.x` from the matrix |

## 4. Release toolchain

- The release Node version lives in `.node-version`. `npm-publish.yml` and
  the CI install steps read it, so bump it in one place.
- `npm` is a direct devDependency on purpose. `@semantic-release/npm`
  publishes with `node_modules/.bin/npm`, which must be >= 11.5.1 for OIDC
  trusted publishing. A nested npm 10 from Node-RED would give `ENEEDAUTH`.
- Required checks in branch protection must match the CI job names. When the
  Node matrix changes, update branch protection in the same change.

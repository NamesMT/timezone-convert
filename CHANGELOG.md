# Changelog


## v1.5.0

[compare changes](https://github.com/NamesMT/timezone-convert/compare/v1.4.2...v1.5.0)

### 🚀 Enhancements

- Return the default IANA zone for Windows ids and display names ([05a1f31](https://github.com/NamesMT/timezone-convert/commit/05a1f31))

### 🩹 Fixes

- Parse copied calendar labels with Unicode minus and surrounding whitespace ([600ba33](https://github.com/NamesMT/timezone-convert/commit/600ba33))
- Generate zone data from CLDR 49.1 to correct 13 mappings ([ca95ace](https://github.com/NamesMT/timezone-convert/commit/ca95ace))
- Recognise current Windows display names for Astana and Bishkek ([03cb674](https://github.com/NamesMT/timezone-convert/commit/03cb674))
- Match earlier Windows display names with short UTC offsets ([6a77f0f](https://github.com/NamesMT/timezone-convert/commit/6a77f0f))
- Map Scoresbysund, Casey and Vostok to zones with the right offset ([ed1a8af](https://github.com/NamesMT/timezone-convert/commit/ed1a8af))
- Ship the Unicode license with the package ([0fb8461](https://github.com/NamesMT/timezone-convert/commit/0fb8461))

### 📖 Documentation

- Explain that Intl may report an older zone name ([47b46f7](https://github.com/NamesMT/timezone-convert/commit/47b46f7))
- Tell upgraders which results change in 1.5.0 ([ec20eec](https://github.com/NamesMT/timezone-convert/commit/ec20eec))

### 📦 Build

- Support CRLF checkouts in the time zone generator ([f6f377c](https://github.com/NamesMT/timezone-convert/commit/f6f377c))

### 🤖 CI

- Check npm provenance metadata and support guarded publish-only retries ([f73f934](https://github.com/NamesMT/timezone-convert/commit/f73f934))
- Update Node actions and limit checkout credentials to read-only fetches ([cc1920c](https://github.com/NamesMT/timezone-convert/commit/cc1920c))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))
- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## v1.4.2

[compare changes](https://github.com/NamesMT/timezone-convert/compare/v1.4.1...v1.4.2)

### 🩹 Fixes

- **release:** Validate canonical versions and order prereleases with semver ([ef11174](https://github.com/NamesMT/timezone-convert/commit/ef11174))
- **release:** Validate notes before pushing the commit and tag atomically ([fb260c3](https://github.com/NamesMT/timezone-convert/commit/fb260c3))
- Reject inherited timezone names and update TypeScript and Vitest ([44cb1b2](https://github.com/NamesMT/timezone-convert/commit/44cb1b2))
- Build distribution files for clean npm and pnpm packs ([0958228](https://github.com/NamesMT/timezone-convert/commit/0958228))
- Mark GitHub prereleases and publish them to npm next ([a79364f](https://github.com/NamesMT/timezone-convert/commit/a79364f))

### 📖 Documentation

- Add the working-method, conciseness and user-docs rules ([859e6c7](https://github.com/NamesMT/timezone-convert/commit/859e6c7))
- Make the README rule a preference, not a false description ([81377cb](https://github.com/NamesMT/timezone-convert/commit/81377cb))
- Add the three-tier docs convention ([988d707](https://github.com/NamesMT/timezone-convert/commit/988d707))
- **agent:** Canonical section names and order, and the method inline ([af65073](https://github.com/NamesMT/timezone-convert/commit/af65073))
- **agents:** Bound code-comment length, not just its topic ([4283478](https://github.com/NamesMT/timezone-convert/commit/4283478))
- Re-baseline agent docs onto canonical blocks ([ce9978d](https://github.com/NamesMT/timezone-convert/commit/ce9978d))

### 🏡 Chore

- **devcontainer:** Migrate pnpm store mount to XDG ~/.local/share/pnpm ([ecae7f1](https://github.com/NamesMT/timezone-convert/commit/ecae7f1))

### ✅ Tests

- **release:** Distinguish invalid versions from non-increasing updates ([aec8cd0](https://github.com/NamesMT/timezone-convert/commit/aec8cd0))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))
- Codex
- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.4.1

[compare changes](https://github.com/NamesMT/timezone-convert/compare/v1.4.0...v1.4.1)

### 📖 Documentation

- Add npm metadata and correct repository URL casing ([646d41a](https://github.com/NamesMT/timezone-convert/commit/646d41a))

### 🏡 Chore

- Drop ./ prefix from bin to silence npm publish warning ([2d5fd5f](https://github.com/NamesMT/timezone-convert/commit/2d5fd5f))
- **devcontainer:** Migrate from Alpine (musl) to Arch (glibc) image ([b667ff1](https://github.com/NamesMT/timezone-convert/commit/b667ff1))
- **devcontainer:** Bootstrap pnpm via corepack when missing ([382f4a2](https://github.com/NamesMT/timezone-convert/commit/382f4a2))

### 🤖 CI

- **release:** Dispatch releases by hand and add an AGENTS.md ([f6aad22](https://github.com/NamesMT/timezone-convert/commit/f6aad22))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.4.0

[compare changes](https://github.com/namesmt/timezone-convert/compare/v1.3.7...v1.4.0)

### 💅 Refactors

- Use generic interface types for timezone maps ([83ac632](https://github.com/namesmt/timezone-convert/commit/83ac632))

### 📦 Build

- Migrate to tsdown with native import maps ([d355243](https://github.com/namesmt/timezone-convert/commit/d355243))

### 🏡 Chore

- Clean template leftovers from .gitignore ([1eff088](https://github.com/namesmt/timezone-convert/commit/1eff088))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.3.7

[compare changes](https://github.com/namesmt/timezone-convert/compare/v1.3.6...v1.3.7)

### 🩹 Fixes

- Drop deprecated baseUrl and annotate obuild config type (TS6 typedoc) ([943afb4](https://github.com/namesmt/timezone-convert/commit/943afb4))

### 🏡 Chore

- Migrate to pnpm 12 ([b930d4b](https://github.com/namesmt/timezone-convert/commit/b930d4b))

### 🤖 CI

- Use pnpm/action-setup for pnpm 12 ([e7f6b5f](https://github.com/namesmt/timezone-convert/commit/e7f6b5f))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.3.6

[compare changes](https://github.com/namesmt/timezone-convert/compare/v1.3.5...v1.3.6)

### 🩹 Fixes

- Missing cli build ([5a93d54](https://github.com/namesmt/timezone-convert/commit/5a93d54))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.3.5

[compare changes](https://github.com/namesmt/timezone-convert/compare/v1.3.4...v1.3.5)

### 🏡 Chore

- Update deps, correct `sideEffects` ([cbbee08](https://github.com/namesmt/timezone-convert/commit/cbbee08))
- Disable sourcemap ([2478f6c](https://github.com/namesmt/timezone-convert/commit/2478f6c))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.3.4

[compare changes](https://github.com/namesmt/timezone-convert/compare/v1.3.2...v1.3.4)

### 💅 Refactors

- Fs structuring ([bdafea3](https://github.com/namesmt/timezone-convert/commit/bdafea3))

### 🏡 Chore

- Use `imports` mapping ([85d9d5a](https://github.com/namesmt/timezone-convert/commit/85d9d5a))
- Update deps ([f6b4f1b](https://github.com/namesmt/timezone-convert/commit/f6b4f1b))
- Housekeep, switch to `obuild` ([0c199cf](https://github.com/namesmt/timezone-convert/commit/0c199cf))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.3.2

[compare changes](https://github.com/namesmt/timezone-convert/compare/v1.3.1...v1.3.2)

### 🏡 Chore

- Add `main` entrypoint for bundlephobia ([2db06b6](https://github.com/namesmt/timezone-convert/commit/2db06b6))
- Update deps ([6abddbb](https://github.com/namesmt/timezone-convert/commit/6abddbb))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.3.1

[compare changes](https://github.com/namesmt/timezone-convert/compare/v1.3.0...v1.3.1)

### 🔥 Performance

- Initialize all keyed maps in one loop ([de72aff](https://github.com/namesmt/timezone-convert/commit/de72aff))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.3.0

[compare changes](https://github.com/namesmt/timezone-convert/compare/v1.2.5...v1.3.0)

### 🚀 Enhancements

- Add `typedoc` action ([a2b6e6c](https://github.com/namesmt/timezone-convert/commit/a2b6e6c))

### 🏡 Chore

- Add `keywords` ([f6fe920](https://github.com/namesmt/timezone-convert/commit/f6fe920))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.2.5

[compare changes](https://github.com/namesmt/timezone-convert/compare/v1.2.4...v1.2.5)

### 📖 Documentation

- **README:** Reword ([63f1607](https://github.com/namesmt/timezone-convert/commit/63f1607))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.2.4

[compare changes](https://github.com/namesmt/timezone-convert/compare/v1.2.3...v1.2.4)

### 📖 Documentation

- **README:** Add `jq` example ([0044dad](https://github.com/namesmt/timezone-convert/commit/0044dad))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.2.3

[compare changes](https://github.com/namesmt/timezone-convert/compare/vv0.1.0...v1.2.3)

## vv0.1.0


### 🏡 Chore

- Init MVP ([e3964d6](https://github.com/namesmt/timezone-convert/commit/e3964d6))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))


<div align="center">

<h1>timezone-convert</h1>

<h3>Convert between timezone formats</h3>
<img src="./branding.svg" alt="Project's branding image" width="320"/>

</div>

# timezone-convert ![TypeScript heart icon](https://img.shields.io/badge/♡-%23007ACC.svg?logo=typescript&logoColor=white)

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![Codecov][codecov-src]][codecov-href]
[![Bundlejs][bundlejs-src]][bundlejs-href]

* [timezone-convert ](#timezone-convert-)
  * [Overview](#overview)
    * [Important notes](#important-notes)
      * [Imperfect accuracy](#imperfect-accuracy)
      * [Partial 'etcetera' and 'backward' zones for IANA](#partial-etcetera-and-backward-zones-for-iana)
      * [Windows machines without the 2026 updates](#windows-machines-without-the-2026-updates)
  * [Features](#features)
  * [Usage](#usage)
    * [CLI](#cli)
    * [Programatic](#programatic)
      * [Install package](#install-package)
      * [Import \& use:](#import--use)
  * [Releasing](#releasing)
  * [License](#license)

## Overview

**timezone-convert** is a small and efficient utility library and CLI for (smart parsing and) converting between timezone formats.

### Important notes

#### Imperfect accuracy

The primary goal of the project is to focus on converting from one timezone format into a roughly accurate representation in other formats for possible of use with other libraries (e.g Windows display name from calendar => TZID / IANA for datetime manipulation), and AS SIMPLE AS POSSIBLE, things like extensive array mapping (Windows id => Multiple IANA ids) won't be available. A Windows id or display name returns the default IANA id that Unicode CLDR gives for it, such as `America/Chicago` for `Central Standard Time`.

`Intl.DateTimeFormat().resolvedOptions()` may report a returned id under an older name, such as `Asia/Calcutta` for `Asia/Kolkata` or `Europe/Kiev` for `Europe/Kyiv`. Compare zones by their behaviour, not by the string.

#### Upgrading to 1.5.0

- 72 Windows ids and display names return a different IANA id: now the common default, such as `America/Chicago` instead of `US/Indiana-Starke`. The offsets have been the same since 2015, but check any code that stores or compares the id.
- `America/Indiana/Valparaiso` returns `undefined`. It never was an IANA id.

#### Partial 'etcetera' and 'backward' zones for IANA

The project will only supports the `ETC` IANA ids that is also used by Windows, and only supports the commonly-used `backward` IANA ids (like `America/Indianapolis`), uncommon ids like `WET`, `W-SU` is not supported, but in a fast-check, this library should support a few more commonly-used ids than `windows-iana`.

#### Windows machines without the 2026 updates

Most of British Columbia, Alberta and Manitoba stopped changing their clocks in 2026. Microsoft added three Windows time zones for them in the September and October 2026 updates, and this library returns those ids. A Windows machine or service without the updates rejects them, so check that the target knows the id before you use it.

The previous ids are an hour off every winter. Until the target is updated, use a zone with the same offset instead:

| Returned id | Temporary replacement |
| --- | --- |
| `British Columbia Standard Time` | `Yukon Standard Time` |
| `Alberta Standard Time` | `Canada Central Standard Time` |
| `Manitoba Standard Time` | `SA Pacific Standard Time` |

The first two are Microsoft's own workarounds ([British Columbia](https://techcommunity.microsoft.com/blog/dstblog/british-columbia-2026-time-zone-update-available-now/4564507), [Alberta](https://techcommunity.microsoft.com/blog/dstblog/alberta-2026-time-zone-update-available-now/4564506)). For [Manitoba](https://techcommunity.microsoft.com/blog/dstblog/manitoba-2026-time-zone-update-available-now/4564515), Microsoft suggests Eastern Time with automatic daylight saving turned off; `SA Pacific Standard Time` is the closest id that has no daylight saving. Replacements match current time only, so do not use them for dates before November 2026.

## Features

* Parsing and converting between:
  * Windows display name
  * Windows time zone id
  * IANA (Olsen) tzdb ids
* Auto parse from any formats, just `parseTzAuto(str)`
* Parsers trim surrounding whitespace. Windows display labels also accept a Unicode minus sign and non-breaking spaces after the UTC offset.

## Usage

### CLI

```sh
npx timezone-convert "Europe/Athens"
# Outputs a JSON string of the parsed timezone
# { iana, windowsId, windowsDisplay }

# Example use with `jq`
npx -y timezone-convert Asia/Saigon | jq '.windowsDisplay'
```

### Programatic

#### Install package

```sh
# npm
npm install timezone-convert

# bun
bun add timezone-convert

# pnpm (recommended)
pnpm install timezone-convert
```

#### Import & use:

```ts
// ESM
import { parseTzAuto } from 'timezone-convert'

const bucharestTz = parseTzAuto('Europe/Bucharest')
```

Unknown timezone names return `undefined` in the library and exit with status 1 in the CLI. The three exported lookup tables have no prototype. Use `Object.hasOwn(ianaMap, name)` to check membership.

## Releasing

Run `pnpm install` before checking a version locally. Use a higher SemVer without a leading `v` or build metadata. For example, `1.0.0-rc.10` follows `1.0.0-rc.2`.

Prereleases are marked on GitHub and published to npm under `next`, leaving `latest` unchanged.

If npm publication fails after the GitHub release, check npm for the exact version and any pending approvals. Once you confirm the upload failed, dispatch **Release** on `main` with the same version and **publish-only**. Select **dry-run** as well to check the retry without uploading. Only the release workflow and repository URL may differ from the tag.

Releases are **version-first and manual**: go to **Actions → Release → Run workflow**, enter the
version to ship (e.g. `1.5.0`, without a leading `v`) and run it.

The workflow validates that version against `package.json`, runs the full `check` gate
(lint + types + tests with coverage), builds, then lets
[changelogen](https://github.com/unjs/changelogen) derive the changelog from conventional commits,
bump `package.json`, write `CHANGELOG.md`, commit and tag `v<version>`. It pushes that commit and
tag, creates the GitHub release with the generated notes, and finally publishes to npm using
[trusted publishing](https://docs.npmjs.com/trusted-publishers) (OIDC — no `NPM_TOKEN` secret).
Enable the `dry-run` input to stop right before the push, release and publish.

There is no tag-triggered publish: pushing a tag on its own publishes nothing, so a tag can never
publish the same version twice.

One-time setup before the first run:

* publish the package once by hand — npm only lets you configure a trusted publisher for a package
  that already exists
* on npmjs.com → the package → **Settings → Trusted Publisher**, add this repository with the
  workflow filename `release.yml`

To preview a release locally:

```sh
pnpm run release:check 1.5.0 # validate a version against package.json
pnpm run release:preview     # print the changelog the next release would get
```

## License

The time zone data is generated from [Unicode CLDR](https://cldr.unicode.org) under the [Unicode License](./data/LICENSE-unicode.txt) and the public domain [IANA time zone database](https://www.iana.org/time-zones).

[![License][license-src]][license-href]

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/timezone-convert?labelColor=18181B&color=F0DB4F
[npm-version-href]: https://npmjs.com/package/timezone-convert
[npm-downloads-src]: https://img.shields.io/npm/dm/timezone-convert?labelColor=18181B&color=F0DB4F
[npm-downloads-href]: https://npmjs.com/package/timezone-convert
[codecov-src]: https://img.shields.io/codecov/c/gh/namesmt/timezone-convert/main?labelColor=18181B&color=F0DB4F
[codecov-href]: https://codecov.io/gh/namesmt/timezone-convert
[license-src]: https://img.shields.io/github/license/namesmt/timezone-convert.svg?labelColor=18181B&color=F0DB4F
[license-href]: https://github.com/namesmt/timezone-convert/blob/main/LICENSE
[bundlejs-src]: https://img.shields.io/bundlejs/size/timezone-convert?labelColor=18181B&color=F0DB4F
[bundlejs-href]: https://bundlejs.com/?q=timezone-convert

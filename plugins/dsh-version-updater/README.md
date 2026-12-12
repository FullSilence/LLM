# DSH version updater

English | [Русский](README_ru.md) | [中文](README_zh.md)

A DSH plugin that adds an update-check button to **Settings → General →
Version and updates**, right of the current-version row.

## What it does

- The built-in `current-version` row is shadowed (slot
  `settings.general.group.updates.item`, id `current-version`, priority −1):
  the version text stays on the left, a button appears on the right.
  Disabling the plugin restores the built-in row automatically.
- **Check** asks the host, which queries the GitHub releases of
  `deepseek-ai/deepseek-harness` (drafts skipped; the highest semver among
  `dsh-v*` tags wins, pre-releases included) and compares it with the running
  version. The result shows as a status next to the button.
- When a newer version exists, the button becomes **Update**. After an inline
  confirmation the host runs `npm install -g @deepseek-ai/dsh@<version>` and
  then restarts the `dsh.service` systemd unit (fallback: SIGTERM to the host
  process, covered by `Restart=always`). The browser connection drops; reload
  the page a few seconds later to run the new version.

## Requirements

- DSH `>=0.3.0-rc.1` (`engines.dsh`): the running version and above, no upper
  bound.
- Linux host managed by the `dsh.service` systemd unit, with DSH installed
  globally via npm under the same Node prefix (the update path relies on both).

## Install

From the repository root of a local checkout:

```sh
# through the Plugin Manager (preferred), or:
dsh plugin install /path/to/dsh-version-updater
```

The bundle inserts one row, `dsh-version-updater`, and contributes its web
client half to the settings page.

## Files

| Path | Role |
|---|---|
| `index.js` | Host half: API route, GitHub check, npm install, restart |
| `client.js` | Web client: shadowed version row with the button |
| `cordis.patch.yml` | Loader row insertion |
| `locale/{en,ru,zh}.json` | Plugin Manager metadata (`meta.title`, `meta.description`) |
| `docs/DETAIL.md` | Detail document for the Plugin Manager page |
| `icon.svg` | Row icon |

## Limitations

- The full update cycle (install + restart) was not exercised live: no newer
  release existed on GitHub at delivery time.
- npm's default-deny of install scripts (node-pty, koffi, protobufjs) is
  tolerated here because their prebuilt binaries load on x64 Linux; a release
  that requires building from source would need `--allow-scripts=…`.

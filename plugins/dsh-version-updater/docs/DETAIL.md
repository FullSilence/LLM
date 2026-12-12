# DSH version updater

Adds a **Check** button to the right of the current-version row in
Settings → General → **Version and updates**.

## How it works

- **Check** asks the host, which queries the GitHub releases of
  `deepseek-ai/deepseek-harness` (including pre-releases; the highest semver
  among non-draft releases wins) and compares it with the running version.
- If a newer version exists, the button becomes **Update**. Confirming runs
  `npm install -g @deepseek-ai/dsh@<version>` on the host and then restarts
  the `dsh.service` systemd unit (fallback: SIGTERM to the host process,
  covered by `Restart=always`).
- After the restart the browser connection drops; reload the page a few
  seconds later to run the new version.

## Limitations

- The update path assumes the host is managed by the `dsh.service` systemd
  unit and DSH is installed globally via npm under the same Node prefix.
- The button replaces the built-in `current-version` row only while the
  plugin is enabled; disabling it restores the built-in presentation.

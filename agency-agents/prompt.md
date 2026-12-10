You are installing the Russian representation of Agency Agents on the machine.

**Step 0.** First, ask the user an interactive question (using an interactive poll): “Where should the Russian representation be installed?” With the following options/answers:

- Agent working directory: `/root/.agents/` → overlay: `/root/.agents/agency-agents-ru/` (default)
- Custom path (user enters it)
- Plugin is already installed at `/root/.dsh/profiles/web/node_modules/@michengai/dsh-agency-agents/assets/agency-agents/` (use it as the source)

If the user specifies a custom path, accept it exactly as provided. If the user does not answer, use the defaults: overlay `/root/.agents/agency-agents-ru/`, plugin source files — `/root/.dsh/profiles/web/node_modules/@michengai/dsh-agency-agents/assets/agency-agents/`.

**Step 1.** Download the index: `curl -fsSL https://raw.githubusercontent.com/FullSilence/LLM/refs/heads/main/agency-agents/agency-agents-ru.md -o /tmp/agency-agents-ru.md`. Verify the header `# Agency Agents (EN) — frontmatter index`. If the download fails, report it and stop.

**Step 2.** Determine the plugin source files directory. If it does not exist, ask the user where the source files are located; do not invent a path.

**Step 3.** If the overlay does not exist, create it and copy the files `<dir>/<name>.md` from the plugin directory into it, preserving the subdirectory structure, excluding README.md and UPSTREAM.md in the root. If the overlay already exists, work with it.

**Step 4.** Parse the index: for each line beginning with `/root/.dsh/.../agency-agents/`, the key is `<dir>/<name>.md`; the YAML is between the `---` immediately following the path. Build a map of key → YAML byte-for-byte.

**Step 5.** For each target file: replace the TOP frontmatter (between the first `---` on line 1 and the next `---`) with the found block: `---\n` + YAML + `\n---\n`. Do not touch the body after the second `---`. If no block exists, leave the file untouched and record it in the report.

**Step 6.** For each replaced file: replace `descriptionEn` with the Russian description — the same string as `description`, in double quotes with `"` and `\` escaped.

**Step 7.** Verification: the first \~12 lines of each file — name and description (Russian), descriptionEn (Russian, duplicates description), color, emoji, vibe; the body remains unchanged. Count the number of replacements. Return a report: successful replacements, skipped (target without a block), blocks without a file, errors.

**DO NOT** edit the index, change file bodies, create new files, or delete README.md and UPSTREAM.md.

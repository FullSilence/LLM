# link-description-for-obsidian

From a repository or package link, produces a ready-made note for pasting into Obsidian: a short description, the full list of features, information about languages and translations.

## When to use

The user sends a link (GitHub, GitLab, npm, PyPI, plugin marketplace, documentation page) and asks to describe it. Trigger even without the words "Obsidian" or "note". Example requests: "description <link>", "give a short description of <link>", "describe the plugin", "describe the skill", "what does this package do", "briefly from the link", "make a note about <link>", "analyze the repository". Suitable for any objects: skills (SKILL.md), Claude Code plugins, Obsidian plugins, MCP servers, packages, extensions.

If there is a single link but the request is clearly about something else (for example, "fix a bug in this repository"), do not trigger the skill.

Multiple links are processed one by one, each with its own block.

## Output language

Always Russian unless the user specifies another. Names of commands, flags, APIs and original feature headings stay as in the source and are formatted as `code`.

## Step 1. Collect data

Do not invent anything. Facts are taken only from sources.

1. Open the submitted link (WebFetch). For GitHub, read the README and manifests via raw links and repository pages. For npm/PyPI, read the package page and the repository link from there.
2. Determine the type by content: `SKILL.md`, `plugin.json`, Obsidian `manifest.json`, `package.json`, `pyproject.toml`, MCP manifest, etc.
3. Read the README and the manifest, then the repository structure: `skills/`, `commands/`, `agents/`, `hooks/`, `src/`, `locales/`, `i18n/`, `lang/`.
4. If the README and the manifest are not enough to verify the features, look at the code: registered commands, tools, exported API, settings.
5. Collect: name, version, license, author and a link to their profile (for example, github.com/author), tags.
6. If the page did not open, do not guess. The field is marked `not verified`; in the end, ask in the chat for another link or a pasted README.

## Step 2. Determine languages

**Russian support (`ru_support`) is determined only by the interface and locales**: `locales/`, `i18n/`, `lang/`, `*.ru.json`, `ru.po`, language fields in the manifest.

- `yes`: the Russian locale exists and is complete.
- `partial`: the Russian locale exists but is incomplete.
- `no`: there is an interface, but no Russian locale. Specify which languages exist, and be sure to note whether English is present.
- `not applicable`: the object has no interface (for example, a regular skill or a library).

**Language in the heading: one, chosen by priority ru, en, the rest.**

- If there is an interface: take the interface language. If Russian exists, write `ru`; otherwise if English exists, `en`; otherwise the first of the available languages.
- If there is no interface: take the language of the description (README/SKILL.md) by the same priority: `ru`, then `en`, then the rest.
- Only one language goes into the heading, not a list.

In the "Languages and localization" section, list all found interface languages in priority order; if there is no interface, write "No interface".

**Documentation translations** (`README.ru.md`, `docs/ru/`, etc.) are given as a separate reference line and do not affect `ru_support`.

## Step 3. Compose the description and features

- Description: 3–5 sentences. What it is, who it is for, what problem it solves. No promotional phrasing.
- Features: the full list of everything the object can do (commands, tools, skill subcommands, agents, hooks, key settings, exported API). Each feature on one line. Group by categories. Write explanations in Russian.
- If there are more than 10 features, put the whole list into a collapsible callout `> [!abstract]-`. If 10 or fewer, show the list without collapsing.
- Include only what is confirmed by the source.

## Step 4. Deliver the result

**Only as a block, without separate files.** For each link, output one continuous code block that can be copied in full. A fence of four backticks (` ````markdown `) so that nested `code` and callouts do not break the block. Inside the block there are no breaks, explanations or Claude comments. Before the block you may write only the name of the link being processed, if there are several.

After the block (outside it) comes a brief summary in text: what was found, which fields are marked `not verified`, and what is needed for clarification (a link or a pasted README).

### Block template

````markdown
# [Name](repository or package link) - version - language - [Author](author profile link)

> [!note]- Metadata
> - **Type:** Obsidian plugin / skill / Claude Code plugin / MCP server / package
> - **Source:** link
> - **Version:** 1.4.2
> - **Author:** [Author](author profile link)
> - **License:** MIT
> - **Russian support:** yes / partial / no / not applicable
> - **Documentation translations:** ru, en
> - **Verified:** YYYY-MM-DD
> - **Tags:** #tag1 #tag2

> [!info] Description
> 3–5 sentences: what it is, who it is for, what problem it solves.

## Features

> [!abstract]- Full list of features (N)
>
> **Category 1**
> - `command`: one line describing what it does
> - Feature on one line
>
> **Category 2**
> - Feature on one line

## Languages and localization

- **Interface:** Russian (yes), English (yes), German (yes)
- **Documentation translations:** ru, en
````

Example heading: `# [Example Notes Sync](https://github.com/example/notes-sync) - 1.4.2 - ru - [example](https://github.com/example)`

If there are 10 or fewer features, the `> [!abstract]-` callout is replaced with regular lists under the `## Features` heading.

## Rules

- Separator in the heading: ` - ` (hyphen with spaces). Field order strictly as in the template. Version and author are duplicated in the heading and in the metadata.
- Version, author, license or language not found: write `not verified`. This is also acceptable in the heading (for example, `version not verified`).
- The file name when the user saves manually matches the plugin name. Each new output for the same link is generated anew with a fresh version and verification date.
- The object type is not limited: act by content, not by guessing.

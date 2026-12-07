---
name: link-description
description: Analyzes repositories, packages, plugins, skills, and documentation. Produces a structured project description, a complete list of verified features, metadata, and security audit results.
whenToUse: Use when the user provides a link to GitHub, GitLab, npm, PyPI, a package, plugin, skill, MCP server, or documentation and asks to describe, analyze, or prepare a complete overview of the project. Do not use when the user requests a different task involving the repository, such as fixing a bug.
disable-model-invocation: false
---

## Step 1. Collect information

Never invent information. All facts must come from sources.

1. Open the provided link (WebFetch). For GitHub, read the README and manifests through raw links and repository pages. For npm/PyPI, read the package page and follow its repository link.
2. Determine the project type from its contents: `SKILL.md`, `plugin.json`, `manifest.json`, `package.json`, `pyproject.toml`, MCP manifest, etc.
3. Read the README and manifest, then examine the repository structure: `skills/`, `commands/`, `agents/`, `tools/`, `hooks/`, `settings/`, `src/`, `locales/`, `i18n/`, `lang/`, and other discovered directories.
4. If the README and manifest are insufficient to verify the features, inspect the code: registered commands, tools, exported APIs, and settings.
5. Collect: name, version, license, author and a link to their profile (for example, github.com/author), and tags.
6. If a page cannot be opened, do not guess. Mark the field as `not verified`. In the final chat response, ask the user to provide another link or paste the README.

## Step 2. Identify languages

**User language support (`user_language_support`) is determined exclusively by the interface and localization files**: `locales/`, `i18n/`, `lang/`, localization files, and language fields in manifests.

- `yes`: the user's language locale exists and is complete.
- `partial`: the user's language locale exists but is incomplete.
- `no`: the project has an interface, but no locale for the user's language. List the available languages and explicitly indicate whether English is available.
- `not applicable`: the project has no interface (for example, a standalone skill or library).

**Header language: use one language, selected according to this priority: request language, English, other available languages.**

- If the project has an interface: use the interface language. If a locale for the request language exists, use its language code; otherwise, use `en` if available; otherwise, use the first available language.
- If the project has no interface: use the README/SKILL.md language according to the same priority: request language, then English, then other available languages.
- Include only one language in the header, not a list.

**Documentation translations** (`README.ru.md`, `docs/ru/`, etc.) must be listed separately in the metadata and do not affect `user_language_support`.

## Step 3. Write the description and feature list

- Description: 3–5 sentences focused exclusively on functionality: what the project is, who it is for, and what problem it solves. Avoid promotional language. Do not mention languages, localization, translations, or status and ownership labels ("community plugin for...", "unofficial product...", "fork", "not affiliated with the company", and similar statements).
- Features: provide a complete list of everything the project can do (commands, tools, skill subcommands, agents, hooks, key settings, exported APIs). Each feature must occupy one line. Group features by category. Write explanations in the user's language.
- If there are more than 10 features, place the entire list inside a separate collapsible `<details>` block titled "Complete feature list (N)". The block must be collapsed by default.
- If there are 10 or fewer features, display the list without collapsing it.
- Include only features confirmed by the sources.

## Step 4. Perform a security audit

Inspect the available repository contents for potentially malicious or dangerous behavior.

Check the following:

1. **Suspicious scripts:** execution of unknown files, hidden loaders, launching unrelated processes, modifying system files and settings, executing commands with elevated privileges.
2. **Network requests:** sending data to third-party servers, unknown external addresses, downloading and executing remote code, covert data transmission.
3. **Secret collection:** searching for, reading, or transmitting API keys, tokens, passwords, SSH keys, environment variables, and other confidential data.
4. **Obfuscation:** hiding logic through encoding, dynamic execution, code obfuscation, and other techniques that make analysis difficult.
5. **Dangerous commands:** deleting files, changing system parameters, disabling security protections, modifying access permissions, and executing potentially destructive operations.
6. **Dependencies and installers:** suspicious install scripts, unusual dependencies, additional downloads, and automatic code execution during installation.

### Security audit rules

- Analyze source code, scripts, configurations, manifests, installers, and other available components.
- Do not automatically classify ordinary network requests, configuration access, or token usage as malicious. Evaluate their purpose and context.
- Do not claim that the entire project is safe if only part of it has been inspected.
- When suspicious behavior is found, specify the exact file and code lines supporting the finding.
- Whenever possible, briefly explain why a particular fragment is suspicious.
- Distinguish confirmed dangerous actions from indicators that require further investigation.
- If a file is inaccessible, the code cannot be read, or part of the project has not been inspected, explicitly state this.
- Never claim that a project is safe if the audit is incomplete.

### Security audit statuses

Use one of the following three statuses:

- `no threats detected` — the inspected components contain no identified suspicious or dangerous behavior.
- `suspicious indicators found` — potentially concerning code has been identified, but malicious intent has not been confirmed.
- `dangerous actions detected` — specific actions have been found that pose a security threat or perform clearly dangerous operations.

If the audit is incomplete, additionally specify which components could not be inspected. Do not use this information as a substitute for the main status.

### Security audit output format

Display security audit results in a separate collapsible `<details>` block titled "Security audit". The block must be collapsed by default.

Inside the block:

- **Status:** one of the three defined statuses.
- **Suspicious scripts:** identified indicators or `none detected`.
- **Network requests:** identified indicators or `none detected`.
- **Secret collection:** identified indicators or `none detected`.
- **Obfuscation:** identified indicators or `none detected`.
- **Dangerous commands:** identified indicators or `none detected`.
- **Dependencies and installers:** audit results.
- **Uninspected components:** list of inaccessible or uninspected files and directories, or `none`.
- **Evidence:** file paths, line numbers, and brief descriptions of the relevant code.

If suspicious or dangerous actions are found, always provide evidence. Do not limit the result to a general assessment.

## Step 5. Verify analysis completeness

Before producing the result, perform a completeness check.

1. Inspect the repository structure and identify all directories containing project functionality.
2. Check the existence and contents of `commands/`, `agents/`, `tools/`, `hooks/`, `settings/`, `skills/`, `src/`, and other discovered functional directories.
3. Examine relevant manifests, configurations, command registration points, tools, APIs, and dependencies.
4. Ensure that all discovered commands, agents, tools, hooks, settings, and other functional components are included in the description.
5. Compare the README and declared capabilities with their actual implementation in the code.
6. Do not skip nested directories or additional components if they are related to the project's functionality.
7. If part of the structure or code is inaccessible, state this in the final response and in the security audit block if it affects audit completeness.

The completeness check is a mandatory internal step. Do not add a separate completeness report to the final project note.

## Step 6. Language and terminology

- Write the entire note in the language of the user's request.
- If the user explicitly specifies a language, use it regardless of the language of the request itself.
- Preserve command, flag, and API names unchanged when they are written in Russian or English. Format them as `code`.
- Translate command, flag, and API names written in Chinese into the language of the request.
- Translate Chinese README text, documentation, descriptions, and comments into the language of the request.
- Preserve project names, author names, commands, and other proper nouns in their original form unless they have an established translation.
- Avoid mixing languages in explanations and descriptions unless necessary.

## Step 7. Produce the result

**Output only as a code block, without separate files.** For each link, produce one continuous code block that can be copied in its entirety. Use four backticks for the outer fence (` ````markdown `) so that nested code blocks and HTML markup do not break the outer block. Do not include interruptions, explanations, or Claude comments inside the block. If multiple links are provided, you may write only the name of the item being processed before each block.

After the block, provide a brief summary in ordinary text: what was found, which fields are marked `not verified`, the security audit results, which components could not be inspected, and what is needed for further verification (another link or pasted README).

### Output template

````markdown
# [Name](repository or package link) - version - language - [Author](author profile link)

## Metadata

- **Type:** skill / plugin / MCP server / package / library / application / extension
- **Source:** link
- **Version:** 1.4.2
- **Author:** [Author](author profile link)
- **License:** MIT
- **User language support:** yes / partial / no / not applicable
- **Available interface languages:** ru, en
- **Documentation translations:** ru, en
- **Checked:** YYYY-MM-DD
- **Tags:** #tag1 #tag2

## Description

3–5 sentences describing the functionality: what it is, who it is for, and what problem it solves.

## Features

<details>
<summary>Complete feature list (N)</summary>

**Category 1**
- `command`: one-line explanation of what it does
- One-line feature description

**Category 2**
- One-line feature description

</details>

<details>
<summary>Security audit</summary>

- **Status:** no threats detected / suspicious indicators found / dangerous actions detected
- **Suspicious scripts:** ...
- **Network requests:** ...
- **Secret collection:** ...
- **Obfuscation:** ...
- **Dangerous commands:** ...
- **Dependencies and installers:** ...
- **Uninspected components:** ...
- **Evidence:**
  - `path/to/file:line`: description of the relevant code

</details>
````

Example header: `# [Example Project](https://github.com/example/project) - 1.4.2 - en - [example](https://github.com/example)`

## Rules

- Header separator: ` - ` (a hyphen surrounded by spaces). Field order must strictly follow the template. Version and author are repeated in both the header and metadata.
- If the version, author, license, or language cannot be found, write `not verified`. This is also acceptable in the header (for example, `version not verified`).
- Every new result for the same link must be generated again using the latest version and current verification date.
- Project type is unrestricted: determine it from the actual contents, not assumptions.
- Never present an incomplete analysis as complete.
- Never make security claims without inspecting the available source materials.
- Support all suspicious and dangerous behavior findings with specific evidence whenever available.

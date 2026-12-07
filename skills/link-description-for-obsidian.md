# link-description-for-obsidian

From a link to a repository or package, generates a ready-to-paste note for Obsidian: a brief description, a full list of features, and information about languages and translations.

## When to use

The user sends a link (GitHub, GitLab, npm, PyPI, plugin marketplace, documentation page) and asks to describe it. Trigger even without the words "Obsidian" or "note". Example queries: "give a brief description of ", "describe the plugin", "describe the skill", "what does this package do", "briefly on the link", "make a note about ", "break down the repository". Suitable for any objects: skills (SKILL.md), Claude Code plugins, Obsidian plugins, MCP servers, packages, extensions.

If there is a single link and the request is clearly about something else (for example, "fix a bug in this repository"), do not trigger the skill.

Multiple links are processed sequentially, each in its own block.

## Output language

Always Russian, unless the user specifies otherwise. Names of commands, flags, APIs, and original feature titles remain as in the source and are formatted as `code`.

## Step 1. Gather data

Do not invent anything. Facts are taken strictly from sources.

1. Open the provided link (WebFetch). For GitHub, read the README and manifests via raw links and repository pages. For npm/PyPI, read the package page and follow the repository link from there.
2. Determine the type from the contents: `SKILL.md`, `plugin.json`, Obsidian's `manifest.json`, `package.json`, `pyproject.toml`, MCP manifest, etc.
3. Read the README and manifest, then the repository structure: `skills/`, `commands/`, `agents/`, `hooks/`, `src/`, `locales/`, `i18n/`, `lang/`.
4. If the README and manifest are not enough to verify features, inspect the code: registered commands, tools, exported APIs, settings.
5. Collect: name, version, license, author and a link to their profile (for example, [github.com/author](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fauthor)), tags.
6. If the page fails to open, do not guess. Mark the field as `не проверено` (not verified), and at the end in the chat, ask for another link or a pasted README.

## Step 2. Determine languages

**Russian support (`ru_support`) is evaluated strictly by the interface and locales**: `locales/`, `i18n/`, `lang/`, `*.ru.json`, `ru.po`, language fields in the manifest.

* `да` (yes): Russian locale exists and is complete.
* `частично` (partially): Russian locale exists, but is incomplete.
* `нет` (no): an interface exists, no Russian locale. Specify which languages are available, and be sure to note whether English is present.
* `не применимо` (not applicable): the object has no interface (for example, a standard skill or library).

**Language in the title: a single one, chosen by priority: ru, en, others.**

* If an interface exists: take the interface language. If Russian is present, write `ru`; otherwise if English is present, `en`; otherwise the first of the available languages.
* If no interface exists: take the description language (README/SKILL.md) using the same priority: `ru`, then `en`, then others.
* Only one language goes into the title, not a list.

In the "Языки и локализация" (Languages and localization) section, list all found interface languages in order of priority, or if there is no interface, write "Интерфейса нет" (No interface).

**Documentation translations** (`README.ru.md`, `docs/ru/`, etc.) are listed as a separate reference line and do not affect `ru_support`.

## Step 3. Write the description and features

* Description: 3–5 sentences. What it is, who it is for, what problem it solves. No promotional phrasing.
* Features: a complete list of everything the object can do (commands, tools, skill subcommands, agents, hooks, key settings, exported APIs). Each feature on a single line. Group by category. Write explanations in Russian.
* If there are more than 10 features, place the entire list inside a collapsible callout `> [!abstract]-`. If 10 or fewer, show the list without collapsing.
* Include only what is confirmed by the source.

## Step 4. Output the result

**Only as a block, without separate files.** For each link, output a single continuous code block that can be copied as a whole. Use a four-backtick fence (`````markdown`) so that nested `code` and callouts do not break the block. Inside the block, there are no breaks, explanations, or comments from Claude. Before the block, you may only write the name of the link being processed if there are multiple links.

After the block (outside of it), provide a brief text summary: what was found, which fields were marked `не проверено` (not verified), and what is needed for clarification (a link or a pasted README).

### Block template

```markdown
# [Название](ссылка на репозиторий или пакет) - версия - язык - [Автор](ссылка на профиль автора)

> [!note]- Метаданные
> - **Тип:** плагин Obsidian / навык / плагин Claude Code / MCP-сервер / пакет
> - **Источник:** ссылка
> - **Версия:** 1.4.2
> - **Автор:** [Автор](ссылка на профиль автора)
> - **Лицензия:** MIT
> - **Поддержка русского:** да / частично / нет / не применимо
> - **Переводы документации:** ru, en
> - **Проверено:** ГГГГ-ММ-ДД
> - **Теги:** #тег1 #тег2

> [!info] Описание
> 3–5 предложений: что это, для кого, какую проблему решает.

## Функции

> [!abstract]- Полный список функций (N)
>
> **Категория 1**
> - `команда`: одной строкой, что делает
> - Функция одной строкой
>
> **Категория 2**
> - Функция одной строкой

## Языки и локализация

- **Интерфейс:** русский (да), английский (да), немецкий (да)
- **Переводы документации:** ru, en

```

Title example: `# [Example Notes Sync](https://github.com/example/notes-sync) - 1.4.2 - ru - [example](https://github.com/example)`

If there are 10 or fewer features, replace the `> [!abstract]-` callout with regular lists under the `## Функции` heading.

## Rules

* Title separator: `-` (hyphen with spaces). Field order strictly as in the template. Version and author are duplicated in both the title and metadata.
* If version, author, license, or language is not found: write `не проверено` (not verified). This is also acceptable in the title (for example, `версия не проверена`).
* When manually saved by the user, the filename matches the plugin name. Each new output for the same link is generated fresh with an updated version and verification date.
* The object type is not restricted: act based on the contents, not by guessing.

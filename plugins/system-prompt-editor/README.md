# System Prompt Editor (`@local/system-prompt-editor`)

English | [Русский](README_ru.md) | [中文](README_zh.md)

**Prompts page: view and edit user-defined system-prompt sections.**

Adds your own sections to the assembled system prompt. A **Prompts** entry appears in the navigation list right after **New chat** and opens a page where sections can be added, edited, reordered, disabled and removed. Saving applies changes at the next model step — no restart needed.

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh.md)

## Features

- **Custom sections** — add named sections (e.g. `project-rules`) with free text that joins the assembled system prompt.
- **Placement control** — each section picks a **Start**, **Middle** or **End** position (Head / Middle / Tail); **↑ ↓** arrows set the order inside that position.
- **Enable/disable without losing content** — an empty text or a cleared **Enabled** box withdraws the section from the prompt while keeping the entry.
- **Live snapshot** — a read-only **System prompt** panel shows the last assembly: section names, orders and sizes (with a per-script token estimate).
- **Validation** — section names must be unique; every section needs a name.
- **Persistent storage** — sections are stored in `system-prompt-sections.json` in the Harness home directory.
- Built-in sections cannot be listed or changed here: the prompt registry exposes registration but no enumeration.

## Installation

This is a bundle plugin (host + web client), installed into a DSH profile. For a local checkout, install by path:

```bash
dsh plugin --profile web add /path/to/system-prompt-editor
```

Restart DSH Web and hard-refresh the browser afterwards.

## Usage

Open **Prompts** in the navigation list (right after **New chat**):

| Action | How |
| --- | --- |
| Add a section | **Add section**, then fill in **Section name** and **Text** |
| Reorder | **Move up** / **Move down** arrows inside the chosen position |
| Reposition | Set **Position**: **Start** / **Middle** / **End** |
| Disable | Clear the **Enabled** checkbox (the entry stays) |
| Remove | **Remove** |
| Apply | **Save** — enabled sections join the prompt at the next model step, no restart |
| Inspect the prompt | **System prompt** panel (read-only snapshot); press **Refresh** after exchanging messages |

## Requirements

- DeepSeek Harness `^0.2.3-alpha.4`
- Web platform
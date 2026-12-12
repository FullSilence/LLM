<a id="readme-top"></a>

<div align="center">

  <img src="icon.svg" alt="System Prompt Editor" width="80" height="80">

  <h3>System Prompt Editor</h3>

  <p>
    Prompts page for DeepSeek Harness: view and edit user-defined system-prompt sections.
  </p>

  English | <a href="README_ru.md">Русский</a> | <a href="README_zh.md">中文</a>

  [![Contributors][contributors-shield]][contributors-url]
  [![Forks][forks-shield]][forks-url]
  [![Stargazers][stars-shield]][stars-url]
  [![Issues][issues-shield]][issues-url]

</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ABOUT THE PROJECT -->
## About The Project

Adds your own sections to the assembled system prompt. A **Prompts** entry appears in the navigation list right after **New chat** and opens a page where sections can be added, edited, reordered, disabled and removed. Saving applies changes at the next model step — no restart needed.

- **Custom sections** — add named sections (e.g. `project-rules`) with free text that joins the assembled system prompt.
- **Placement control** — each section picks a **Start**, **Middle** or **End** position (Head / Middle / Tail); the **↑ ↓** arrows set the order inside that position.
- **Enable/disable without losing content** — an empty text or a cleared **Enabled** box withdraws the section from the prompt while keeping the entry.
- **Live snapshot** — a read-only **System prompt** panel shows the last assembly: section names, orders and sizes (with a per-script token estimate).
- **Validation** — section names must be unique; every section needs a name.
- **Persistent storage** — sections are stored in `system-prompt-sections.json` in the Harness home directory.
- Built-in sections cannot be listed or changed here: the prompt registry exposes registration but no enumeration.

### Built With

This plugin is built for and works with:

[![Node.js][nodejs-shield]][nodejs-url]
[![DeepSeek Harness][dsh-shield]][dsh-url]
[![Cordis][cordis-shield]][cordis-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## Getting Started

This is a bundle plugin (host + web client), installed into a DSH profile.

### Prerequisites

- Node.js 24.22.3+ or 26.13.1+ (the Node versions declared by the DeepSeek Harness ecosystem)
- DeepSeek Harness >=0.3.0-rc.1 (web platform)
- git — for cloning the repository

### Installation

1. Clone the repository:
   ```sh
   git clone https://github.com/FullSilence/LLM.git
   ```
2. Install the plugin into your DSH profile (replace `/path/to/LLM` with where you cloned the repository, and `web` with your profile name if it differs):
   ```sh
   dsh plugin --profile web add /path/to/LLM/plugins/system-prompt-editor
   ```
3. Restart DSH Web, check on the **Plugins** page that `system-prompt-editor` is listed and enabled, then hard-refresh the browser.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE EXAMPLES -->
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

Sections persist in `system-prompt-sections.json` in the Harness home directory. The snapshot panel estimates tokens per script (CJK ≈ 1 char per token, Cyrillic ≈ 2.5, Latin ≈ 4).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->
## Roadmap

- [ ] Import/export sections as JSON files
- [ ] Multiple section sets with quick switching
- [ ] Preview of the assembled prompt right in the editor

See the [open issues][issues-url] for a full list of proposed features (and known issues).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the [project][repo-url]
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
## License

Distributed under All rights reserved. See `package.json` for details (no license field is declared).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
## Contact

Valentin — [@FullSilence](https://github.com/FullSilence)

Project Link: [https://github.com/FullSilence/LLM][repo-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->
## Acknowledgments

- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) — the agent harness this plugin extends
- [Cordis](https://cordis.dev/) — the plugin framework underneath DSH
- [shields.io](https://shields.io/) — badges
- [othneildrew/Best-README-Template](https://github.com/othneildrew/Best-README-Template) — README structure inspiration

<!-- Reference links -->
[repo-url]: https://github.com/FullSilence/LLM
[contributors-shield]: https://img.shields.io/github/contributors/FullSilence/LLM
[contributors-url]: https://github.com/FullSilence/LLM/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/FullSilence/LLM
[forks-url]: https://github.com/FullSilence/LLM/network/members
[stars-shield]: https://img.shields.io/github/stars/FullSilence/LLM
[stars-url]: https://github.com/FullSilence/LLM/stargazers
[issues-shield]: https://img.shields.io/github/issues/FullSilence/LLM
[issues-url]: https://github.com/FullSilence/LLM/issues
[nodejs-shield]: https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white
[nodejs-url]: https://nodejs.org/
[dsh-shield]: https://img.shields.io/badge/DeepSeek_Harness-%3E%3D0.3.0-rc.1-1677B2?style=for-the-badge
[dsh-url]: https://github.com/deepseek-ai/deepseek-harness
[cordis-shield]: https://img.shields.io/badge/Cordis-EC6B23?style=for-the-badge
[cordis-url]: https://cordis.dev/

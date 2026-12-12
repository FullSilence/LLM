<a id="readme-top"></a>

<div align="center">

  <img src="icon.svg" alt="Logo" width="80" height="80">

  <h3 align="center">DSH Version Updater</h3>

  <p align="center">
    A DeepSeek Harness plugin that adds a self-update button to
    <strong>Settings → General → Version and updates</strong>: it checks the
    GitHub releases of <code>deepseek-ai/deepseek-harness</code> and updates
    the running host in one click.
    <br />
    <br />
    English | <a href="README_ru.md">Русский</a> | <a href="README_zh.md">中文</a>
  </p>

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

The built-in **Settings → General → Version and updates** page only shows the
current version. This plugin adds a self-update button right of that row:

- The built-in `current-version` row is shadowed (slot
  `settings.general.group.updates.item`, id `current-version`, priority −1):
  the version text stays on the left, a **Check** button appears on the right.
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

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

[![Node.js][nodejs-shield]][nodejs-url]
[![DeepSeek Harness][dsh-shield]][dsh-url]
[![Cordis][cordis-shield]][cordis-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## Getting Started

### Prerequisites

- Node.js 24.22.3+ or 26.13.1+ — the runtimes required by DeepSeek Harness
  itself (see its `engines.node`), installed through [nvm](https://github.com/nvm-sh/nvm)
  or your package manager of choice.
- DeepSeek Harness >=0.3.0-rc.1 (`engines.dsh`) running under a `dsh.service`
  systemd unit, installed globally via npm under the same Node prefix — the
  update path (`npm install -g` + `systemctl restart dsh.service`) relies on
  both:

  ```sh
  npm install -g @deepseek-ai/dsh
  ```

- Git, to fetch this repository.

### Installation

1. Clone the repository:

   ```sh
   git clone https://github.com/FullSilence/LLM.git
   ```

2. Install the plugin from its folder in the repo (or add it through the
   Plugin Manager UI, which is preferred):

   ```sh
   dsh plugin --profile web add /path/to/LLM/plugins/dsh-version-updater
   ```

3. Enable the plugin for your profile. The bundle inserts one loader row,
   `dsh-version-updater`, and contributes its web client half to the settings
   page — no further configuration is needed.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE EXAMPLES -->
## Usage

Open **Settings → General → «Version and updates»** in the DSH web UI:

1. The current-version row now has a **Check** button on the right.
2. Click **Check** — the status next to it reports whether you are up to date
   or a newer release is available.
3. If a newer version exists, the button turns into **Update**. Confirm
   inline; the host installs the new version and restarts `dsh.service`.
4. The browser connection drops during the restart — reload the page a few
   seconds later to run the new version.

The update is safe to abort: the npm install runs first, and the service is
restarted only after it succeeds.

### Files

| Path | Role |
|---|---|
| `index.js` | Host half: API route, GitHub check, npm install, restart |
| `client.js` | Web client: shadowed version row with the button |
| `cordis.patch.yml` | Loader row insertion |
| `locale/{en,ru,zh}.json` | Plugin Manager metadata (`meta.title`, `meta.description`) |
| `docs/DETAIL.md` | Detail document for the Plugin Manager page |
| `icon.svg` | Row icon |

Known limitation: npm's default-deny of install scripts (node-pty, koffi,
protobufjs) is tolerated here because their prebuilt binaries load on x64
Linux; a release that requires building from source would need
`--allow-scripts=…`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->
## Roadmap

- [ ] Changelog preview: show what is new in the target release before
      updating
- [ ] Scheduled background check with a status hint on the settings row
- [ ] Release channel selection (stable / pre-release)

See the [open issues][issues-url] for a full list of proposed features (and
known issues).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Contributing

Contributions are what make the open source community such an amazing place to
learn, inspire, create, and discover. Any contributions you make are
**greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
## License

Distributed under no open-source license. **All rights reserved** — see the
repository owner for usage terms.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
## Contact

Valentin — [@FullSilence](https://github.com/FullSilence)

Project Link: [https://github.com/FullSilence/LLM](https://github.com/FullSilence/LLM)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->
## Acknowledgments

- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) — the
  agent harness this plugin updates
- [Cordis](https://github.com/cordiverse/cordis) — the plugin framework
  underneath DSH
- [shields.io](https://shields.io) — badges used in this README
- [othneildrew/Best-README-Template](https://github.com/othneildrew/Best-README-Template)
  — README structure inspiration

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- Reference links -->
[contributors-shield]: https://img.shields.io/github/contributors/FullSilence/LLM?style=for-the-badge
[contributors-url]: https://github.com/FullSilence/LLM/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/FullSilence/LLM?style=for-the-badge
[forks-url]: https://github.com/FullSilence/LLM/forks
[stars-shield]: https://img.shields.io/github/stars/FullSilence/LLM?style=for-the-badge
[stars-url]: https://github.com/FullSilence/LLM/stargazers
[issues-shield]: https://img.shields.io/github/issues/FullSilence/LLM?style=for-the-badge
[issues-url]: https://github.com/FullSilence/LLM/issues
[nodejs-shield]: https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white
[nodejs-url]: https://nodejs.org/
[dsh-shield]: https://img.shields.io/badge/DeepSeek%20Harness-4B8BBE?style=for-the-badge&logo=deepseek&logoColor=white
[dsh-url]: https://github.com/deepseek-ai/deepseek-harness
[cordis-shield]: https://img.shields.io/badge/Cordis-plugin%20framework-F5A623?style=for-the-badge
[cordis-url]: https://github.com/cordiverse/cordis

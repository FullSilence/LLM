<a id="readme-top"></a>

<div align="center">

  <img src="icon.svg" alt="Logo" width="80" height="80">

  <h3 align="center">DSH 版本更新</h3>

  <p align="center">
    DeepSeek Harness 插件：在<strong>设置 → 常规 → 版本与更新</strong>中添加
    自助更新按钮：检查 <code>deepseek-ai/deepseek-harness</code> 的 GitHub
    发行版，一键更新正在运行的主机。
    <br />
    <br />
    <a href="README.md">English</a> | <a href="README_ru.md">Русский</a> | 中文
  </p>

  [![Contributors][contributors-shield]][contributors-url]
  [![Forks][forks-shield]][forks-url]
  [![Stargazers][stars-shield]][stars-url]
  [![Issues][issues-shield]][issues-url]

</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>目录</summary>
  <ol>
    <li>
      <a href="#关于项目">关于项目</a>
      <ul>
        <li><a href="#构建所用技术">构建所用技术</a></li>
      </ul>
    </li>
    <li>
      <a href="#快速开始">快速开始</a>
      <ul>
        <li><a href="#先决条件">先决条件</a></li>
        <li><a href="#安装">安装</a></li>
      </ul>
    </li>
    <li><a href="#使用">使用</a></li>
    <li><a href="#路线图">路线图</a></li>
    <li><a href="#贡献">贡献</a></li>
    <li><a href="#许可证">许可证</a></li>
    <li><a href="#联系">联系</a></li>
    <li><a href="#致谢">致谢</a></li>
  </ol>
</details>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ABOUT THE PROJECT -->
## 关于项目

内建的**设置 → 常规 → 版本与更新**页面只显示当前版本。此插件在该行右侧添加
自助更新按钮：

- 内建的 `current-version` 行被替换（插槽 `settings.general.group.updates.item`，
  id `current-version`，priority −1）：版本文字保持在左侧，右侧出现
  **「检查」**按钮。停用插件后内建行会自动恢复。
- **「检查」**请求主机，主机查询 `deepseek-ai/deepseek-harness` 的 GitHub
  发行版（跳过 draft；在 `dsh-v*` 标签中按 semver 取最高者，包含预发布版），
  并与运行中的版本比较。结果显示为按钮旁的状态文字。
- 存在更新的版本时，按钮变为**「更新」**。内联确认后，主机执行
  `npm install -g @deepseek-ai/dsh@<版本>`，然后重启 `dsh.service` systemd
  单元（备用方式：向主机进程发送 SIGTERM，由 `Restart=always` 兜底）。
  浏览器连接会断开；几秒后刷新页面即可运行新版本。

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### 构建所用技术

[![Node.js][nodejs-shield]][nodejs-url]
[![DeepSeek Harness][dsh-shield]][dsh-url]
[![Cordis][cordis-shield]][cordis-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## 快速开始

### 先决条件

- Node.js 24.22.3+ 或 26.13.1+ —— DeepSeek Harness 本身要求的运行时
  （见其 `engines.node`），通过 [nvm](https://github.com/nvm-sh/nvm)
  或你习惯的包管理器安装。
- 在 `dsh.service` 单元下运行的 DeepSeek Harness >=0.3.0-rc.1（`engines.dsh`），
  且通过 npm 全局安装在同一 Node 前缀下 —— 更新路径（`npm install -g` +
  `systemctl restart dsh.service`）依赖这两个条件：

  ```sh
  npm install -g @deepseek-ai/dsh
  ```

- Git，用于获取本仓库。

### 安装

1. 克隆仓库：

   ```sh
   git clone https://github.com/FullSilence/LLM.git
   ```

2. 从仓库中的插件目录安装（或通过 Plugin Manager 界面添加 —— 这是推荐方式）：

   ```sh
   dsh plugin --profile web add /path/to/LLM/plugins/dsh-version-updater
   ```

3. 为你的配置文件启用该插件。捆绑包会插入一行 Loader `dsh-version-updater`，
   并将其 web 客户端部分接入设置页 —— 无需其他配置。

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE EXAMPLES -->
## 使用

在 DSH Web 界面中打开**设置 → 常规 → 「版本与更新」**：

1. 当前版本行右侧出现**「检查」**按钮。
2. 点击**「检查」**—— 旁边的状态会告知版本是否为最新，或有更新的发行版。
3. 如果有更新的版本，按钮变为**「更新」**。内联确认：主机安装新版本并重启
   `dsh.service`。
4. 重启期间浏览器连接会断开 —— 几秒后刷新页面即可运行新版本。

更新可以安全中止：先执行 npm 安装，仅在安装成功后才重启服务。

### 文件

| 路径 | 作用 |
|---|---|
| `index.js` | 主机部分：API 路由、GitHub 检查、npm 安装、重启 |
| `client.js` | Web 客户端：带按钮的被替换版本行 |
| `cordis.patch.yml` | Loader 行插入 |
| `locale/{en,ru,zh}.json` | Plugin Manager 元数据（`meta.title`、`meta.description`） |
| `docs/DETAIL.md` | Plugin Manager 页面的详情文档 |
| `icon.svg` | 行图标 |

已知限制：npm 默认拒绝 install 脚本（node-pty、koffi、protobufjs）；此处可以
接受，因为它们的预构建二进制在 x64 Linux 上可加载。需要从源码构建的版本将
需要 `--allow-scripts=…`。

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->
## 路线图

- [ ] 更新日志预览：更新前显示目标发行版的新内容
- [ ] 计划性后台检查，并在设置行显示状态提示
- [ ] 发行渠道选择（稳定版 / 预发布版）

完整的功能建议（及已知问题）列表见[开放 issues][issues-url]。

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## 贡献

贡献让开源社区成为如此了不起的学习、启发、创造和发现之地。你的任何贡献都
**非常感谢**。

1. Fork 本项目
2. 创建功能分支（`git checkout -b feature/AmazingFeature`）
3. 提交更改（`git commit -m 'Add some AmazingFeature'`）
4. 推送分支（`git push origin feature/AmazingFeature`）
5. 打开 Pull Request

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
## 许可证

未采用开源许可证分发。**All rights reserved** —— 使用条款请联系仓库所有者。

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
## 联系

Valentin — [@FullSilence](https://github.com/FullSilence)

项目链接：[https://github.com/FullSilence/LLM](https://github.com/FullSilence/LLM)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->
## 致谢

- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) —— 本
  插件所更新的智能体运行时
- [Cordis](https://github.com/cordiverse/cordis) —— DSH 底层的插件框架
- [shields.io](https://shields.io) —— 本 README 使用的徽章
- [othneildrew/Best-README-Template](https://github.com/othneildrew/Best-README-Template)
  —— README 结构的灵感来源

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

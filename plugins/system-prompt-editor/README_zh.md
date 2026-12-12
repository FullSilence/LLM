<a id="readme-top"></a>

<div align="center">

  <img src="icon.svg" alt="System Prompt Editor" width="80" height="80">

  <h3>System Prompt Editor</h3>

  <p>
    DeepSeek Harness 的提示词页面：查看与编辑用户自定义的系统提示词分节。
  </p>

  <a href="README.md">English</a> | <a href="README_ru.md">Русский</a> | 中文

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
      <a href="#关于本项目">关于本项目</a>
      <ul>
        <li><a href="#构建技术">构建技术</a></li>
      </ul>
    </li>
    <li>
      <a href="#快速开始">快速开始</a>
      <ul>
        <li><a href="#前提条件">前提条件</a></li>
        <li><a href="#安装">安装</a></li>
      </ul>
    </li>
    <li><a href="#使用方法">使用方法</a></li>
    <li><a href="#路线图">路线图</a></li>
    <li><a href="#贡献指南">贡献指南</a></li>
    <li><a href="#许可证">许可证</a></li>
    <li><a href="#联系方式">联系方式</a></li>
    <li><a href="#致谢">致谢</a></li>
  </ol>
</details>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ABOUT THE PROJECT -->
## 关于本项目

向组装的系统提示词添加您自己的分节。导航列表中会在**「新建聊天」**之后出现**「提示词」**条目，打开的页面可添加、编辑、重新排序、停用和删除分节。**「保存」**会在模型下一步应用更改——无需重启。

- **自定义分节** — 添加命名的分节（例如 `project-rules`），其自由文本会加入组装好的系统提示词。
- **位置控制** — 每个分节可选择**开头**、**中部**或**末尾**位置（Head / Middle / Tail）；**↑ ↓** 箭头决定它在该位置内的顺序。
- **停用而不丢失内容** — 文本为空或取消勾选**「启用」**会将分节从提示词中移除，但保留记录。
- **实时快照** — 只读的**「系统提示词」**面板显示最近一次组装：分节名称、顺序与体量（含按文字系统的令牌估算）。
- **校验** — 分节名称必须唯一；每个分节都需要名称。
- **持久存储** — 分节存储在 Harness 主目录的 `system-prompt-sections.json` 文件中。
- 内置分节在此不可见也不可修改：提示词注册表只允许注册分节，不允许枚举。

### 构建技术

本插件基于以下技术构建并协同工作：

[![Node.js][nodejs-shield]][nodejs-url]
[![DeepSeek Harness][dsh-shield]][dsh-url]
[![Cordis][cordis-shield]][cordis-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## 快速开始

这是一个 bundle 插件（host + web 客户端），安装到 DSH 配置档。

### 前提条件

- Node.js 24.22.3+ 或 26.13.1+（DeepSeek Harness 生态声明的 Node 版本）
- DeepSeek Harness >=0.3.0-rc.1（web 平台）
- git — 用于克隆仓库

### 安装

1. 克隆仓库：
   ```sh
   git clone https://github.com/FullSilence/LLM.git
   ```
2. 将插件安装到您的 DSH 配置档（将 `/path/to/LLM` 替换为您克隆仓库的路径，将 `web` 替换为您的配置档名称（如果不同））：
   ```sh
   dsh plugin --profile web add /path/to/LLM/plugins/system-prompt-editor
   ```
3. 重启 DSH Web，在 **Plugins** 页面确认 `system-prompt-editor` 已列出且已启用，然后硬刷新浏览器。

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE EXAMPLES -->
## 使用方法

在导航列表中打开**「提示词」**（在**「新建聊天」**之后）：

| 操作 | 方法 |
| --- | --- |
| 添加分节 | **「添加分节」**，然后填写**「分节名称」**和**「文本」** |
| 调整顺序 | 在所选位置内使用**「上移」**/**「下移」**箭头 |
| 更换位置 | **「位置」**：**开头** / **中部** / **末尾** |
| 停用 | 取消勾选**「启用」**（记录保留） |
| 删除 | **「删除」** |
| 应用 | **「保存」** — 启用的分节在模型下一步加入提示词，无需重启 |
| 查看提示词 | **「系统提示词」**面板（只读快照）；交换消息后按**「刷新」** |

分节持久保存在 Harness 主目录的 `system-prompt-sections.json` 文件中。快照面板按文字系统估算令牌数（CJK ≈ 每字符 1 令牌，西里尔文 ≈ 2.5，拉丁文 ≈ 4）。

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->
## 路线图

- [ ] 以 JSON 文件导入/导出分节
- [ ] 多套分节方案与快速切换
- [ ] 在编辑器中直接预览组装后的提示词

完整的功能建议（及已知问题）列表请查看 [open issues][issues-url]。

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## 贡献指南

贡献使开源社区成为一个令人惊叹的学习、启发和创造之地。您的任何贡献都将**获得极大的赞赏**。

1. 复刻（Fork）[本项目][repo-url]
2. 创建您的功能分支（`git checkout -b feature/AmazingFeature`）
3. 提交您的更改（`git commit -m 'Add some AmazingFeature'`）
4. 推送分支到服务器（`git push origin feature/AmazingFeature`）
5. 打开一个 Pull Request

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
## 许可证

在「保留所有权利」条件下分发。详见 `package.json`（未声明 license 字段）。

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
## 联系方式

Valentin — [@FullSilence](https://github.com/FullSilence)

项目链接：[https://github.com/FullSilence/LLM][repo-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->
## 致谢

- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) — 本插件所扩展的智能体运行环境
- [Cordis](https://cordis.dev/) — DSH 底层的插件框架
- [shields.io](https://shields.io/) — 徽章
- [othneildrew/Best-README-Template](https://github.com/othneildrew/Best-README-Template) — README 结构灵感来源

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

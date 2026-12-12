# DSH 版本更新

[English](README.md) | [Русский](README_ru.md) | 中文

DSH 插件：在**设置 → 常规 → 版本与更新**中、当前版本行右侧添加更新检查按钮。

## 功能

- 内建的 `current-version` 行被替换（插槽 `settings.general.group.updates.item`，
  id `current-version`，priority −1）：版本文字保持在左侧，右侧出现按钮。
  停用插件后内建行会自动恢复。
- **「检查」**请求主机，主机查询 `deepseek-ai/deepseek-harness` 的 GitHub 发行版
  （跳过 draft；在 `dsh-v*` 标签中按 semver 取最高者，包含预发布版），并与运行
  中的版本比较。结果显示为按钮旁的状态文字。
- 存在更新的版本时，按钮变为 **「更新」**。内联确认后，主机执行
  `npm install -g @deepseek-ai/dsh@<版本>`，然后重启 `dsh.service` systemd 单元
  （备用方式：向主机进程发送 SIGTERM，由 `Restart=always` 兜底）。浏览器连接会
  断开；几秒后刷新页面即可运行新版本。

## 要求

- DSH `>=0.3.0-rc.1`（`engines.dsh`）：当前版本及以上，不设上限。
- 由 `dsh.service` systemd 单元管理的 Linux 主机，且 DSH 通过 npm 全局安装在
  同一 Node 前缀下（更新路径依赖这两点）。

## 安装

在本地检出的根目录：

```sh
# 通过 Plugin Manager（推荐），或：
dsh plugin install /path/to/dsh-version-updater
```

该捆绑包插入一行 `dsh-version-updater`，并将其 web 客户端部分接入设置页。

## 文件

| 路径 | 作用 |
|---|---|
| `index.js` | 主机部分：API 路由、GitHub 检查、npm 安装、重启 |
| `client.js` | Web 客户端：带按钮的被替换版本行 |
| `cordis.patch.yml` | Loader 行插入 |
| `locale/{en,ru,zh}.json` | Plugin Manager 元数据（`meta.title`、`meta.description`） |
| `docs/DETAIL.md` | Plugin Manager 页面的详情文档 |
| `icon.svg` | 行图标 |

## 限制

- 完整更新周期（安装 + 重启）未在真实环境运行：交付时 GitHub 上没有更新的版本。
- npm 默认拒绝 install 脚本（node-pty、koffi、protobufjs）；此处可以接受，因为
  它们的预构建二进制在 x64 Linux 上可加载。需要从源码构建的版本将需要
  `--allow-scripts=…`。

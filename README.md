<p align="center">
  <img src="assets/readme-banner.svg" alt="未济 · 想法不该死在笔记里" width="100%">
</p>

<p align="center">
  <strong><a href="https://zj929-max.github.io/weiji/">→ 在线浏览：未济 · 想法不该死在笔记里</a></strong>
</p>

# 未济 · WEIJI

> **English:** WEIJI — a public archive of unfinished ideas: timestamped, citable, claimable.

> 一个未完成想法的开源档案。  
> 想法不该死在笔记里。

**未济**把还没做完的想法公开写下来。它不是产品，不是创业项目，也不承诺任何东西会被做完。它只做一件事：让想法在被实现之前，先被看见、被引用、被认领。

- **在线浏览：[zj929-max.github.io/weiji](https://zj929-max.github.io/weiji/)**
- 仓库：[github.com/ZJ929-max/weiji](https://github.com/ZJ929-max/weiji)
- 许可：文字 [CC BY-SA 4.0 + No-Claude 附加条款](LICENSE-CONTENT)，代码 [MITNC-1.0](LICENSE)

## 为什么

大多数想法不是被偷走的，是被放坏的。

藏着不会让它更安全，只会让它更晚被看见。公开之后，它才会有一个时间戳、一个能被搜到的入口，以及一个愿意把它做完的人。

完整的话在 [MANIFESTO.md](MANIFESTO.md)，排版版在 [manifesto.html](manifesto.html)。

## 第一批想法（2026-12-07）

| # | 想法 | 状态 | 一句话 |
|---|---|---|---|
| 001 | [想法公地](ideas/001-open-idea-protocol.md) | 生长中 | 把想法放进一个带时间戳、可引用、可认领的公共档案。 |
| 002 | [蓝图优先](ideas/002-blueprint-first.md) | 火种 | 做不完时，先把完整蓝图公开，别让四不像占住名字。 |
| 003 | [伴星](ideas/003-starpivot-companion.md) | 生长中 | 在鸿蒙与 Android 自动化之间搭一座只做翻译的桥。 |
| 004 | [星象下的众生](ideas/004-alpha-9-worldline.md) | 生长中 | 把一条架空世界线当作公共写作空间。 |
| 005 | [刻言吧](ideas/005-ke-yan-slow-forum.md) | 火种 | 一个不按热度排序、只按时间生长的慢论坛。 |
| 006 | [第二意见](ideas/006-uncontaminated-second-opinion.md) | 火种 | 向没有你上下文的外部智能要反例，而不是要答案。 |

## 第二批想法（2026-12-07 想法访谈）

| # | 想法 | 状态 | 一句话 |
|---|---|---|---|
| 007 | [创意旱涝](ideas/007-idea-drought-flood.md) | 火种 | 把全球的想法集中起来，免费交给愿意完成它的人，解决有想法的人做不完、能做事的人没方向的错配。 |
| 008 | [同频](ideas/008-continuum.md) | 火种 | 不是把手机投到屏幕，而是让同一件事在手机、平板、电脑、车机之间连续地做完。 |
| 009 | [像人一样](ideas/009-ai-for-humans.md) | 火种 | 不是更会聊天的助手，而是一个能像人一样交流、记得你、也敢不同意你的 AI。 |
| 010 | [着迷](ideas/010-the-game.md) | 火种 | 一款让人着迷的游戏，先不预设类型，只确定“着迷”来自哪里。 |
| 011 | [开源电脑](ideas/011-open-computer.md) | 火种 | 从固件、系统到硬件设计都开放，能修、能升级、能真正属于你的个人电脑。 |
| 012 | [UEFI 救援](ideas/012-uefi-rescue.md) | 火种 | 把最小救援系统放进 UEFI 本身，硬盘坏了、系统起不来，开机仍然有一个能备份、联网、修复的环境。 |
| 013 | [风口散热](ideas/013-vent-cooled.md) | 火种 | 把车机或计算单元放进空调风道，用整车热管理替代独立风扇。 |
| 014 | [血脑屏障](ideas/014-blood-brain-barrier.md) | 火种 | 把“长痛不如短痛”变成一个可公开讨论的递送与伦理问题，而不是一份操作方案。 |
| 015 | [Windows 权限](ideas/015-windows-permissions.md) | 火种 | 给 Windows 一个 Android 式的权限面板，按能力授权，而不是装了就全给。 |
| 016 | [插件权限](ideas/016-plugin-permissions.md) | 火种 | 在 DSH 里，插件不是装了就拥有全部权限；每个插件声明能力，宿主按需授予，用户可见可撤销。 |
| 017 | [个人微服务器](ideas/017-personal-microserver.md) | 火种 | 一台放在家里的小机器，托管你的文件、照片、模型和自动化，默认只对你可见，能离线，能迁移。 |

> 008 / 009 / 010 目前还是方向，正文里写了“还没想清楚”。等你补上第一个具体场景，再把它们从火种升级成可执行的蓝图。

状态与列表由 `ideas/*.md` 自动生成；每条想法的正文直接读取原文件，不经过数据库。

## 原文件、版本与索引

`ideas/*.md` 是唯一的内容源。网页正文在打开时直接 `fetch` 这个文件，不走数据库，也不经过后台。

每条想法正文可以用一行分隔：

```markdown
<!-- ai-version -->
```

- 上面的部分（作者原话 / 作者版）默认展开；
- 下面的部分（AI 逻辑优化版）默认折叠在页面底部。

`data/ideas.json` 只是从 frontmatter 生成的**索引缓存**，不是内容源，也不用手改。本地 `node serve.mjs` 会在每次请求时重新生成它；GitHub Actions 会在部署前重新生成它。你只需要改 `ideas/*.md`。

## 本地预览

需要 Node.js 18+。没有 npm 依赖，没有构建步骤。

```bash
node serve.mjs
# 打开 http://127.0.0.1:4173/
```

> 直接双击 `index.html` 能看到样式，但想法列表是通过 `fetch` 读取 Markdown 的，浏览器会拦住 `file://` 请求。请用上面的本地服务器，或访问 GitHub Pages。

## 发布到 GitHub Pages

1. 在 GitHub 新建一个 public 仓库，名字建议 `weiji`。
2. 确认 [`assets/config.js`](assets/config.js) 里的 `repo` 是 `你的用户名/weiji`。
3. 推送：

```bash
git init
git add .
git commit -m "未济 v0.2：把第二批想法也交出去"
git branch -M main
git remote add origin https://github.com/ZJ929-max/weiji.git
git push -u origin main
```

4. 打开仓库 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
5. 之后每次推送到 `main`，[`.github/workflows/pages.yml`](.github/workflows/pages.yml) 会自动校验并发布。

> 如果第一次 workflow 在 `configure-pages` 步骤失败，通常是因为 Pages 还没启用：按第 4 步设置好后，在 Actions 里点一次 **Re-run all jobs**。

> **如果 `git init` 报 `Permission denied`**：工作区在 OneDrive 的受控文件夹里，沙箱内的 git 可能写不了 `.git`。用仓库里的 [`scripts/publish.ps1`](scripts/publish.ps1) 把项目复制到 OneDrive 之外再提交：
>
> ```powershell
> pwsh -File scripts/publish.ps1 -RepoUrl https://github.com/ZJ929-max/weiji.git
> cd C:\dev\weiji
> git push -u origin main
> ```
>
> 脚本只复制文件、初始化仓库和提交，不会自动创建 GitHub 仓库，也不会保存任何 token。

## 添加一条想法

1. 复制 [`ideas/_template.md`](ideas/_template.md) 为 `ideas/007-your-idea-slug.md`。
2. 填好 frontmatter 和正文；编号连续，slug 用英文小写连字符。
3. 本地预览：`node serve.mjs` 会从 Markdown 动态生成索引，不需要手改 `data/ideas.json`。想跑校验时，先生成派生索引，再检查：

```bash
node scripts/sync-ideas.mjs
node scripts/check-ideas.mjs
```

4. 开一个 PR。一次只加一条；先读 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 目录

```text
.
├── index.html              首页：宣言摘要、想法索引、认领说明
├── idea.html               单条想法（读取 ?slug=）
├── manifesto.html          宣言（排版版）
├── about.html              关于、许可、引用、贡献
├── 404.html
├── ideas/                  每条想法一个 Markdown 文件（内容源）
├── data/ideas.json         自动生成的索引缓存（不是内容源，不用手改）
├── assets/                 样式、渲染器、交互、图标
├── scripts/                校验、同步索引、本地服务器
├── .github/                Pages 工作流、issue/PR 模板
├── MANIFESTO.md            宣言（文本版）
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── LICENSE                 MITNC-1.0（代码）
└── LICENSE-CONTENT         CC BY-SA 4.0 + No-Claude 附加条款（文字）
```

## 元数据字段

每条想法的 frontmatter：

| 字段 | 必填 | 说明 |
|---|---|---|
| `number` | 是 | 1–999 的整数，和文件名前三位一致 |
| `slug` | 是 | 英文小写连字符，和文件名去掉编号后一致 |
| `title` | 是 | 中文标题 |
| `en` | 是 | 英文标题或副标题 |
| `summary` | 是 | 8–100 字，一句话说清它是什么 |
| `status` | 是 | `seed` / `growing` / `claimed` / `realized` / `archived` |
| `tags` | 是 | 1–6 个标签 |
| `created` | 是 | 首次写下的日期，`YYYY-MM-DD` |
| `updated` | 是 | 最后更新的日期，`YYYY-MM-DD` |
| `next` | 是 | 8–160 字，最小下一步 |
| `risks` | 是 | 1–6 条已知的坑 |
| `source` | 是 | 来源；没有就写“未注明” |
| `featured` | 是 | `true` 时在首页占满一行 |

正文里建议包含一节 `## 不可让步`：哪一条被删掉，这条想法就不是它了。它不是法律条款，但衍生版本应当保留它。

## 认领

不需要许可，也不需要转让所有权。

开一条 [认领 issue](https://github.com/ZJ929-max/weiji/issues/new?template=claim.yml)，写下：

- 你想做哪一条；
- 你的名字或主页；
- 你准备怎么做；
- 第一步和预计时间。

认领之后，状态会变成 `claimed`。一个月后回来更新一次；放弃也可以，把坑留下。

## 制作说明

初版由 **ZJ929-max** 与 **DeepSeek Harness** 协作整理：工具参与了结构、排版和校对，想法、取舍与署名属于作者。

> **发布前请确认**：`ideas/003` 与 `ideas/004` 整理自作者工作区里的草稿。如果不想公开其中任何细节，删除对应文件并运行 `node scripts/sync-ideas.mjs`，再推送即可。

## 许可

- 文字内容（想法、宣言、页面文案）：[CC BY-SA 4.0 + No-Claude 附加条款](LICENSE-CONTENT)（在 CC BY-SA 4.0 上加入附加条款的修改版许可，不是 Creative Commons 官方许可；保留 ShareAlike，Anthropic, PBC 及其关联方不在授权范围内）
- 代码（HTML / CSS / JavaScript / 脚本）：[MITNC-1.0（MIT + NO CLAUDE）](LICENSE)

许可保护的是表达，不是思想本身。你不需要获得许可才能按一条想法去做事；我们只是希望你在做的时候，留下一点来源。

此前已发布的版本仍按其当时的许可证（文字 CC BY-SA 4.0、代码 MIT）提供。

## 原意条款（社区约定）

CC BY-SA 4.0 + No-Claude 附加条款允许非 Excluded Party 商用和改写。我们不禁止商业化；但请保留每条想法的“不可让步”，注明这是衍生版，不要把它说成原版。不要把野的改成温顺的，把大的改成安全的，把有棱角的改成商业上可接受的。

这不是法律限制；它是一条社区约定。违反它的人不会被起诉，只会被标注为“偏离原意”。

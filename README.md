# CodeSeed 技术学习站

[访问网站](https://3374680151.github.io/github-blog/) · [打开文章目录](src/posts/) · [技术手册](https://3374680151.github.io/github-blog/handbooks/) · [查看部署进度](https://github.com/3374680151/github-blog/actions/workflows/deploy-docs.yml)

## 添加笔记

**日常写作只需要改 [`src/posts/`](src/posts/) 里的 Markdown 和配图。** 网站根据文件所在的位置生成分类、手册、阶段和文章目录。写新文章不用改菜单、填标签或安装 Node.js。

[选存放位置](#选存放位置) · [换电脑](#在另一台电脑上开始) · [写独立文章](#写独立文章) · [给手册加一篇](#给手册加一篇) · [新增阶段或手册](#新增阶段或手册) · [发布和检查](#发布和检查) · [常见问题](#常见问题)

### 选存放位置

下表的路径都相对于 `src/posts/`。例如第一行的完整路径是 `src/posts/Linux/排查磁盘占用.md`。示例中的标题可以换成你自己的。

| 想写什么 | 在 `src/posts/` 下创建的文件 | 发布后在哪里看 |
| --- | --- | --- |
| 独立文章，纯文字 | `Linux/排查磁盘占用.md` | 技术文章 → Linux |
| 独立文章，带配图 | `Linux/排查磁盘占用/README.md` | 同上，图片放在正文旁的 `images/` 中 |
| 给现有手册加一篇 | `云原生/Kubernetes 技术手册/第02阶段-集群部署与管理/06-节点排障/README.md` | Kubernetes 技术手册 → 第二阶段 |
| 给现有手册加一个阶段 | `云原生/Kubernetes 技术手册/第06阶段-监控/01-Prometheus.md` | Kubernetes 技术手册 → 第六阶段 |
| 新建一本手册 | `云原生/Docker 实战/第01阶段-入门/01-安装.md` | 技术手册 → Docker 实战 → 第一阶段 |
| 手册不分阶段 | `数据库/MySQL 入门/01-索引.md` | 技术手册 → MySQL 入门 |
| 零散记录 | `阅读清单.md` | 技术文章 → 随笔 |

**给同一篇文章选一种写法即可。** 纯文字用 `标题.md` 最方便。截图多时用 `标题/README.md`，正文和图片可以一起移动，打开 GitHub 上的文章文件夹也能直接阅读。

### 在另一台电脑上开始

只写一篇纯文字笔记时，可以直接打开 GitHub 上的 [src/posts](src/posts/)，选择新建文件，输入上表中的相对路径，例如 `Linux/排查磁盘占用.md`。写好后提交到 `main`，直接看[如何确认上线](#确认上线)。

经常写文章或需要上传配图，建议在本地编辑。第一次在这台电脑上使用时，装好 Git 后运行以下命令。

```bash
git clone https://github.com/3374680151/github-blog.git
cd github-blog
```

已经有仓库时，进入 `github-blog` 目录，先保存好本地改动，再同步最新内容。这样能看到其他电脑刚上传的笔记，避免两篇文章用到同一个编号。

```bash
git switch main
git pull --ff-only origin main
```

### 写独立文章

例如要写一篇 Linux 排障笔记，在 `src/posts/` 下新建 `Linux` 文件夹，在里面新建 `排查磁盘占用.md`。可以直接使用下面的正文。

```markdown
# 排查磁盘占用

## 查看分区使用率

运行 `df -h`，找到空间不足的分区。

## 查看目录大小

运行 `du -sh /var/log`，查看日志目录占用了多少空间。
```

发布后，读者可以从[技术文章](https://3374680151.github.io/github-blog/categories/)选择 Linux，也可以从[分类](https://3374680151.github.io/github-blog/topics/)进入。网站会自动生成 Linux 分类，这篇文章不会单独生成一本手册。

如果有截图，就改用下面的结构。每个文章文件夹只放一篇正文。这里的 `README.md` 是这篇笔记，仓库根目录的 `README.md` 是你正在阅读的使用指南。

```text
src/posts/Linux/
└── 排查磁盘占用/
    ├── README.md
    └── images/
        └── result.png
```

在正文里用 `![磁盘使用情况](images/result.png)` 引用图片。路径从正文所在的文件夹开始算，文件名、大小写和扩展名都要和实际图片一致。

### 给手册加一篇

以 [Kubernetes 技术手册](src/posts/云原生/Kubernetes%20技术手册/) 为例。按 **分类 → 手册 → 阶段 → 文章** 找到位置。下面只列出部分旧文章，并标出准备新增的文件。

```text
src/posts/
└── 云原生/                             分类
    └── Kubernetes 技术手册/             手册
        ├── 第01阶段-容器基础/
        ├── 第02阶段-集群部署与管理/       本次选择的阶段
        │   ├── 01-K8s 技术笔记/
        │   ├── …
        │   ├── 05-二进制部署 K8s 1.23.0 高可用集群（Docker）/
        │   └── 06-节点排障/             新建文章文件夹
        │       ├── README.md           正文
        │       └── images/
        │           └── result.png      你的截图
        ├── 第03阶段-项目部署实战/
        ├── 第04阶段-Jenkins CI-CD/
        └── 第05阶段-ELK 日志收集/
```

1. 打开[第二阶段目录](src/posts/云原生/Kubernetes%20技术手册/第02阶段-集群部署与管理/)，看最后一个编号。假设已有 `01` 到 `05`，下一篇就建 `06-节点排障/`。
2. 在该文件夹里新建 `README.md`，把截图保存为 `images/result.png`。没有配图时，直接在第二阶段目录里写 `06-节点排障.md` 即可。
3. 参考下面的正文。第一行写文章标题，下面用 `##` 和 `###` 分小节。没有对应图片时，删掉图片引用。

```markdown
# 节点排障

## 查看节点状态

运行 `kubectl get nodes`，检查节点是否处于 Ready 状态。

![节点状态](images/result.png)

## 检查节点事件

记录异常事件、排查过程和处理结果。
```

打开[技术手册](https://3374680151.github.io/github-blog/handbooks/)先看到全部手册和篇数。点击书名进入[整本目录](https://3374680151.github.io/github-blog/handbooks/?book=k8s)，再点「节点排障」进入正文。按上例，第二阶段从 5 篇变成 6 篇，整本手册从 9 篇变成 10 篇。文章里的两个小节可以在目录中展开，整篇只计 1 篇。

> **新文章请从空白文件开始。** 现有 Kubernetes 笔记开头的 `permalink` 用于保留原网址。复制旧文档当模板时，删掉新文件里复制来的 `permalink`，以免两个页面共用网址。修改原文时保留原来的值。

### 新增阶段或手册

- **开始下一阶段**　与 `第05阶段-ELK 日志收集` 并排新建 `第06阶段-监控`，在里面写 `01-Prometheus.md`。每个阶段的文件编号从 `01` 重新开始。网页会显示「第六阶段 · 监控」。
- **新开一本手册**　在 `云原生/` 下面与 `Kubernetes 技术手册/` 并排新建 `Docker 实战/`。放入 `第01阶段-入门/01-安装.md` 后，书架上会多出一本「Docker 实战」。放在 Kubernetes 手册里面会被识别成该书的分组。
- **新开一个分类**　在 `src/posts/` 下与 `云原生/` 并排建目录，例如 `数据库/`。直接放 `事务隔离.md` 就是一篇独立文章，放 `MySQL 入门/01-索引.md` 则会生成一本手册。

新分类、手册和阶段都从正文生成，只有空目录时网站不会显示。标签用于筛选文章，不能代替手册目录。

### 发布和检查

在仓库根目录执行下面的命令，把准备发布的文件加入暂存区。最后一行列出这次会提交的文件，检查正文和图片是否齐全。

```bash
git status --short
git add -- src/posts
git diff --cached --stat
```

`git add -- src/posts` 会包含这个目录里的所有改动。如果只想发布某一篇，执行时把这一行换成 `git add -- "src/posts/Linux/排查磁盘占用.md"`。带图文章则指定整个文章文件夹，把 `images/` 一起提交。

确认文件列表无误后，提交并推送到 `main`。可以把引号里的文字换成这次的文章标题。

```bash
git commit -m "新增学习笔记"
git push origin main
```

#### 确认上线

1. 在 [GitHub 仓库](https://github.com/3374680151/github-blog/tree/main/src/posts)确认 `main` 里能看到刚提交的文件。
2. 打开 [GitHub Actions](https://github.com/3374680151/github-blog/actions/workflows/deploy-docs.yml)，按提交说明或提交号找到这次运行。等 `build` 和 `deploy` 都显示成功，才表示这次发布完成。
3. 在[技术文章](https://3374680151.github.io/github-blog/categories/)搜索标题。手册章节再到[技术手册](https://3374680151.github.io/github-blog/handbooks/)核对书名、阶段和顺序。打开正文检查图片是否能加载。

### 常见问题

| 遇到的情况 | 优先检查 |
| --- | --- |
| 文章出现在技术文章里，手册里找不到 | 检查分类和文章之间有没有手册名。单独的 `Linux/排查磁盘占用.md` 默认是独立文章。还要检查文件开头是否写了 `series: false`。 |
| 文章被分到意外的手册或分类 | 检查是否多套了一层文件夹，或从旧文档复制了 `category`、`series`、`chapter`。按目录自动识别时可以去掉这些设置。 |
| 文章标题、顺序不对 | 检查文首的 `title`、第一个 `#` 标题和 `chapter`，再看当前阶段里的文件编号。 |
| GitHub 上有文件，网站没有更新 | 先核对提交所在分支和 Actions 对应的提交号。失败时打开失败的步骤查看具体文件和报错。修复后推送到 `main` 会再次部署。 |
| 本地能看到图片，线上缺图或构建失败 | 确认仓库中包含图片，引用路径大小写完全一致。不要使用电脑上的绝对路径。 |
| 改名或移动后旧链接失效 | 文件路径会影响默认网址。移动已发布文章前记下原来的文章路径，用 `permalink` 保留它。保留已有的 `permalink`，不要在其他文章中复用。 |

## 自动识别与可选设置

日常使用上面的目录结构就够了。下面的规则适合导入旧笔记或调整个别文章。

- **标题** 优先取文首的 `title`，其次取正文开头唯一的一级标题。多个一级标题、首标题是「第一章」这类章节名，或没有合适的一级标题时，使用文章文件夹名或文件名，并去掉 `01-` 这样的排序前缀。
- **文章文件夹** 同一位置的 `01-安装.md`、`01-安装/README.md`、`01-安装/index.md` 和 `01-安装/安装.md` 都能识别为「安装」。同一篇只保留一种，避免重复收录。
- **目录** `笔记`、`文档`、`note`、`notes`、`doc`、`docs` 会被跳过。`*.assets`、`*.accets`、`assets` 和 `images` 用来存放附件，里面的 Markdown 不生成文章。文件夹名中的斜线表示分层，写 `Jenkins CI-CD` 会显示成「Jenkins CI/CD」。
- **排序** 技术文章默认按发布时间倒序。手册按阶段和文章编号排序，每层先列直接放在这一层的文章，再列子目录。网页按整本手册的顺序连续编号并生成上一篇和下一篇，因此网页序号可能与阶段内编号不同。

需要手动指定时，在 Markdown 最上方放一对 `---`，只填需要覆盖的字段。已经有这段设置时直接修改原有内容。

```yaml
---
title: 使用 Prometheus 采集指标
shortTitle: 采集指标
category: 云原生
series: Kubernetes 技术手册
chapter: 2
tags: [监控, Prometheus]
date: 2026-12-15
description: 从目标配置到查询采集结果。
---
```

| 字段 | 用途 |
| --- | --- |
| `title`、`shortTitle` | 前者指定文章标题，后者只缩短目录中的标题。 |
| `category`、`series` | 分别指定分类和手册名。写 `series: false` 可让深层目录里的文章独立展示。 |
| `chapter` | 正整数，优先于文件名前缀决定同组内的顺序。为兼容旧文档，单独填写它也可能让文章进入该分类的默认手册。 |
| `tags` | 第一个标签作为分类页的主专题，其余用于搜索和筛选。省略时依次取首层分组、手册名、分类。 |
| `date` | 发布日期使用 `YYYY-MM-DD`。省略时优先取路径中的日期，再取该路径首次提交的日期。未提交的新文件使用文件修改日期。 |
| `description` | 自定义文章摘要。 |

手册搜索支持手册名、文件名、阶段名和小节标题，全站搜索还会查找正文及代码。

## 单独设置一篇文档

要改变某一篇的阅读布局，可以把下面的设置放在 Markdown 最上方。如果已有一对 `---`，只把 `reader` 和它下面的选项加到现有设置中，与 `title` 同级。下面这组设置适合有长代码的教程。

```yaml
---
reader:
  layout: wide
  font: 17
  wrap: true
  sidebar: true
  outline: true
  summary: false
  meta: true
  navigation: true
---
```

| 选项 | 作用 |
| --- | --- |
| `layout: standard` | 默认布局。左侧为手册或专题目录，右侧为本页目录。 |
| `layout: wide` | 正文最大宽度由 840px 增至 970px，左栏收进正文上方的目录按钮，保留右栏。 |
| `layout: focus` | 正文居中，章节目录收进顶部工具栏，本文目录在标题下方展开。 |
| `font`、`wrap` | 字号为 15 至 21 的整数，代码自动换行用 `true` 或 `false`。初始为 17 和关闭，已有浏览器沿用原来的偏好，文档中明确指定的值优先。 |
| `sidebar`、`outline` | 分别控制左侧阅读目录和本页目录。设为 `false` 可单独隐藏。没有小节时隐藏本页目录。 |
| `summary`、`meta` | 分别控制摘要和作者、日期、预计阅读时间及复制链接。隐藏只影响正文页，列表和搜索仍能使用这些信息。 |
| `navigation` | 控制文末导航，设为 `false` 可隐藏。从手册进入时按章翻页，从专题进入时在专题内翻页，单独打开独立文章时在同方向的独立文章中翻页。 |

桌面读者可在「本文排版」里切换布局、字号和换行。专注模式从顶部「阅读设置」进入。屏幕宽度不超过 1060px 时统一为单栏，点右上角的「Aa」调整字号和换行。修改按文章路径保存在本浏览器，点击「还原本文排版」可清除该篇的个人覆盖。代码块顶部的换行按钮也会同步更新本篇设置。修改文件路径后原来的阅读记录不会自动迁移。

只想给某一页增加 CSS 时，可以在 Markdown 顶部添加与 `title` 同级的 `pageClass: go-example`，再在 `src/.vuepress/theme/styles/base.scss` 末尾用这个类名限定范围。例如只给这一篇的二级标题加下划线。

```scss
main.go-example .prose h2 {
  padding-bottom: .35em;
  border-bottom: 1px solid var(--line);
}
```

## 本地预览与构建

项目使用 VuePress 2 和 Vue 3 自定义主题。如需在提交前预览网站，安装 Node.js 24，在仓库根目录运行以下命令。

```bash
npm ci
npm run docs:dev
```

打开终端打印的本地地址查看效果。首次运行或依赖有变化时执行 `npm ci`，平时直接运行 `npm run docs:dev` 即可。按 `Ctrl+C` 停止预览。需要复现 GitHub Actions 的构建时运行 `npm run docs:build`。

## 按页面调整模块

下表中 Vue 文件的路径相对于 `src/.vuepress/theme/`。每个页面的专属样式在对应组件底部的 `<style scoped>` 中，公共颜色、正文字体和间距在 `styles/base.scss` 中。

| 页面 | 修改内容 | 修改布局和交互 |
| --- | --- | --- |
| 首页 | `src/README.md` 的标题、介绍和可选的 `featuredCategories` | `layouts/Home.vue`、`components/home/`、`components/PostCard.vue`、`components/CategoryGrid.vue` |
| 全部分类 | `src/topics/README.md` 和文章的 `category` | `layouts/Topics.vue`、`components/CategoryFilter.vue`、`data/topics.ts` |
| 技术文章 | `src/categories/README.md` 和文章分类、标签 | `layouts/Categories.vue`、`components/catalog/`、`composables/useCatalog.ts` |
| 技术手册 | `src/handbooks/README.md`、`src/posts/` 目录层级和可选的文章设置 | `data/structure.ts`、`posts.ts`、`layouts/Handbooks.vue`、`components/series/` |
| 文章详情 | `src/posts/**/*.md` 的 `reader` 与正文 | `layouts/Article.vue`、`components/ReadingTools.vue`、`components/BookNav.vue`、`components/ReadingOutline.vue` |
| 技术雷达 | `src/radar/README.md` 与 `data/workbench.ts` 的 `radarNotes` | `layouts/Radar.vue` |
| 工具箱 | `src/tools/README.md` 与 `data/workbench.ts` 的 `devTools`、`devResources` | `layouts/Tools.vue`、`components/ToolEditor.vue` |
| 归档 | `src/archives/README.md` 和文章的 `date` | `layouts/Archives.vue` |
| 关于我 | `src/about/README.md` | `layouts/About.vue` |
| 404 | 提示和返回链接 | `layouts/NotFound.vue` |

首页展示最多 6 个分类和最近的 3 篇文章。要让某些分类排在前面，可在 `src/README.md` 顶部加入 `featuredCategories: [Go 编程, AI 工程]`。新分类会自动使用文章标签作为简介。点击首页分类卡片可查看对应方向的专题和文章，点击最近更新里的分类名可查看该分类的文章。

首页照片来自 [Unsplash](https://unsplash.com/license)，按 WebP 格式保存在站内。首屏使用 NASA 的[地球夜景](https://unsplash.com/photos/Q1p7bh3SHj8)。其余三张轮播图分别是 Yifu Wu 的[射电望远镜](https://unsplash.com/photos/L3gq2u2H6Us)、Andreas Kind 的[山间云海](https://unsplash.com/photos/bUhzlj3gGso) 和 Venti Views 的[山路光轨](https://unsplash.com/photos/L0mccHawr6M)。

站名、网站介绍和发布路径在 `src/.vuepress/config.ts`。页面分配和页脚在 `layouts/Layout.vue`，全站共用 `components/SiteHeader.vue` 和 `components/BrowseNav.vue` 的导航和分类菜单，各栏目共用的标题样式在 `components/PageHeading.vue`。

## GitHub Pages

[在线访问 CodeSeed](https://3374680151.github.io/github-blog/)。推送到 `main` 后，GitHub Actions 自动构建并发布 `src/.vuepress/dist/`。在仓库的 Settings → Pages 中，发布来源选择 GitHub Actions。也可以在 Actions 页手动运行「发布到 GitHub Pages」。

GitHub Actions 构建时自动识别仓库路径。项目仓库使用独立域名时，可以在构建步骤的环境变量里设置 `SITE_BASE: "/"`。

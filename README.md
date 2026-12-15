# CodeSeed 技术学习站

VuePress 2 + Vue 3 自定义主题。使用 Node.js 24。首次运行先执行 `npm ci`，然后执行 `npm run docs:dev`。

## 添加笔记

日常只需要把 Markdown 和配图一起放到 `src/posts/`。从另一台电脑开始编辑前，先在项目目录执行 `git pull --ff-only origin main`。只添加文档时，不需要安装 Node.js。

### 放在哪个文件夹

先选分类和手册，再找到对应阶段。带配图的笔记推荐每篇用一个文件夹，文件夹名写「编号-标题」。正文写在 `README.md` 里，配图放在旁边的 `images/`。浏览 GitHub 仓库时，打开标题文件夹就能读到正文。

[查看云原生目录](src/posts/云原生/) · [查看 Kubernetes 技术手册源码](src/posts/云原生/Kubernetes%20技术手册/) · [查看线上目录](https://3374680151.github.io/github-blog/handbooks/?book=k8s)

```text
src/posts/
└── 云原生/
    └── Kubernetes 技术手册/
        ├── 第01阶段-容器基础/
        │   └── 01-Docker + containerd 容器管理/
        │       ├── README.md
        │       └── images/
        ├── 第02阶段-集群部署与管理/
        │   ├── 01-K8s 技术笔记/
        │   │   ├── README.md
        │   │   └── images/
        │   └── …
        ├── 第03阶段-项目部署实战/
        ├── 第04阶段-Jenkins CI-CD/
        └── 第05阶段-ELK 日志收集/
```

| 想做什么 | 在 `src/posts/` 下新建 |
| --- | --- |
| 第二阶段再加一篇带图笔记 | `云原生/Kubernetes 技术手册/第02阶段-集群部署与管理/06-节点排障/README.md` |
| 新增第六阶段 | `云原生/Kubernetes 技术手册/第06阶段-监控/01-Prometheus/README.md` |
| 新开一本手册，第一篇为纯文字 | `云原生/Docker 实战/第01阶段-入门/01-安装.md` |
| 手册不分阶段 | `数据库/MySQL 入门/02-索引.md` |
| 写独立文章 | `Linux/排查磁盘占用.md` |
| 写零散记录 | `阅读清单.md` |

纯文字笔记直接写 `01-安装.md` 即可。它与 `01-安装/README.md`、`01-安装/index.md`、`01-安装/安装.md` 归在同一级，选一种写法即可。每个文章文件夹只放一篇正文，分组下可以有多个文章文件夹。手册和阶段按路径推断，文章文件夹本身不会再显示成一级分组。

阶段名直接取自文件夹，`第02阶段-集群部署与管理` 在网页显示为「第二阶段 · 集群部署与管理」。目录中的 `笔记`、`文档`、`notes`、`docs` 会被跳过。图片目录 `*.assets`、`*.accets`、`assets`、`images` 不生成文章。

### 怎么写正文

普通 Markdown 就能发布。标题优先使用文档设置中的 `title` 或唯一的置顶一级标题。多章合在一个文件、首标题是「第一章」或没有一级标题时，自动取文章文件夹名或文件名。用 `01-` 等前缀直接控制顺序，网页标题会去掉前缀。

```markdown
# 安装 Prometheus

## 环境准备

这里写正文。

![安装结果](images/result.png)
```

图片路径相对于正文文件，配图目录要一起提交，文件名大小写要一致。已迁移的 9 篇文档在开头保留了原网址 `permalink`，用于兼容收藏、阅读进度和旧链接。**新增笔记时请从空白文件开始，或删除复制来的 `permalink` 行**，以免两篇文章共用同一个网址。

### 可选的文档设置

需要覆盖自动识别时，在文件最上面加两行 `---`，中间只填需要的字段。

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

- `title` 覆盖文章标题，`shortTitle` 只缩短目录里的标题。
- `category` 和 `series` 覆盖分类、手册名。写 `series: false` 可将深层目录中的单篇笔记作为普通文章。兼容旧文档只写 `chapter` 时使用该分类默认手册的规则。
- 同一本手册先按文件夹排序，每层先列出直接放在该层的文章，再列子目录。中文阶段号和数字序号按数值排序，文件名建议用 `01-安装.md`、`02-配置.md`。同组内 `chapter` 正整数优先作为排序号。目录序号和上下篇按照最终顺序连续生成。
- `tags` 的第一个值决定分类页的主专题，其余用于搜索和文章筛选。未填时依次取首层分组、手册名、分类。标签不会单独生成一本手册。
- `date` 支持 `YYYY-MM-DD`。没有日期时优先使用文件名或路径里的日期，再看该路径首次提交的日期。新文件尚无提交记录时使用文件修改日期。
- 文章列表按发布时间排序。手册页先显示全部手册和篇数，点击书名查看目录，点击篇名才进入正文。手册搜索支持手册名、文件名、阶段名和小节标题，全站搜索还会查找正文及代码。

### 发布

```bash
git add -- src/posts
git commit -m "新增学习笔记"
git push origin main
```

在 [GitHub Actions](https://github.com/3374680151/github-blog/actions/workflows/deploy-docs.yml) 确认最新提交部署成功后，打开[技术手册](https://3374680151.github.io/github-blog/handbooks/)或[技术文章](https://3374680151.github.io/github-blog/categories/)检查。

## 单独设置一篇文档

写文章时，在文件开头已有的两行 `---` 之间加入 `reader`。只写需要调整的选项即可。下面这组设置适合有长代码的教程。

```yaml
reader:
  layout: wide
  font: 17
  wrap: true
  sidebar: true
  outline: true
  summary: false
  meta: true
  navigation: true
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

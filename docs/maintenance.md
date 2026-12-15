# CodeSeed 站点维护指南

日常发文章请看[文档上传教程](../README.md)。这里记录特殊的文档设置、阅读布局和站点开发方法。

## 自动识别与可选设置

普通文章按目录自动归类。导入旧笔记或调整个别文章时，可以按下列规则检查标题、分类和排序。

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
| `title`、`shortTitle` | 前者指定正文标题，后者用于技术文章列表、手册目录和章节导航。 |
| `category`、`series` | 分别指定分类和手册名。写 `series: false` 可让深层目录里的文章独立展示。 |
| `chapter` | 正整数，优先于文件名前缀决定同组内的顺序。为兼容旧文档，单独填写它也可能让文章进入该分类的默认手册。 |
| `tags` | 第一个标签作为分类页的主专题，其余用于搜索和筛选。省略时依次取首层分组、手册名、分类。 |
| `date` | 发布日期使用 `YYYY-MM-DD`。省略时优先取路径中的日期，再取该路径首次提交的日期。未提交的新文件使用文件修改日期。 |
| `description` | 自定义文章摘要。留空时，技术文章列表会自动截取正文首段，最多 100 字。 |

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

桌面读者可在「本文排版」里切换布局、字号、代码换行和护眼绿。专注模式从顶部「阅读设置」进入。屏幕宽度不超过 1060px 时统一为单栏，点右上角的「Aa」调整阅读设置。修改按文章路径保存在本浏览器，点击「还原本文排版」可清除该篇的个人覆盖。代码块顶部的换行按钮也会同步更新本篇设置。修改文件路径后原来的阅读记录不会自动迁移。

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

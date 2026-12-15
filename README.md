# CodeSeed 技术学习站

VuePress 2 + Vue 3 自定义主题。使用 Node.js 24。首次运行先执行 `npm ci`，然后执行 `npm run docs:dev`。

## 发布文章和技术专栏

每篇文档保存为一个 Markdown 文件（`.md`），放在 [src/posts/](src/posts/) 里。把下方示例的两行 `---` 和中间的字段一起复制到文件开头，再写正文。专栏章节也会出现在「技术文章」中，同一篇文档只需存一份。

### 例一 · 在 AI 工程下新开一个「RAG 实战」专栏

新建 `src/posts/ai/rag/01-split.md`。第一章发布后，「技术手册」会自动出现「RAG 实战」，原来的「AI Agent 开发」仍是另一个专栏。

```markdown
---
title: 如何把长文档切成可检索的段落
date: 2026-12-13
category: AI 工程
series: RAG 实战
chapter: 1
tags: [RAG, 文档切分, 知识库]
description: 用一份 Markdown 文档比较按字数和按标题切分的效果。
---

## 按标题切分

在这里写正文。
```

写第二章时，新建 `src/posts/ai/rag/02-retrieval.md`，保留相同的 `category` 和 `series`，把 `chapter` 改为 `2`，再改标题、日期、标签、摘要和正文。专栏目录、阅读时长、上一章和下一章会自动更新。

### 例二 · 写一篇独立文章

新建 `src/posts/ai/token-cost.md`，省略 `series` 和 `chapter`。这篇文章可以按「AI 工程」分类和「Token」标签找到。独立文章不计入手册篇数。

```markdown
---
title: 怎样估算一次模型调用的成本
date: 2026-12-13
category: AI 工程
tags: [Token, 成本估算]
description: 按输入和输出用量分别计算调用成本。
---

## 记录一次调用的用量

在这里写正文。
```

### 怎么选分类、专栏和标签

| 字段 | 填写方法 | 控制的位置 |
| --- | --- | --- |
| `category` | 每篇选一个技术方向，如 `AI 工程`、`云原生`、`Go 编程`。新方向直接写新名称，例如 `数据库`。 | 首页分类、技术文章筛选和分类页。只含独立文章的分类也会显示。 |
| `series` | 一套按顺序阅读的教程共用一个名称，如 `RAG 实战`。 | 分类和专栏名都相同的章节归在一起。一个分类下可以有多套教程，每套都从 1 开始。 |
| `chapter` | 每章填一个正整数，建议依次用 1、2、3，同一专栏内不要重复。 | 按数值从小到大排序，页面按排序后的顺序连续编号。缺失或无效时只作为独立文章发布。 |
| `shortTitle` | 可选，填写简短章名，如 `Agent 工具调用`。 | 手册和专题目录优先显示短标题，正文和首页保留完整标题。 |
| `tags` | 填多个便于搜索的关键词，例如 `[RAG, 向量检索]`。 | 供文章筛选和搜索使用，标签不会创建新专栏。 |
| `date` | 用 `YYYY-MM-DD` 格式填写发布日期。 | 首页和文章列表按日期排序，专栏内按 `chapter` 排序。未来日期的文章也会发布。 |

分类和专栏名要保持一致，例如 `AI工程` 和 `AI 工程` 会被分成两类。兼容旧文档时，只写 `chapter` 会进入该分类的默认专栏。内置分类的默认专栏见下表，新分类默认以分类名作为专栏名。

| 现有分类 | 默认专栏 | 参考文档 | 当前可续写 |
| --- | --- | --- | --- |
| AI 工程 | AI Agent 开发 | [工具调用](src/posts/ai/function-calling.md) | 第 4 章 |
| 云原生 | 云原生实战 | [Docker 端口映射](src/posts/cloud/ports.md) | 第 4 章 |
| Go 编程 | Go 语言进阶 | [Go 并发](src/posts/go/channels.md) | 第 4 章 |

### 文章如何展示

- **分类**和首页的**全部分类**进入 `/topics/`，按技术方向展示专题、文章和小节。首页分类卡片直达该方向。
- **技术手册**（`/handbooks/`）直接列出全部手册和每本的文章数。可搜索手册、章节或小节。点击手册先看目录，点击章节再打开正文。
- **系列手册**按 `series` 分组，按 `chapter` 排序。新增章节后篇数自动更新。目录里点章节右侧的箭头可查看小节。标签专题保留在**分类**页。
- **总览和正文**共用阅读布局。左侧切换总览与章节，右侧「本文目录」定位本页小节。手机上点顶部「章节目录」或「文章目录」切换文章，点标题下的「本文目录」查看小节。专题文章链接通过 `?collection=` 保留翻页范围，收藏、已读和排版设置仍按原文章路径保存在当前浏览器。
- **技术文章**（`/categories/`）按发布日期排列，可组合筛选分类、标签、收藏和阅读状态。点标题或配图进入正文。筛选、排序和列表样式都会写入网址，浏览器后退可以恢复筛选。
- **文章归档**（`/archives/`）按年、月分组，可以折叠月份或按分类缩小范围。
- **全站搜索**支持标题、摘要、专栏、标签、正文及代码。搜索框可以输入多个以空格分隔的词，如 `Go senders.Wait`。点击命中的小节可直接跳转。正文索引在构建时生成，首次输入搜索词才加载。

### 维护专题

在 [data/topics.ts](src/.vuepress/theme/data/topics.ts) 的 `topics` 中配置专题。比如「云原生」下的「Kubernetes 实战」对应 `Kubernetes` 标签。专题卡的 `cover` 依次填写书脊缩写和简介。系列手册封面在 [data/manuals.ts](src/.vuepress/theme/data/manuals.ts) 的 `covers` 中配置，总览标题和导读在同一文件的 `guides` 中配置。省略时按标题和标签生成。没有匹配项时按首个标签创建专题，无标签的文章列入「未标记文章」。没有文章的专题自动隐藏。

### 目录显示和发布

- 推荐按 `src/posts/分类目录/专栏目录/文件名.md` 整理，目录名只用于管理文件和生成网址。移动或重命名已发布的文件会改变网址，旧链接和浏览器中的阅读记录不会自动迁移。
- 手册按章节排序，专题和独立文章按发布时间从新到旧排列。
- 二级标题（`##`）生成小节，三级标题（`###`）生成下一级目录。可以逐篇展开，也可以选择「展开全部小节」。搜索小节标题会自动显示命中的文章目录。代码块写明语言可以高亮。Word、PDF 正文需先转成 Markdown，直接放入目录不会自动生成文章。
- 执行 `npm run docs:dev` 在本地预览「技术手册」和「技术文章」，确认后把新增文档和图片提交并推送到 `main`，现有 GitHub Actions 工作流会构建和发布。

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
| `layout: wide` | 正文最大宽度由 840px 增至 970px，左栏收进正文上方的目录按钮，保留右栏。见 [Go 并发示例](src/posts/go/channels.md)。 |
| `layout: focus` | 正文居中，章节目录收进顶部工具栏，本文目录在标题下方展开。见 [RAG 入门](src/posts/ai/retrieval.md)。 |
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
| 技术手册 | `src/handbooks/README.md`、文章的 `category`、`series`、`chapter` | `layouts/Handbooks.vue`、`components/series/` |
| 文章详情 | `src/posts/**/*.md` 的 `reader` 与正文 | `layouts/Article.vue`、`components/ReadingTools.vue`、`components/BookNav.vue`、`components/ReadingOutline.vue` |
| 技术雷达 | `src/radar/README.md` 与 `data/workbench.ts` 的 `radarNotes` | `layouts/Radar.vue` |
| 工具箱 | `src/tools/README.md` 与 `data/workbench.ts` 的 `devTools`、`devResources` | `layouts/Tools.vue`、`components/ToolEditor.vue` |
| 归档 | `src/archives/README.md` 和文章的 `date` | `layouts/Archives.vue` |
| 关于我 | `src/about/README.md` | `layouts/About.vue` |
| 404 | 提示和返回链接 | `layouts/NotFound.vue` |

首页展示最多 6 个分类和最近的 3 篇文章。要让某些分类排在前面，可在 `src/README.md` 顶部加入 `featuredCategories: [Go 编程, AI 工程]`。新分类会自动使用文章标签作为简介，也可以在 `posts.ts` 的 `tracks` 中通过 `topics` 指定简介。点击首页分类卡片可查看对应方向的专题和文章，点击最近更新里的分类名可查看该分类的文章。

首页照片来自 [Unsplash](https://unsplash.com/license)，按 WebP 格式保存在站内。首屏使用 NASA 的[地球夜景](https://unsplash.com/photos/Q1p7bh3SHj8)。其余三张轮播图分别是 Yifu Wu 的[射电望远镜](https://unsplash.com/photos/L3gq2u2H6Us)、Andreas Kind 的[山间云海](https://unsplash.com/photos/bUhzlj3gGso) 和 Venti Views 的[山路光轨](https://unsplash.com/photos/L0mccHawr6M)。

站名、网站介绍和发布路径在 `src/.vuepress/config.ts`。页面分配和页脚在 `layouts/Layout.vue`，全站共用 `components/SiteHeader.vue` 和 `components/BrowseNav.vue` 的导航和分类菜单，各栏目共用的标题样式在 `components/PageHeading.vue`。

## GitHub Pages

[在线访问 CodeSeed](https://3374680151.github.io/github-blog/)。推送到 `main` 后，GitHub Actions 自动构建并发布 `src/.vuepress/dist/`。在仓库的 Settings → Pages 中，发布来源选择 GitHub Actions。也可以在 Actions 页手动运行「发布到 GitHub Pages」。

GitHub Actions 构建时自动识别仓库路径。项目仓库使用独立域名时，可以在构建步骤的环境变量里设置 `SITE_BASE: "/"`。

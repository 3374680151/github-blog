import hljs from 'highlight.js'
import { fileURLToPath } from 'node:url'
import type { App, Theme } from 'vuepress'
import type { Post } from './posts.js'

// 正文按小节建立独立索引，避免将整站内容放进每页加载的路由表。
async function writeSearchIndex(app: App) {
  const entries = app.pages.filter(page => page.routeMeta.post).map(page => {
    const blocks = page.contentRendered.split(/(?=<h[23] id=")/)
    const sections = blocks.map(block => {
      const id = block.match(/^<h[23] id="([^"]+)"/)?.[1]
      const text = block.replace(/<\/?span[^>]*>/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
      return { link: id ? '#' + id : '', text: app.markdown.utils.unescapeAll(text).toLowerCase() }
    })
    return [page.path, sections]
  })
  await app.writeTemp('post-search.ts', 'export default ' + JSON.stringify(Object.fromEntries(entries)))
}

const theme: Theme = {
  onPrepared: writeSearchIndex,
  onPageUpdated(app, _type, next, previous) {
    if (next?.routeMeta.post || previous?.routeMeta.post) return writeSearchIndex(app)
  },
  name: 'codeseed',
  clientConfigFile: fileURLToPath(new URL('./client.ts', import.meta.url)),
  extendsMarkdown(md) {
    md.options.highlight = (code, language) =>
      language && hljs.getLanguage(language) ? hljs.highlight(code, { language }).value : ''
    const fence = md.renderer.rules.fence!
    md.renderer.rules.fence = (...args) => {
      const language = args[0][args[1]].info.trim().match(/^[\w+#.-]+/)?.[0] ?? 'code'
      return '<CodeSample language="' + language + '">' + fence(...args) + '</CodeSample>'
    }
  },
  extendsPage(page) {
    if (!page.filePathRelative?.startsWith('posts/')) return

    const { frontmatter: data } = page
    const tags = Array.isArray(data.tags) ? data.tags : [data.tags]
    const chapter = Number(data.chapter)
    const isChapter = Number.isSafeInteger(chapter) && chapter > 0 && typeof data.chapter !== 'boolean'
    if (!isChapter && (data.series || data.chapter != null)) {
      console.warn(`[专栏] ${page.filePathRelative} 缺少有效的 chapter 正整数，将作为独立文章发布。`)
    }
    // 路由里只放摘要和目录，正文与检索索引分别按需加载。
    const text = page.contentRendered.replace(/<[^>]*>/g, ' ')
    const units = text.match(/[\p{Script=Han}]|[a-zA-Z0-9_]+/gu)?.length ?? 0
    page.routeMeta.post = {
      path: page.path,
      title: page.title || page.slug,
      shortTitle: String(data.shortTitle ?? '').trim() || undefined,
      minutes: Math.max(1, Math.ceil(units / 300)),
      date: page.date === '0000-00-00' ? '' : page.date,
      category: String(data.category ?? '').trim() || '未分类',
      tags: [...new Set(tags.filter(Boolean).map(tag => String(tag).trim()).filter(Boolean))],
      description: data.description || '',
      sections: page.headers.map(({ title, link, children }) => ({
        title, link, children: children.map(child => ({ title: child.title, link: child.link })),
      })),
      series: isChapter ? String(data.series ?? '').trim() : '',
      chapter: isChapter ? chapter : 0,
    } satisfies Post
  },
}

export default theme

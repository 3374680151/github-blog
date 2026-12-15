import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import hljs from 'highlight.js'
import { imageSize } from 'image-size'
import { fileURLToPath } from 'node:url'
import type { App, Theme } from 'vuepress'
import { postMetadata } from './content.js'
import { isChapterHeading } from './data/structure.js'

// 正文按小节建立独立索引，避免将整站内容放进每页加载的路由表。
async function writeSearchIndex(app: App) {
  const entries = app.pages.filter(page => page.routeMeta.post).map(page => {
    const blocks = page.contentRendered.split(/(?=<h[2-6] id=")/)
    const sections = blocks.map(block => {
      const id = block.match(/^<h[2-6] id="([^"]+)"/)?.[1]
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
    // 识别 Markdown 标题令牌，代码块里的 # 注释不会变成目录。正文从二级标题开始。
    md.core.ruler.after('inline', 'note-headings', ({ tokens, env }) => {
      if (!env.filePathRelative?.startsWith('posts/')) return
      // 列表自动摘录首段正文，不把标题、图片、代码块或引用当作简介。
      for (const [i, token] of tokens.entries()) {
        if (token.type === 'blockquote_open') {
          const text = tokens[i + 2]?.content?.replace(/^\*\*/, '') ?? ''
          if (/^警告/.test(text)) token.attrJoin('class', 'warning')
          else if (/^(注意|注[:：]|注\*\*)/.test(text)) token.attrJoin('class', 'notice')
          else if (/^提示/.test(text)) token.attrJoin('class', 'tip')
        }
        if (token.type !== 'paragraph_open' || token.level !== 0 || env.articleExcerpt || env.frontmatter?.description) continue
        const text = tokens[i + 1].children?.map(part =>
          part.type === 'text' || part.type === 'code_inline' ? part.content : part.type === 'softbreak' ? ' ' : ''
        ).join('').trim()
        if (text) env.articleExcerpt = text.length > 100 ? text.slice(0, 100) + '…' : text
      }
      const first = tokens.findIndex(token => token.type === 'heading_open')
      const main = tokens.filter(token => token.type === 'heading_open' && token.tag === 'h1')
      if (first === 0 && main.length === 1 && tokens[0] === main[0]) {
        const text = tokens[1].content.trim()
        env.frontmatter ??= {}
        if (text && !isChapterHeading(text) && (!env.frontmatter.title || env.frontmatter.title === text)) {
          env.frontmatter.title = text
          tokens.splice(0, 3)
        }
      }
      const stack: number[] = []
      for (const token of tokens) {
        if (token.type === 'heading_open') {
          const level = Number(token.tag[1])
          while (stack.length && stack[stack.length - 1] >= level) stack.pop()
          stack.push(level)
        }
        if (token.type === 'heading_open' || token.type === 'heading_close') {
          token.tag = 'h' + Math.min(6, stack.length + 1)
        }
      }
    })
    // 长笔记按需加载图片。提前保留宽高，避免图片加载后小节跳到别处。
    const image = md.renderer.rules.image!
    md.renderer.rules.image = (tokens, idx, options, env, self) => {
      const token = tokens[idx]
      const src = String(token.attrGet('src') || '').split(/[?#]/)[0]
      if (env?.filePath && env.filePathRelative?.startsWith('posts/') && src && !/^(?:[a-z]+:|[/@])/i.test(src)) {
        try {
          const file = resolve(dirname(env.filePath), decodeURIComponent(src))
          const size = imageSize(readFileSync(file))
          token.attrSet('width', String(size.width))
          token.attrSet('height', String(size.height))
          token.attrSet('loading', 'lazy')
          token.attrSet('decoding', 'async')
        } catch { /* 不支持的图片格式仍交给 VuePress 处理。 */ }
      }
      const rendered = image(tokens, idx, options, env, self)
      if (!env?.filePathRelative?.startsWith('posts/')) return rendered
      // 已作为链接的图片保留原跳转，其他图片提供可键盘操作的预览入口。
      const link = tokens.slice(0, idx).reverse().find(item => item.type === 'link_open' || item.type === 'link_close')
      if (link?.type === 'link_open') return rendered
      const label = md.utils.escapeHtml(token.content || '图片')
      return `<button type="button" class="zoom-image" aria-haspopup="dialog" aria-label="放大查看${label}">${rendered}</button>`
    }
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

    const post = postMetadata(page, page.filePathRelative)
    page.title = page.data.title = post.title
    page.routeMeta.post = post
  },
}

export default theme

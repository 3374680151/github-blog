import { execFileSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Page } from 'vuepress'
import type { Post, Heading } from './posts.js'
import { classify } from './data/structure.js'

// 一次读完笔记的提交日期，避免在 CI 中把检出时间当作所有文章的发布日期。
function postDates() {
  const dates = new Map<string, string>()
  try {
    const history = execFileSync('git', ['-c', 'core.quotePath=false', 'log', '--name-only', '--format=@%as', '--', 'src/posts'], {
      cwd: fileURLToPath(new URL('../../../', import.meta.url)), encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'],
    })
    let day = ''
    for (const line of history.split('\n')) {
      if (line.startsWith('@')) day = line.slice(1)
      if (line.endsWith('.md')) dates.set(line.slice(4), day)
    }
  } catch { /* 下载的源码包没有 Git 历史。 */ }
  return dates
}
const dates = postDates()

type Header = Page['headers'][number]
function children(nodes: Header[], depth = 1): Heading[] {
  return nodes.flatMap(node => [{ title: node.title, link: node.link, depth }, ...children(node.children, depth + 1)])
}

export function postMetadata(page: Page, file: string): Post {
  const data = page.frontmatter
  const { fallbackTitle, ...info } = classify(file, data)
  const title = String(data.title || '').trim() || fallbackTitle
  const date = page.date !== '0000-00-00' ? page.date
    : dates.get(file) || (page.filePath ? statSync(page.filePath).mtime.toISOString().slice(0, 10) : '')
  const text = page.contentRendered.replace(/<[^>]*>/g, ' ')
  const units = text.match(/[\p{Script=Han}]|[a-zA-Z0-9_]+/gu)?.length ?? 0
  return {
    ...info, title, path: page.path, date,
    shortTitle: String(data.shortTitle ?? '').trim() || undefined,
    minutes: Math.max(1, Math.ceil(units / 300)),
    description: String(data.description || '').trim(),
    excerpt: String(page.markdownEnv.articleExcerpt || ''),
    sections: page.headers.map(({ title, link, children: nested }) => ({ title, link, children: children(nested) })),
  }
}

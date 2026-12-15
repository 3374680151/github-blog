import type { TopicGroup } from './topics'
import { bookLink, readingLink, type Handbook, type Post } from '../posts'

const indexes = {
  series: { path: '/handbooks/', title: '技术手册', back: '全部手册' },
  topic: { path: '/topics/', title: '分类', back: '全部分类' },
  articles: { path: '/categories/', title: '技术文章', back: '全部文章' },
}

export type Manual = Handbook & {
  kind: keyof typeof indexes
  index: typeof indexes[keyof typeof indexes]
  code: string
  description: string
  intro: string
}

const covers: Record<string, [string, string]> = {
  ai: ['AI', '从工具调用、MCP 协议到知识库检索'],
  cloud: ['CN', '容器网络、服务发现与健康检查'],
  go: ['Go', '并发协作、超时控制与错误处理'],
}

const guides: Record<string, { title: string; intro: string }> = {
  ai: {
    title: 'AI Agent 开发实战指南',
    intro: '模型如何调用一个真实的工具？从一次库存查询开始，先写一个本地函数，再用 MCP 描述它的输入和返回值，最后用三段短文检查 RAG 检索到了哪些证据。',
  },
  cloud: {
    title: '从容器端口到服务就绪',
    intro: '容器已经启动，请求为什么还到不了应用？沿着一次请求的路径，先看 Docker 怎样映射端口，再看 Kubernetes Service 如何选择 Pod，最后检查就绪探针何时允许流量进入。',
  },
  go: {
    title: 'Go 并发与错误处理指南',
    intro: '多个 goroutine 同时工作时，谁来关闭 channel？任务超时后如何停止？从这两个问题出发，沿着任务的生命周期，追踪一次失败如何传回调用方。',
  },
}

export const manualTitle = (book: Manual) => guides[book.id]?.title ?? book.title

export function manualsOf(groups: TopicGroup[]): Manual[] {
  return groups.flatMap(group => {
    const { category, color, icon } = group
    const manuals: Manual[] = []
    function add(kind: Manual['kind'], id: string, title: string, chapters: Post[], cover?: [string, string]) {
      const keywords = new Set(chapters.flatMap(post => post.tags).filter(tag => tag !== title && tag !== category))
      const code = cover?.[0] ?? (title.match(/[a-z0-9]+/i)?.[0] ?? title).slice(0, 2).toUpperCase()
      const description = cover?.[1] ?? ([...keywords].slice(0, 3).join(' · ') || chapters[0].title)
      manuals.push({
        id, title, category, color, icon, chapters, kind, index: indexes[kind], code, description,
        intro: guides[id]?.intro ?? (chapters.length === 1 && chapters[0].description ? chapters[0].description : description),
        minutes: chapters.reduce((sum, post) => sum + post.minutes, 0),
      })
    }
    for (const book of group.books) add('series', book.id, book.title, book.chapters, covers[book.id])
    if (group.articles.length) add('articles', group.id + '-articles', category + '独立文章', group.articles)
    for (const entry of group.entries) {
      add('topic', 'topic-' + group.id + '-' + entry.tag, entry.title, entry.posts, entry.cover)
    }
    return manuals
  })
}

// 章节默认按原有专栏顺序阅读。从专题进入时，仅在链接中携带专题上下文，阅读记录仍按文章路径保存。
export function chapterLink(book: Manual, post: Post, anchor = '') {
  return readingLink(post.path, book.kind === 'series' ? undefined : book.id, anchor)
}

export function manualLink(book: Manual, q = '') {
  return bookLink(book.id) + (q ? '&q=' + encodeURIComponent(q) : '')
}

export function matchChapter(book: Manual, post: Post, words: string[]) {
  if (!words.length) return true
  const text = [book.title, book.category, book.description, post.title, post.shortTitle, post.series, post.description, ...post.tags]
    .join(' ').toLowerCase()
  const missing = words.filter(word => !text.includes(word))
  if (!missing.length) return true
  return post.sections.flatMap(section => [section, ...section.children])
    .find(section => missing.every(word => section.title.toLowerCase().includes(word)))
}

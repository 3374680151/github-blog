import type { TopicGroup } from './topics'
import { bookLink, buildTree, readingLink, searchText, type Branch, type Handbook, type Post } from '../posts'
import { isStage, rootCourse } from './structure'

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
  unit: string
  parts: Branch[]
}

export function manualsOf(groups: TopicGroup[]): Manual[] {
  return groups.flatMap(group => {
    const { category, color, icon } = group
    const manuals: Manual[] = []
    function add(kind: Manual['kind'], id: string, title: string, chapters: Post[], contents = buildTree(chapters, false)) {
      const parts = contents.children
      const unit = parts.every(part => isStage(part.title)) ? '阶段' : '分组'
      const code = id === rootCourse.id ? 'K8s' : (title.match(/[a-z0-9]+/i)?.[0] ?? title).slice(0, 2).toUpperCase()
      const labels = parts.length ? parts.map(part => part.title.split(' · ').at(-1)) : [...new Set(chapters.map(post => post.tags[0]))]
      const summary = labels.filter(tag => tag && tag !== title && tag !== category).slice(0, 5).join(' · ')
      const description = id === rootCourse.id ? rootCourse.description
        : summary || chapters.slice(0, 3).map(post => post.shortTitle || post.title).join(' · ')
      manuals.push({
        id, title, category, color, icon, chapters, kind, index: indexes[kind], code, description, unit, parts, contents,
        minutes: chapters.reduce((sum, post) => sum + post.minutes, 0),
      })
    }
    for (const book of group.books) add('series', book.id, book.title, book.chapters, book.contents)
    if (group.articles.length) add('articles', group.id + '-articles', category + '独立文章', group.articles)
    for (const entry of group.entries) add('topic', 'topic-' + group.id + '-' + entry.tag, entry.title, entry.posts)
    return manuals
  })
}

export function chapterLink(book: Manual, post: Post, anchor = '') {
  return readingLink(post.path, book.kind === 'series' ? undefined : book.id, anchor)
}

export function manualLink(book: Manual, q = '') {
  return bookLink(book.id) + (q ? '&q=' + encodeURIComponent(q) : '')
}

export function matchChapter(book: Manual, post: Post, words: string[]) {
  if (!words.length) return true
  const text = book.title.toLowerCase() + ' ' + searchText(post)
  const missing = words.filter(word => !text.includes(word))
  if (!missing.length) return true
  return post.sections.flatMap(section => [section, ...section.children])
    .find(section => missing.every(word => section.title.toLowerCase().includes(word)))
}

// 不重排搜索结果，保留完整目录里的序号和锚点。
export function chapterTree(book: Manual, words: string[] = []): Branch {
  if (!words.length) return book.contents
  function filter(node: Branch): Branch {
    const children = node.children.map(filter).filter(child => child.count)
    const rows = node.rows.flatMap(row => {
      const hit = matchChapter(book, row.post, words)
      return hit ? [{ ...row, section: hit === true ? undefined : hit }] : []
    })
    return { ...node, children, rows, count: children.reduce((sum, child) => sum + child.count, rows.length) }
  }
  return filter(book.contents)
}

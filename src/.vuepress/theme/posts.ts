import { computed } from 'vue'
import { useRoutes } from 'vuepress/client'

export interface Heading { title: string; link: string }

export interface Post {
  path: string
  title: string
  shortTitle?: string
  date: string
  minutes: number
  category: string
  tags: string[]
  description: string
  sections: (Heading & { children: Heading[] })[]
  series: string
  chapter: number
}

export function usePosts() {
  const routes = useRoutes()
  return computed(() => Object.values(routes.value)
    .map(route => route.meta.post as Post | undefined)
    .filter((post): post is Post => !!post)
    .sort((a, b) => b.date.localeCompare(a.date) || a.path.localeCompare(b.path)))
}

export const tracks = [
  { name: 'AI 工程', id: 'ai', color: '#8151de', topics: 'Agent · MCP · RAG', title: 'AI Agent 开发' },
  { name: '云原生', id: 'cloud', color: '#216ad5', topics: 'Docker · Kubernetes', title: '云原生实战' },
  { name: 'Go 编程', id: 'go', color: '#027f87', topics: '并发 · 超时 · 错误处理', title: 'Go 语言进阶' },
]

export function categoriesOf(posts: Post[]) {
  const names = new Set(posts.map(post => post.category))
  return [...new Set([...tracks.map(t => t.name), ...names])].filter(name => names.has(name))
}

export const trackOf = (name: string) => tracks.find(track => track.name === name)
export const colorOf = (name: string) => trackOf(name)?.color ?? '#51758c'
export const categoryLink = (name: string) => '/categories/?category=' + encodeURIComponent(name)
export const tagLink = (name: string) => '/categories/?tag=' + encodeURIComponent(name)
export const bookLink = (id: string) => '/handbooks/?book=' + encodeURIComponent(id)
export function readingLink(path: string, collection?: string, anchor = '') {
  return path + (collection ? '?collection=' + encodeURIComponent(collection) : '') + anchor
}

export function tagsOf(posts: Post[]) {
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const name of post.tags) counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  return Array.from(counts, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
}

export const formatDate = (date: string) => date.replaceAll('-', '.')

// 保留中文和字母，避免专栏名中的空格、标点破坏章节返回链接。
const anchorPart = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, char => '_' + char.codePointAt(0) + '_')

export function directoryOf(posts: Post[]) {
  const groups = categoriesOf(posts).map(category => ({
    category,
    track: trackOf(category),
    topics: new Set<string>(),
    series: new Map<string, Post[]>(),
    articles: [] as Post[],
  }))
  const byCategory = new Map(groups.map(group => [group.category, group]))
  for (const post of posts) {
    const group = byCategory.get(post.category)!
    if (!group.track?.topics && group.topics.size < 3) {
      for (const tag of post.tags) {
        if (tag !== post.category) group.topics.add(tag)
        if (group.topics.size === 3) break
      }
    }
    if (!post.chapter) {
      group.articles.push(post)
      continue
    }
    // 兼容早期只标注 chapter 的文章。
    const title = post.series || group.track?.title || post.category
    const chapters = group.series.get(title) ?? []
    chapters.push(post)
    group.series.set(title, chapters)
  }

  return groups.map(({ category, track, series, articles, topics }) => {
    const icon = track?.id ?? 'book'
    const color = colorOf(category)
    const books = Array.from(series, ([title, chapters]) => {
      chapters.sort((a, b) => a.chapter - b.chapter || a.path.localeCompare(b.path))
      const id = title === (track?.title ?? category)
        ? track?.id ?? 'book-' + category.replace(/\s+/g, '-')
        : 'series-' + anchorPart(category) + '-' + anchorPart(title)
      return {
        id, title, category, chapters, icon, color,
        minutes: chapters.reduce((total, post) => total + post.minutes, 0),
      }
    })
    return {
      id: 'category-' + anchorPart(category),
      category, icon, color, books, articles, topics: track?.topics ?? [...topics].join(' · '),
      count: books.reduce((sum, book) => sum + book.chapters.length, 0) + articles.length,
    }
  })
}

export const handbooksOf = (posts: Post[]) => directoryOf(posts).flatMap(group => group.books)
export type DirectoryGroup = ReturnType<typeof directoryOf>[number]
export type Handbook = DirectoryGroup['books'][number]

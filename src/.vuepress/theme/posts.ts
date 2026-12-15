import { computed } from 'vue'
import { useRoutes } from 'vuepress/client'
import { tracks, compareName, orderOf, rootCourse } from './data/structure'
export { tracks }

export interface Heading { title: string; link: string; depth?: number }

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
  filename: string
  folders: string[]
  series: string
  chapter: number
}

export function usePosts() {
  const routes = useRoutes()
  return computed(() => Object.values(routes.value)
    .map(route => route.meta.post as Post | undefined)
    .filter((post): post is Post => !!post)
    .sort((a, b) => b.date.localeCompare(a.date) || compareChapters(a, b)))
}

function fileOrder(post: Post) {
  return post.chapter || (/^(index|readme)$/i.test(post.filename) ? 0 : orderOf(post.filename))
}

function compareChapters(a: Post, b: Post) {
  for (let i = 0; i < Math.min(a.folders.length, b.folders.length); i++) {
    const order = compareName(a.folders[i], b.folders[i])
    if (order) return order
  }
  return a.folders.length - b.folders.length || fileOrder(a) - fileOrder(b)
    || compareName(a.filename, b.filename) || compareName(a.path, b.path)
}

export function searchText(post: Post) {
  return [post.title, post.shortTitle, post.category, post.series, ...post.folders, post.filename, post.description, ...post.tags]
    .join(' ').toLowerCase()
}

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

function bookId(category: string, title: string) {
  if (category === rootCourse.category && title === rootCourse.title) return rootCourse.id
  const track = trackOf(category)
  if (title === (track?.title ?? category)) return track?.id ?? 'book-' + anchorPart(category)
  return 'series-' + anchorPart(category) + '-' + anchorPart(title)
}

export interface ChapterRow { post: Post; number: number; section?: Heading }
export interface Branch {
  id: string
  title: string
  count: number
  rows: ChapterRow[]
  children: Branch[]
}

export function buildTree(chapters: Post[], grouped = true) {
  const root: Branch = { id: 'part', title: '', count: chapters.length, rows: [], children: [] }
  chapters.forEach((post, index) => {
    let node = root
    if (grouped) {
      for (const title of post.folders) {
        let child = node.children.find(item => item.title === title)
        if (!child) {
          child = { title, id: node.id + '-' + (node.children.length + 1), count: 0, rows: [], children: [] }
          node.children.push(child)
        }
        child.count++
        node = child
      }
    }
    node.rows.push({ post, number: index + 1 })
  })
  return root
}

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
    if (group.topics.size < 3) {
      for (const tag of post.tags) {
        if (tag !== post.category) group.topics.add(tag)
        if (group.topics.size === 3) break
      }
    }
    if (!post.series) {
      group.articles.push(post)
      continue
    }
    const title = post.series
    const chapters = group.series.get(title) ?? []
    chapters.push(post)
    group.series.set(title, chapters)
  }

  return groups.map(({ category, track, series, articles, topics }) => {
    const icon = track?.id ?? 'book'
    const color = colorOf(category)
    const books = Array.from(series, ([title, chapters]) => {
      chapters.sort(compareChapters)
      const id = bookId(category, title)
      return {
        id, title, category, chapters, icon, color, contents: buildTree(chapters),
        minutes: chapters.reduce((total, post) => total + post.minutes, 0),
      }
    })
    return {
      id: 'category-' + anchorPart(category),
      category, icon, color, books, articles, topics: [...topics].join(' · '),
      count: books.reduce((sum, book) => sum + book.chapters.length, 0) + articles.length,
    }
  })
}

export type DirectoryGroup = ReturnType<typeof directoryOf>[number]
export type Handbook = DirectoryGroup['books'][number]

import { onMounted, shallowRef } from 'vue'
import { withBase } from 'vuepress/client'
import { readingLink, type Post, type Heading } from '../posts'
import type { ReadingPreferences } from './useArticleSettings'

export type Resume = { post: Post; section?: Heading; to: string; progress?: number }

type Library = {
  saved: string[]
  finished: string[]
  last: { path: string; anchor: string; collection?: string; progress?: number }[]
  font: number
  wrap: boolean
  articles: Record<string, Partial<ReadingPreferences> | undefined>
}

const key = 'codeseed:reader:' + withBase('/')
const library = shallowRef<Library>({ saved: [], finished: [], last: [], font: 17, wrap: false, articles: {} })
let initialized = false
const notice = shallowRef('')
let noticeTimer: ReturnType<typeof setTimeout>

function update(changes: Partial<Library>) {
  library.value = { ...library.value, ...changes }
  try { localStorage.setItem(key, JSON.stringify(library.value)) } catch { /* 无存储权限时保留本次会话的设置 */ }
}

function toggle(field: 'saved' | 'finished', path: string) {
  const paths = library.value[field]
  const remove = paths.includes(path)
  update({ [field]: remove ? paths.filter(item => item !== path) : [path, ...paths] })
  notice.value = field === 'saved'
    ? (remove ? '已取消收藏' : '已收藏文章')
    : (remove ? '已标为未读' : '已标为已读')
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = '' }, 1500)
}

function remember(path: string, anchor: string, collection: string | undefined, progress: number) {
  const last = library.value.last
  const current = last[0]
  if (current?.path === path && current.anchor === anchor && current.collection === collection && current.progress === progress) return
  update({ last: [{ path, anchor, collection, progress }, ...last.filter(item => item.path !== path)].slice(0, 50) })
}

function resume(posts: Post[]): Resume | undefined {
  for (const item of library.value.last) {
    const post = posts.find(post => post.path === item.path)
    if (post && !library.value.finished.includes(item.path)) {
      const section = post.sections.flatMap(section => [section, ...section.children]).find(section => section.link === item.anchor)
      return { post, section, progress: item.progress, to: readingLink(item.path, item.collection, section?.link) }
    }
  }
}

export function useLibrary() {
  onMounted(() => {
    if (initialized) return
    initialized = true
    try {
      const value = JSON.parse(localStorage.getItem(key) || 'null')
      if (value && ['saved', 'finished', 'last'].every(field => Array.isArray(value[field]))) {
        library.value = { ...library.value, ...value }
      }
    } catch { /* 损坏的记录不影响页面阅读 */ }
  })
  return { library, notice, update, toggle, remember, resume }
}

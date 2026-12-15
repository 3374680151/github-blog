import { onMounted, onUnmounted, shallowRef, type Ref } from 'vue'
import { useRoute } from 'vuepress/client'
import type { Post } from '../posts'
import { useLibrary } from './useLibrary'

export function useReading(post: Post | undefined, prose: Ref<HTMLElement | null>, collection: Ref<string | undefined>) {
  const { remember } = useLibrary()
  const route = useRoute()
  const active = shallowRef('')
  const progress = shallowRef(0)
  let frame = 0
  let observer: ResizeObserver | undefined

  function measure() {
    frame = 0
    if (!prose.value) return
    const { scrollY, innerHeight } = window
    const end = prose.value.getBoundingClientRect().bottom + scrollY
    const travel = Math.max(1, end - innerHeight)
    progress.value = Math.max(0, Math.min(100, Math.round(scrollY / travel * 100)))
    const headings = prose.value.querySelectorAll('h2[id], h3[id]')
    const margin = headings.length ? parseFloat(getComputedStyle(headings[0]).scrollMarginTop) : 0
    let anchor = ''
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top > margin + 22) break
      anchor = '#' + heading.id
    }
    // 短页面里多个锚点会落在同一滚动位置，优先选中点击的可见标题。
    if (headings.length && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      const target = [...headings].find(el => '#' + el.id === route.hash)
      if (target && target.getBoundingClientRect().top >= margin - 2) anchor = '#' + target.id
      else if (scrollY > 0) anchor = '#' + headings[headings.length - 1].id
    }
    active.value = anchor || (headings.length ? '#' + headings[0].id : '')
    if (post) remember(post.path, anchor, collection.value)
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure)
  }
  onMounted(() => {
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)
    observer = new ResizeObserver(schedule)
    if (prose.value) observer.observe(prose.value)
  })
  onUnmounted(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    window.removeEventListener('hashchange', schedule)
    observer?.disconnect()
    cancelAnimationFrame(frame)
  })
  return { active, progress }
}

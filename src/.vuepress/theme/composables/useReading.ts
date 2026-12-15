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
  let headings: HTMLElement[] = []
  let margin = 0

  function refresh() {
    headings = Array.from(prose.value?.querySelectorAll<HTMLElement>('h2[id], h3[id], h4[id], h5[id], h6[id]') ?? [])
    margin = headings.length ? parseFloat(getComputedStyle(headings[0]).scrollMarginTop) || 0 : 0
    schedule()
  }

  function measure() {
    frame = 0
    if (!prose.value) return
    const { scrollY, innerHeight } = window
    const end = prose.value.getBoundingClientRect().bottom + scrollY
    const travel = Math.max(1, end - innerHeight)
    progress.value = Math.max(0, Math.min(100, Math.round(scrollY / travel * 100)))
    // 长文只在排版变化时重新找标题，滚动时用二分查找定位当前小节。
    let low = 0
    let high = headings.length
    while (low < high) {
      const mid = (low + high) >>> 1
      if (headings[mid].getBoundingClientRect().top <= margin + 22) low = mid + 1
      else high = mid
    }
    let anchor = low ? '#' + headings[low - 1].id : ''
    // 短页面里多个锚点会落在同一滚动位置，优先选中点击的可见标题。
    if (headings.length && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      const target = headings.find(el => '#' + el.id === route.hash)
      if (target && target.getBoundingClientRect().top >= margin - 2) anchor = '#' + target.id
      else if (scrollY > 0) anchor = '#' + headings[headings.length - 1].id
    }
    active.value = anchor || (headings.length ? '#' + headings[0].id : '')
    if (post) remember(post.path, anchor, collection.value, progress.value)
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure)
  }
  onMounted(() => {
    refresh()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', refresh)
    window.addEventListener('hashchange', schedule)
    observer = new ResizeObserver(refresh)
    if (prose.value) observer.observe(prose.value)
  })
  onUnmounted(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', refresh)
    window.removeEventListener('hashchange', schedule)
    observer?.disconnect()
    cancelAnimationFrame(frame)
  })
  return { active, progress }
}

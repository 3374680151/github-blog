<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef } from 'vue'
import { ArrowUp } from '@lucide/vue'

const props = defineProps<{ reading?: number }>()
const visible = shallowRef(false)
const progress = shallowRef(0)
const lift = shallowRef(0)
let observer: ResizeObserver | undefined
let footer: HTMLElement | null = null
let previous = 0

function measure() {
  const { scrollY, innerHeight, innerWidth } = window
  const distance = document.documentElement.scrollHeight - innerHeight
  const remaining = Math.max(0, distance - scrollY)
  const mobile = innerWidth <= 720
  // 窄屏向下读时让出正文，回滚或到文末时再显示。
  const show = !mobile || scrollY < previous || (scrollY === previous && visible.value) || remaining < 2
  previous = scrollY
  lift.value = Math.max(0, (footer?.offsetHeight ?? 0) - remaining)
  visible.value = show && scrollY > 120 && distance > innerHeight / 2 && (innerWidth <= 550 || !lift.value)
  if (props.reading !== undefined) return
  progress.value = Math.min(100, Math.max(0, 100 * scrollY / Math.max(1, distance)))
}
function toTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' })
}
onMounted(() => {
  footer = document.querySelector('footer.shell')
  measure()
  window.addEventListener('scroll', measure, { passive: true })
  observer = new ResizeObserver(measure)
  observer.observe(document.body)
  window.addEventListener('resize', measure)
})
onUnmounted(() => {
  observer?.disconnect()
  window.removeEventListener('scroll', measure)
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <Transition name="ring">
    <button v-if="visible" class="scroll-ring" type="button" aria-label="回到顶部"
      :style="{ marginBottom: lift + 'px' }"
      :title="`已浏览 ${Math.round(reading ?? progress)}% · 回到顶部`" @click="toTop">
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke-width="2" aria-hidden="true">
        <circle cx="22" cy="22" r="20.5" stroke="var(--line)" />
        <circle cx="22" cy="22" r="20.5" stroke="currentColor" stroke-linecap="round"
          pathLength="100" stroke-dasharray="100" :stroke-dashoffset="100 - (reading ?? progress)" />
      </svg>
      <ArrowUp :size="19" aria-hidden="true" />
    </button>
  </Transition>
</template>

<style scoped>
.scroll-ring {
  position: fixed; right: clamp(12px, 2vw, 32px); bottom: calc(20px + env(safe-area-inset-bottom)); z-index: 6;
  display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%;
  color: var(--accent); background: var(--panel); box-shadow: 0 4px 18px #081c4326;
  transition: opacity .18s, translate .2s, scale .16s;
}
.scroll-ring svg:first-child { position: absolute; rotate: -90deg; }
.scroll-ring svg:last-child { transition: translate .18s; }
.scroll-ring:hover svg:last-child { translate: 0 -2px; }
.ring-enter-from, .ring-leave-to { opacity: 0; translate: 0 8px; }
@media (max-width: 720px) {
  .scroll-ring { right: 10px; bottom: calc(12px + env(safe-area-inset-bottom)); }
  html:has(input:focus, textarea:focus) .scroll-ring { display: none; }
}
</style>

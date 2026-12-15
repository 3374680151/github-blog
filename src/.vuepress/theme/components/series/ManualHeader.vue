<script setup lang="ts">
import { onUnmounted, shallowRef } from 'vue'
import { RouteLink, useSiteData } from 'vuepress/client'
import { bookLink, formatDate, type Post } from '../../posts'
import type { Manual } from '../../data/manuals'

defineProps<{ book: Manual; title: string; post?: Post; meta: boolean }>()
const site = useSiteData()
const copied = shallowRef(false)
const fallback = shallowRef('')
let timer: ReturnType<typeof setTimeout>
onUnmounted(() => clearTimeout(timer))

async function share() {
  const url = location.href.split('#')[0]
  try {
    await navigator.clipboard.writeText(url)
    copied.value = true
    fallback.value = ''
    clearTimeout(timer)
    timer = setTimeout(() => { copied.value = false }, 1800)
  } catch { fallback.value = url }
}
</script>

<template>
  <header>
    <nav aria-label="阅读路径">
      <RouteLink to="/">首页</RouteLink><span>/</span>
      <RouteLink :to="book.index.path">{{ book.index.title }}</RouteLink><span>/</span>
      <RouteLink v-if="post" :to="bookLink(book.id)">{{ book.title }}</RouteLink>
      <span v-else aria-current="page">{{ book.title }}</span>
    </nav>
    <div class="eyebrow">{{ book.kind === 'series' && post?.folders.length ? post.folders.join(' / ') : book.category }}</div>
    <h1>{{ title }}</h1>
    <div v-if="meta" class="byline">
      <RouteLink to="/about/" class="author">{{ site.title }}</RouteLink>
      <span v-if="!post && book.parts.length">{{ book.parts.length }} 个{{ book.unit }}</span>
      <time v-if="post?.date" :datetime="post.date">{{ formatDate(post.date) }}</time>
      <span>{{ post ? '约' : '共约' }} {{ post?.minutes ?? book.minutes }} 分钟</span>
      <button aria-live="polite" @click="share">{{ copied ? '已复制' : '复制链接' }}</button>
    </div>
    <input v-if="fallback" aria-label="手动复制文章链接" :value="fallback" readonly
      @focus="($event.target as HTMLInputElement).select()" />
  </header>
</template>

<style scoped lang="scss">
header {
  position: relative; isolation: isolate;
  margin-inline: calc(-1 * var(--inset)); padding: 22px var(--inset) 16px;
  border-radius: var(--radius) var(--radius) 0 0;
  border-bottom: 1px solid var(--line);
  background:
    radial-gradient(ellipse 46% 105% at 80% 0, color-mix(in srgb, var(--mist) 26%, transparent), transparent),
    linear-gradient(115deg, var(--sheet), var(--selected) 68%, color-mix(in srgb, var(--twilight) 18%, var(--sheet)));
  &::before {
    content: ''; position: absolute; pointer-events: none; z-index: -1;
    inset: 0; border-radius: inherit;
    background: radial-gradient(color-mix(in srgb, var(--sun) 34%, transparent) .85px, transparent 1px) center / 16px 16px;
    mask-image: linear-gradient(105deg, transparent 33%, black);
  }
}
.wide header, .focus header { border-radius: 0; }
nav, .byline { display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--muted); flex-wrap: wrap; }
nav > span:not([aria-current]) { opacity: .58; }
a:hover, button:hover { color: var(--accent); }
.eyebrow { font: inherit; font-size: 13px; font-weight: 550; text-transform: none; color: var(--accent); margin: 24px 0 10px; letter-spacing: .035em; }
h1 { font-size: clamp(28px, 2.3vw, 35px); line-height: 1.4; letter-spacing: -.035em; text-wrap: balance; }
.byline { margin-top: 16px; gap: 8px 18px; font-size: 13px; }
.author { font-weight: 600; color: var(--ink); }
button { min-height: 34px; margin-left: auto; font-size: 13px; }
input { width: 100%; border: 1px solid var(--line); background: var(--panel); font-size: 14px; padding: 6px; }
@media(max-width: 720px) {
  .eyebrow { margin: 16px 0 12px; }
  h1 { font-size: clamp(24px, 6.8vw, 29px); }
  .byline { gap: 4px 10px; margin-top: 15px; }
  nav, .byline { font-size: 13px; }
  button { min-height: 44px; }
  header { padding-block: 16px 10px; }
  time { display: none; }
}
</style>

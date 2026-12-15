<script setup lang="ts">
import { onUnmounted, shallowRef } from 'vue'
import { RouteLink, useSiteData } from 'vuepress/client'
import { ArrowUpRight, Check } from '@lucide/vue'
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
      <RouteLink to="/about/" class="author"><span aria-hidden="true">{{ site.title[0] }}</span>{{ site.title }}</RouteLink>
      <span v-if="!post && book.parts.length">{{ book.parts.length }} 个{{ book.unit }}</span>
      <time v-if="post?.date" :datetime="post.date">{{ formatDate(post.date) }}</time>
      <span>{{ post ? '约' : '共约' }} {{ post?.minutes ?? book.minutes }} 分钟</span>
      <button @click="share">
        <span aria-live="polite">{{ copied ? '已复制' : '复制链接' }}</span>
        <Check v-if="copied" :size="14" /><ArrowUpRight v-else :size="14" />
      </button>
    </div>
    <input v-if="fallback" aria-label="手动复制文章链接" :value="fallback" readonly
      @focus="($event.target as HTMLInputElement).select()" />
  </header>
</template>

<style scoped lang="scss">
header { border-bottom: 1px solid var(--line); padding-bottom: 17px; }
nav, .byline, .author, button { display: flex; align-items: center; }
nav, .byline { gap: 10px; font-size: 14px; color: var(--muted); flex-wrap: wrap; }
nav > span:not([aria-current]) { opacity: .58; }
a:hover, button:hover { color: var(--accent); }
.eyebrow { font: inherit; font-size: 13px; font-weight: 550; text-transform: none; color: var(--accent); margin: 24px 0 10px; letter-spacing: .035em; }
h1 { font-size: clamp(28px, 2.3vw, 35px); line-height: 1.4; letter-spacing: -.035em; text-wrap: balance; }
.byline { margin-top: 16px; gap: 8px 18px; font-size: 13px; }
.author { font-weight: 600; gap: 10px; color: var(--ink); }
.author span { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 9px; background: var(--selected); color: var(--accent); font: 550 16px system-ui; }
button { min-height: 34px; margin-left: auto; gap: 4px; font-size: 13px; }
input { width: 100%; border: 1px solid var(--line); background: var(--panel); font-size: 14px; padding: 6px; }
@media(max-width: 720px) {
  .eyebrow { margin: 31px 0 16px; }
  h1 { font-size: clamp(24px, 6.8vw, 29px); }
  .byline { gap: 5px 13px; margin-top: 15px; }
  nav, .byline { font-size: 13px; }
  button { min-height: 44px; }
  header { padding-bottom: 13px; }
  time { display: none; }
}
</style>

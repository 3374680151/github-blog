<script setup lang="ts">
import { RouteLink } from 'vuepress/client'
import { ArrowRight, ArrowUpRight, BookOpen } from '@lucide/vue'
import { bookLink, type Handbook } from '../../posts'
import { topicsLink } from '../../data/topics'
import type { Resume } from '../../composables/useLibrary'
import TopicArt from '../TopicArt.vue'

defineProps<{
  category: string
  books: Handbook[]
  recent?: Resume
  tags: { name: string; count: number }[]
  tag: string
}>()
defineEmits<{ select: [name: string] }>()
</script>

<template>
  <aside>
    <RouteLink v-if="recent" class="resume" :to="recent.to">
      <strong>继续阅读 <ArrowRight :size="16" /></strong>
      {{ recent.post.shortTitle || recent.post.title }}
      <small v-if="recent.section">{{ recent.section.title }}</small>
      <div v-if="recent.progress" class="progress">
        <progress :value="recent.progress" max="100" aria-label="阅读进度" />{{ recent.progress }}%
      </div>
    </RouteLink>
    <RouteLink v-for="book in books" :key="book.id" :to="bookLink(book.id)" class="book" :style="{ '--tone': book.color }">
      <TopicArt :icon="book.icon" />
      <span><BookOpen :size="17" />{{ book.category }} · {{ book.chapters.length }} 章</span>
      <strong>{{ book.title }}</strong>
      <span>查看目录 <ArrowRight :size="15" /></span>
    </RouteLink>
    <section v-if="tags.length">
      <h2>按主题浏览
        <RouteLink :to="category ? topicsLink(category) : '/topics/'">专题速查 <ArrowUpRight :size="15" /></RouteLink>
      </h2>
      <button v-for="item in tags" :key="item.name" :aria-pressed="tag === item.name" @click="$emit('select', item.name)">
        {{ item.name }}<small>{{ item.count }} 篇</small>
      </button>
    </section>
  </aside>
</template>

<style scoped lang="scss">
aside {
  position: sticky; top: calc(var(--bar) + 24px); overflow: auto; max-height: calc(100dvh - var(--bar) - 44px);
  scrollbar-width: thin; overflow-wrap: anywhere; padding: 6px 0; display: grid; gap: 18px;
}
h2, h2 a, .book span, button, .resume strong, .progress { display: flex; align-items: center; }
.resume { display: block; font-size: 15px; background: var(--tint); border-radius: 14px; padding: 16px 20px; }
.resume strong { justify-content: space-between; font-size: 13px; color: var(--accent); margin-bottom: 6px; }
.resume small { display: block; color: var(--muted); margin-top: 4px; }
.progress { gap: 12px; font-size: 12px; margin-top: 8px; color: var(--accent); }
progress { height: 5px; flex: 1; accent-color: var(--accent); }
.book {
  display: block; position: relative; isolation: isolate; overflow: hidden; border-radius: 14px; padding: 22px;
  background: linear-gradient(120deg, color-mix(in srgb, var(--tone) 5%, var(--panel)), color-mix(in srgb, var(--tone) 15%, var(--panel)));
  border: 1px solid color-mix(in srgb, var(--tone) 15%, var(--panel));
  .art {
    position: absolute; z-index: -1; width: 75%; height: auto; right: -11.5%; top: 50%; transform: translateY(-50%);
    mask-image: linear-gradient(to right, transparent, #000 32%); background: transparent; transition: transform .2s;
  }
  &:hover { border-color: var(--sun); }
  &:hover .art { transform: translateY(-50%) scale(1.04); }
  span { gap: 7px; font-size: 13px; color: var(--muted); }
  span:last-child { color: var(--accent); font-weight: 550; }
  strong { display: block; font-size: 21px; line-height: 1.38; font-weight: 660; letter-spacing: -.4px; margin: 14px 0 19px; width: 54%; text-wrap: balance; }
}
section { margin-top: 12px; }
h2 { justify-content: space-between; font-size: 17px; font-weight: 620; margin-bottom: 7px; }
h2 a { gap: 3px; font-size: 13px; font-weight: 420; color: var(--muted); }
button {
  width: 100%; gap: 12px; padding-inline: 10px; font-size: 14px; text-align: left; min-height: 42px; border-radius: 8px;
  color: color-mix(in srgb, var(--ink) 60%, var(--muted));
  small { margin-left: auto; color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; white-space: nowrap; }
}
button:hover { background: var(--tint); }
button[aria-pressed=true] { font-weight: 600; background: var(--selected); }
button:hover, button[aria-pressed=true], h2 a:hover, .resume:hover { color: var(--accent); }
button:is(:hover, [aria-pressed=true]) small { color: inherit; }
@media(max-width: 1000px) {
  aside { display: none; }
}
</style>

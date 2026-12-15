<script setup lang="ts">
import { RouteLink } from 'vuepress/client'
import { ArrowRight, ChevronRight } from '@lucide/vue'
import { bookLink, type Handbook } from '../../posts'
import { topicsLink } from '../../data/topics'
import type { Resume } from '../../composables/useLibrary'
import TrackIcon from '../TrackIcon.vue'

defineProps<{
  category: string
  books: Handbook[]
  recent?: Resume
  tags: { name: string; count: number }[]
  tag: string
  showTags: boolean
}>()
defineEmits<{ select: [name: string] }>()
</script>

<template>
  <aside>
    <RouteLink v-if="recent" class="resume" :to="recent.to">
      <strong>继续阅读 <ArrowRight :size="16" /></strong>
      {{ recent.post.title }}
      <small v-if="recent.section">{{ recent.section.title }}</small>
    </RouteLink>
    <section v-if="books.length" class="books">
      <h2>技术手册<RouteLink to="/handbooks/">全部手册 <ArrowRight :size="14" /></RouteLink></h2>
      <RouteLink v-for="book in books" :key="book.id" :to="bookLink(book.id)" class="book" :style="{ '--tone': book.color }">
        <span><TrackIcon :id="book.icon" :size="18" /></span>{{ book.title }}
        <small>{{ book.chapters.length }} 章</small><ChevronRight :size="15" />
      </RouteLink>
    </section>
    <section v-if="tags.length" id="tag-panel" :class="{ visible: showTags }">
      <h2>技术标签
        <RouteLink :to="category ? topicsLink(category) : '/topics/'">
          专题速查 <ArrowRight :size="14" />
        </RouteLink>
      </h2>
      <div class="tags">
        <button v-for="item in tags" :key="item.name" :aria-pressed="tag === item.name" @click="$emit('select', item.name)">
          {{ item.name }}<small v-if="item.count > 1">{{ item.count }}</small>
        </button>
      </div>
    </section>
  </aside>
</template>

<style scoped lang="scss">
aside { position: sticky; top: calc(var(--bar) + 24px); overflow: auto; max-height: calc(100dvh - var(--bar) - 44px); scrollbar-width: thin; overflow-wrap: anywhere; }
h2, h2 a, .book, .resume strong { display: flex; align-items: center; }
h2 { justify-content: space-between; font-size: 17px; margin-bottom: 13px; }
h2 a { gap: 5px; font-size: 13px; font-weight: 450; color: var(--muted); }
.books { padding: 10px 0 22px; }
.books + section { border-top: 1px solid var(--line); padding-top: 24px; }
.book { gap: 10px; font-size: 15px; min-height: 50px; font-weight: 520; }
.book small { margin-left: auto; font-size: 13px; font-weight: 400; white-space: nowrap; }
.book small,.book > svg { color: var(--muted); }
.book span {
  color: color-mix(in srgb, var(--tone) 74%, var(--ink)); background: color-mix(in srgb, var(--tone) 11%, var(--panel));
  display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 9px;
}
.resume { display: block; font-size: 15px; margin: 8px 0 18px; background: var(--tint); border-radius: 12px; padding: 16px 18px; }
.resume strong { justify-content: space-between; font-size: 13px; color: var(--accent); margin-bottom: 6px; }
.resume small { display: block; color: var(--muted); margin-top: 4px; }
.tags { display: flex; gap: 8px; flex-wrap: wrap; }
.tags button {
  display: inline-flex; gap: 6px; align-items: center; padding: 6px 11px;
  color: var(--muted); font-size: 13px; background: var(--tint); border-radius: 7px;
  small { font: 12px var(--mono); }
}
.tags button:hover, .tags button[aria-pressed=true] { background: var(--selected); color: var(--accent); }
a:hover { color: var(--accent); }
@media (max-width: 1000px) {
  aside { position: static; max-height: none; display: contents; }
  .books, .resume, section:not(.visible) { display: none; }
  .books + section { padding-block: 14px; border: 0; }
  .tags button { min-height: 38px; }
  h2 { font-size: 14px; margin-bottom: 8px; }
}
</style>

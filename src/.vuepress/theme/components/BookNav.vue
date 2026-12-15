<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { ArrowLeft, Check, ChevronRight } from '@lucide/vue'
import { bookLink } from '../posts'
import { chapterLink, manualTitle, type Manual } from '../data/manuals'
import { useLibrary } from '../composables/useLibrary'

const props = defineProps<{ book: Manual; path?: string }>()
defineEmits<{ navigate: [] }>()
const { library } = useLibrary()
const finished = computed(() => props.book.chapters.filter(ch => library.value.finished.includes(ch.path)).length)
</script>

<template>
  <nav aria-label="手册章节" class="book-nav">
    <RouteLink class="back" :to="book.index.path" @click="$emit('navigate')"><ArrowLeft :size="15" />{{ book.index.back }}</RouteLink>
    <RouteLink class="title" :to="bookLink(book.id)" @click="$emit('navigate')">{{ book.title }}</RouteLink>
    <p>{{ book.chapters.length }} 篇文章 · 已读 {{ finished }} 篇</p>
    <details open>
      <summary><ChevronRight :size="14" />{{ book.kind === 'series' ? '总览与章节' : '总览与文章' }}</summary>
      <RouteLink :to="bookLink(book.id)" :aria-current="!path ? 'page' : undefined" @click="$emit('navigate')">
        {{ book.kind === 'series' ? manualTitle(book) : '全部文章' }}
      </RouteLink>
      <RouteLink v-for="(chapter, i) in book.chapters" :key="chapter.path" :to="chapterLink(book, chapter)" :title="chapter.title"
        :aria-current="path === chapter.path ? 'page' : undefined" @click="$emit('navigate')">
        <span>{{ book.kind === 'series' ? '第 ' + (i + 1) + ' 章 · ' : '' }}{{ chapter.shortTitle || chapter.title }}</span>
        <Check v-if="library.finished.includes(chapter.path)" :size="14" aria-label="已读" />
      </RouteLink>
    </details>
  </nav>
</template>

<style scoped lang="scss">
.book-nav { color: var(--muted); font-size: 14.5px; overflow-wrap: anywhere; }
a, summary { display: flex; align-items: center; gap: 7px; }
.back { min-height: 25px; margin-bottom: 24px; }
.title { font-size: 18px; font-weight: 650; color: var(--ink); line-height: 1.45; }
p { margin: 10px 0 26px; font-size: 13px; }
summary { color: var(--ink); font-weight: 600; min-height: 40px; list-style: none; cursor: pointer; }
summary::-webkit-details-marker { display: none; }
details[open] summary svg { transform: rotate(90deg); }
details a {
  padding: 9px 10px; margin: 2px 0; align-items: baseline;
  border-left: 2px solid transparent; border-radius: 0 7px 7px 0; line-height: 1.7;
}
a:hover, summary:hover, details a svg { color: var(--accent); }
details a:hover { background: var(--tint); }
details a[aria-current] {
  border-color: var(--accent); color: var(--accent); font-weight: 550;
  background: color-mix(in srgb, var(--accent) 9%, var(--paper));
}
@media(max-width: 1060px) { a, summary { min-height: 44px; } .back { margin-bottom: 10px; } }
</style>

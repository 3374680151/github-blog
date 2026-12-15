<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { ArrowLeft } from '@lucide/vue'
import { bookLink } from '../posts'
import type { Manual } from '../data/manuals'
import { useLibrary } from '../composables/useLibrary'
import ChapterBranch from './series/ChapterBranch.vue'

const props = defineProps<{ book: Manual; path?: string }>()
defineEmits<{ navigate: [] }>()
const { library } = useLibrary()
const current = computed(() => props.book.chapters.find(post => post.path === props.path))
const finished = computed(() => props.book.chapters.filter(ch => library.value.finished.includes(ch.path)).length)
</script>

<template>
  <nav aria-label="手册章节" class="book-nav">
    <RouteLink class="back" :to="book.index.path" @click="$emit('navigate')"><ArrowLeft :size="15" />{{ book.index.back }}</RouteLink>
    <RouteLink class="title" :to="bookLink(book.id)" :aria-current="!path ? 'page' : undefined" @click="$emit('navigate')">{{ book.title }}</RouteLink>
    <p>{{ book.chapters.length }} 篇文章 · 已读 {{ finished }} 篇</p>
    <RouteLink v-if="path" class="overview" :to="bookLink(book.id)" @click="$emit('navigate')">查看全部目录</RouteLink>
    <ChapterBranch sidebar :tree="book.contents" :book="book" :current="current" @navigate="$emit('navigate')" />
  </nav>
</template>

<style scoped>
.book-nav { color: var(--muted); font-size: 14px; overflow-wrap: anywhere; }
a { display: flex; align-items: center; gap: 7px; }
.back { min-height: 25px; margin-bottom: 24px; }
.title { font-size: 18px; font-weight: 650; color: var(--ink); line-height: 1.45; }
p { margin: 10px 0 14px; padding-bottom: 16px; border-bottom: 1px solid var(--line); font-size: 13px; }
a:hover, .overview { color: var(--accent); }
.overview { min-height: 36px; }
@media(max-width: 1060px) { a, .overview { min-height: 44px; } .back { margin-bottom: 10px; } }
</style>

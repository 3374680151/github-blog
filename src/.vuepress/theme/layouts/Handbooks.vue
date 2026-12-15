<script setup lang="ts">
import { computed, onMounted, shallowRef, watch } from 'vue'
import { useRoute, useRouter, withoutScrollRestoration } from 'vuepress/client'
import { Search, SearchX } from '@lucide/vue'
import type { TopicGroup } from '../data/topics'
import { manualsOf, matchChapter } from '../data/manuals'
import PageHeading from '../components/PageHeading.vue'
import ManualCard from '../components/series/ManualCard.vue'
import ManualOverview from '../components/series/ManualOverview.vue'

const props = defineProps<{ groups: TopicGroup[] }>()
const route = useRoute()
const router = useRouter()
const mounted = shallowRef(false)
onMounted(() => { mounted.value = true })
const manuals = computed(() => manualsOf(props.groups))
const selected = computed(() => mounted.value ? String(route.query.book || route.hash.slice(1)) : '')
const book = computed(() => manuals.value.find(item => item.id === selected.value))
// 旧的 #ai 链接先转成 ?book=ai，避免页内目录挤掉手册标识。
watch(book, current => {
  if (current && !route.query.book) {
    router.replace(withoutScrollRestoration({ path: route.path, query: { ...route.query, book: current.id } }))
  }
})
// 专题和独立文章仍可从原链接访问，手册列表只收录按章节编排的系列。
const books = computed(() => manuals.value.filter(item => item.kind === 'series'))
const query = computed(() => mounted.value ? String(route.query.q ?? '') : '')
const words = computed(() => query.value.trim().toLowerCase().split(/\s+/).filter(Boolean))
const visible = computed(() => words.value.length
  ? books.value.filter(item => item.chapters.some(post => matchChapter(item, post, words.value)))
  : books.value)
const summary = computed(() => {
  if (words.value.length) return '找到 ' + visible.value.length + ' 本手册'
  const count = books.value.reduce((sum, item) => sum + item.chapters.length, 0)
  return '共 ' + books.value.length + ' 本手册 · ' + count + ' 篇文章'
})

function setQuery(term: string) {
  router.replace(withoutScrollRestoration({
    path: route.path,
    query: { q: term || undefined, book: book.value?.id },
  }))
}
function search(event: Event) {
  if (!(event as InputEvent).isComposing) setQuery((event.target as HTMLInputElement).value)
}
</script>

<template>
  <ManualOverview v-if="book" :key="book.id" :book="book" :manuals="book.kind === 'series' ? books : manuals"
    :query="query" :words="words" @clear="setQuery('')" />
  <div v-else class="library">
    <PageHeading :subtitle="summary">
      <label>
        <Search :size="17" />
        <input type="search" aria-label="搜索手册、章节或小节" placeholder="搜索手册、章节或小节"
          :value="query" @input="search" @compositionend="search" />
      </label>
    </PageHeading>
    <section v-if="visible.length" aria-label="全部手册" class="grid" :class="{ single: books.length === 1 && !words.length }">
      <ManualCard v-for="item in visible" :key="item.id" :book="item" :query="query.trim()" :preview="books.length === 1 && !words.length" />
    </section>
    <div v-else role="status" class="empty">
      <SearchX :size="25" />{{ books.length ? '没有找到匹配的手册' : '还没有发布手册' }}
      <button v-if="books.length" @click="setQuery('')">查看全部手册</button>
    </div>
  </div>
</template>

<style scoped lang="scss">
label {
  display: flex; align-items: center; gap: 8px; width: 300px; min-height: 44px; padding: 0 14px;
  color: var(--muted); background: var(--tint); border-radius: 10px; font-size: 14px;
}
label:focus-within { outline: 2px solid var(--sun); }
input { width: 100%; min-width: 0; color: var(--ink); outline: none; background: none; border: none; }
input::placeholder { color: var(--muted); }
.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.grid.single { grid-template-columns: minmax(0, 1fr); }
.empty { display: grid; justify-items: center; gap: 12px; color: var(--muted); padding: 64px 0; }
.empty button { min-height: 44px; color: var(--accent); }
@media(max-width: 1050px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; } }
@media(max-width: 760px) {
  label { width: 100%; }
  input { font-size: 16px; }
  input::placeholder { font-size: 14px; }
}
@media(max-width: 670px) { .grid { grid-template-columns: minmax(0, 1fr); gap: 12px; } }
</style>

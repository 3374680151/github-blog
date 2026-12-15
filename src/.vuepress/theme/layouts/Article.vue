<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'
import { Content, RouteLink, useRoute } from 'vuepress/client'
import { ArrowLeft, ArrowRight, Check, CircleCheck } from '@lucide/vue'
import { bookLink, tagLink, type Post } from '../posts'
import type { TopicGroup } from '../data/topics'
import { chapterLink, manualsOf } from '../data/manuals'
import ManualReader from '../components/series/ManualReader.vue'
import { useLibrary } from '../composables/useLibrary'

const props = defineProps<{ post: Post; groups: TopicGroup[] }>()
const { library, toggle } = useLibrary()
const route = useRoute()
const ready = shallowRef(false)
onMounted(() => { ready.value = true })
const book = computed(() => {
  const collections = manualsOf(props.groups.filter(item => item.category === props.post.category))
    .filter(item => item.chapters.some(ch => ch.path === props.post.path))
  const selected = ready.value && collections.find(item => item.id === route.query.collection)
  return selected || collections[0]
})
const series = computed(() => book.value.chapters)
const index = computed(() => series.value.findIndex(p => p.path === props.post.path))
const previous = computed(() => series.value[index.value - 1])
const next = computed(() => series.value[index.value + 1])
const done = computed(() => library.value.finished.includes(props.post.path))
const title = computed(() => book.value.kind === 'series' && !props.post.folders.length
  ? `第 ${index.value + 1} 章 · ${props.post.title}`
  : props.post.title)
</script>

<template>
  <ManualReader :book="book" :title="title" :post="post" :sections="post.sections">
    <Content />
    <template #bottom="{ navigation }">
      <div class="end">
        <RouteLink v-for="name in post.tags" :key="name" class="tag" :to="tagLink(name)"># {{ name }}</RouteLink>
        <button :aria-pressed="done" @click="toggle('finished', post.path)">
          <Check v-if="done" :size="17" /><CircleCheck v-else :size="17" />
          {{ done ? '已读 · 撤销' : '标记已读' }}
        </button>
      </div>
      <nav v-if="navigation" class="adjacent" aria-label="相邻文章">
        <RouteLink v-if="previous" :to="chapterLink(book, previous)">
          <small><ArrowLeft :size="15" />{{ book.kind === 'series' ? '上一章' : '上一篇' }}</small>{{ previous.shortTitle || previous.title }}
        </RouteLink>
        <RouteLink v-else :to="bookLink(book.id)">
          <small><ArrowLeft :size="15" />返回总览</small>{{ book.title }}
        </RouteLink>
        <RouteLink v-if="next" :to="chapterLink(book, next)" class="next">
          <small>{{ book.kind === 'series' ? '下一章' : '下一篇' }}<ArrowRight :size="15" /></small>{{ next.shortTitle || next.title }}
        </RouteLink>
        <RouteLink v-else-if="previous" class="next" :to="bookLink(book.id)">
          <small>{{ book.kind === 'series' ? '已到最后一章' : '已到最后一篇' }} <Check :size="15" /></small>返回《{{ book.title }}》
        </RouteLink>
      </nav>
    </template>
  </ManualReader>
</template>

<style scoped lang="scss">
.end, .end button, .adjacent small { display: flex; align-items: center; }
.end { flex-wrap: wrap; gap: 10px; margin: 36px 0 28px; }
.end button {
  color: var(--accent); font-size: 14px; font-weight: 550; margin-left: auto;
  border: 1px solid var(--line); padding: 8px 14px; border-radius: 24px; gap: 7px;
  &:hover, &[aria-pressed=true] { background: var(--selected); }
}
.adjacent {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px; font-weight: 550;
  a { border-radius: 12px; border: 1px solid var(--line); padding: 18px; background: var(--panel); transition: border-color .16s, background .16s, color .16s; }
  a:hover { border-color: var(--sun); color: var(--accent); background: var(--selected); }
  small { gap: 6px; margin-bottom: 6px; color: var(--muted); font-weight: 400; }
}
.next { grid-column: 2; text-align: right; }
.next small { justify-content: flex-end; }
@media(max-width: 720px) {
  .adjacent { grid-template-columns: minmax(0, 1fr); }
  .next { grid-column: 1; }
  .end { gap: 7px; }
  .tag { padding-inline: 9px; font-size: 13px; }
}
</style>

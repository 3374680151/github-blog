<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type { Branch } from '../../posts'
import type { Manual } from '../../data/manuals'
import ChapterBranch from './ChapterBranch.vue'

const props = defineProps<{ book: Manual; tree: Branch; title: string }>()
const opened = reactive(new Set<string>())
function collect(node: Branch): Branch['rows'] {
  return [...node.rows, ...node.children.flatMap(collect)]
}
const expandable = computed(() => collect(props.tree).filter(row => row.post.sections.length))
const allOpen = computed(() => expandable.value.every(row => opened.has(row.post.path)))
function toggle(path: string) {
  if (opened.has(path)) opened.delete(path)
  else opened.add(path)
}
function toggleAll() {
  if (allOpen.value) opened.clear()
  else for (const row of expandable.value) opened.add(row.post.path)
}
watch(expandable, items => {
  opened.clear()
  for (const row of items) if (row.section) opened.add(row.post.path)
}, { immediate: true })
</script>

<template>
  <div class="chapter-list">
    <h2 id="chapters">
      {{ title }}
      <small v-if="tree.count < book.chapters.length">匹配 {{ tree.count }} / {{ book.chapters.length }} 篇</small>
      <small v-else>共 {{ tree.count }} 篇</small>
    </h2>
    <button v-if="expandable.length" class="toggle" @click="toggleAll">
      {{ allOpen ? '收起全部小节' : '展开全部小节' }}
    </button>
    <ChapterBranch :tree="tree" :book="book" :opened="opened" @toggle="toggle" />
    <p v-if="!tree.count" role="status">没有匹配的章节</p>
  </div>
</template>

<style scoped>
.chapter-list { position: relative; }
.chapter-list h2 { padding-right: 88px; margin: 0 0 10px; font-size: 21px; }
small { display: inline-block; margin-left: 6px; font-size: 14px; color: var(--muted); font-weight: 400; }
.toggle { position: absolute; top: -4px; right: 0; font-size: 13px; min-height: 40px; color: var(--muted); }
.toggle:hover { color: var(--accent); }
</style>

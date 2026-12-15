<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { RouteLink } from 'vuepress/client'
import { Check, ChevronDown } from '@lucide/vue'
import { useLibrary } from '../../composables/useLibrary'
import { chapterLink, matchChapter, type Manual } from '../../data/manuals'

const props = defineProps<{ book: Manual; words: string[]; title: string }>()
const { library } = useLibrary()
const rows = computed(() => props.book.chapters.flatMap((post, index) => {
  const hit = matchChapter(props.book, post, props.words)
  return hit ? [{ post, number: index + 1, section: hit === true ? undefined : hit }] : []
}))
const expandable = computed(() => rows.value.filter(row => row.post.sections.length))
const opened = reactive(new Set<string>())
const allOpen = computed(() => expandable.value.every(row => opened.has(row.post.path)))
function toggle(path: string) {
  if (opened.has(path)) opened.delete(path)
  else opened.add(path)
}
function toggleAll() {
  if (allOpen.value) opened.clear()
  else for (const row of expandable.value) opened.add(row.post.path)
}
watch(rows, items => {
  opened.clear()
  for (const row of items) if (row.section) opened.add(row.post.path)
}, { immediate: true })
</script>

<template>
  <div class="chapter-list">
    <h2 id="chapters">
      {{ title }}
      <small v-if="rows.length < book.chapters.length">匹配 {{ rows.length }} / {{ book.chapters.length }} 篇</small>
      <small v-else>共 {{ book.chapters.length }} 篇</small>
    </h2>
    <button v-if="expandable.length" class="toggle" @click="toggleAll">
      {{ allOpen ? '收起全部小节' : '展开全部小节' }}
    </button>
    <ul>
      <li v-for="{ post, number, section } in rows" :key="post.path">
        <div class="line">
          <RouteLink :to="chapterLink(book, post)" class="document" :title="post.title">
            {{ String(number).padStart(2, '0') }} · {{ post.shortTitle || post.title }}
          </RouteLink>
          <Check v-if="library.finished.includes(post.path)" :size="16" aria-label="已读" />
          <button v-if="post.sections.length" :aria-label="post.title + '的小节目录'" title="小节目录"
            :aria-expanded="opened.has(post.path)" @click="toggle(post.path)"><ChevronDown :size="16" /></button>
        </div>
        <div v-if="opened.has(post.path)" class="sections">
          <div v-for="item in post.sections" :key="item.link">
            <RouteLink :class="{ match: section === item }" :to="chapterLink(book, post, item.link)">{{ item.title }}</RouteLink>
            <RouteLink v-for="child in item.children" :key="child.link" class="sub"
              :class="{ match: section === child }" :to="chapterLink(book, post, child.link)">{{ child.title }}</RouteLink>
          </div>
        </div>
      </li>
    </ul>
    <p v-if="!rows.length" role="status">没有匹配的章节</p>
  </div>
</template>

<style scoped lang="scss">
.chapter-list { position: relative; }
h2 { padding-right: 88px; }
small { display: inline-block; vertical-align: middle; margin-left: 6px; font-size: 14px; letter-spacing: 0; color: var(--muted); font-weight: 400; }
.toggle { position: absolute; top: 0; right: 0; font-size: 13px; min-height: 40px; }
.line, .line button { display: flex; align-items: center; }
.line { gap: 6px; }
.line button { min-height: 38px; width: 38px; justify-content: center; }
button { color: var(--muted); }
button:hover, button[aria-expanded=true], .line > svg { color: var(--accent); }
button[aria-expanded=true] svg { transform: rotate(180deg); }
.sections { margin: 8px 0 16px; border-left: 2px solid var(--line); padding-left: 18px; }
.sections a { display: block; font-size: 15px; padding: 4px 0; }
.sections .sub { padding-left: 17px; }
.sections .match { font-weight: 650; }
@media(max-width: 720px) {
  .toggle { min-height: 34px; }
  .line { align-items: flex-start; }
  .line button { flex: none; width: 44px; min-height: 44px; margin: -5px -8px -5px auto; }
  .sections a { padding-block: 8px; min-height: 44px; }
}
</style>

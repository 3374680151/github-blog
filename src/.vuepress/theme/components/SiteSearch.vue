<script setup lang="ts">
import { computed, nextTick, onMounted, shallowRef, toRef, useTemplateRef, watch } from 'vue'
import { RouteLink, useRouter } from 'vuepress/client'
import { ArrowUpRight, CornerDownLeft, FileText, Hash, Search, SearchX, X } from '@lucide/vue'
import type { Post } from '../posts'
import { usePostSearch } from '../composables/usePostSearch'

const props = defineProps<{ posts: Post[] }>()
const emit = defineEmits<{ close: [] }>()
const dialog = useTemplateRef('dialog')
const input = useTemplateRef('input')
const router = useRouter()
const query = shallowRef('')
const selected = shallowRef(0)
const suggestions = computed(() => [...new Set(props.posts.flatMap(post => post.tags.slice(0, 1)))].slice(0, 6))
const { hits, loading, failed } = usePostSearch(toRef(props, 'posts'), query)
const results = computed(() => hits.value.map(({ post, heading, body }) => ({
  post, title: heading?.title || post.title, path: post.path + (heading?.link || ''), section: !!heading, body,
})))
watch(query, () => {
  selected.value = 0
  dialog.value?.querySelector('.results')?.scrollTo(0, 0)
})
function pick(term: string) {
  query.value = term
  input.value?.focus()
}
function keydown(event: KeyboardEvent) {
  if (event.isComposing) return
  if (event.key === 'Escape') {
    event.preventDefault()
    dialog.value?.close()
    return
  }
  const count = results.value.length
  if (!count) return
  if (event.key === 'Enter') {
    event.preventDefault()
    router.push(results.value[selected.value]?.path ?? results.value[0].path)
    dialog.value?.close()
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    selected.value = (selected.value + (event.key === 'ArrowDown' ? 1 : -1) + count) % count
    nextTick(() => dialog.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }))
  }
}
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" aria-label="搜索文章" @close="emit('close')" @click.self="dialog?.close()">
    <div class="box">
      <div class="query">
        <Search :size="22" />
        <input ref="input" v-model="query" autofocus type="search" placeholder="搜索标题、正文、代码或标签" aria-label="关键词"
          role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="matches"
          :aria-activedescendant="results.length ? 'hit-' + selected : undefined" @keydown="keydown" />
        <button class="icon-btn" aria-label="关闭搜索" @click="dialog?.close()"><X :size="19" /></button>
      </div>
      <div v-if="!query.trim() || !results.length" class="suggestions">
        <button v-for="term in suggestions" :key="term" class="tag" @click="pick(term)">{{ term }}</button>
      </div>
      <p v-if="loading" role="status">正在搜索正文…</p>
      <p v-else-if="failed" role="status">正文索引未加载，仅搜索文章信息和章节。</p>
      <p v-else role="status">{{ query.trim() ? `找到 ${results.length} 篇文章` : '最新文章' }}</p>
      <div id="matches" class="results" role="listbox" aria-label="搜索结果">
        <RouteLink v-for="(result, i) in results" :id="'hit-' + i" :key="result.path" role="option"
          :aria-selected="selected === i" :to="result.path" @mousemove="selected = i" @click="dialog?.close()">
          <Hash v-if="result.section" :size="18" /><FileText v-else :size="18" />
          <span>{{ result.title }}<small>{{ result.body ? '正文 · ' : '' }}{{ result.section ? result.post.title : result.post.folders[0] || result.post.category }}</small></span>
          <CornerDownLeft v-if="i === selected" :size="16" /><ArrowUpRight v-else :size="16" />
        </RouteLink>
      </div>
      <div v-if="!results.length && !loading" class="none">
        <SearchX :size="28" />试试其他关键词，或直接选择上面的技术标签。
        <button @click="pick('')">清除搜索</button>
      </div>
      <footer><span>↑ ↓ 选择</span><span>Enter 打开</span><span>Esc 关闭</span></footer>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
dialog {
  background: var(--panel); color: var(--ink); border: 0; padding: 0;
  width: min(610px, 92%); border-radius: 19px; margin: 10dvh auto 0;
  box-shadow: 0 24px 80px #0d1b2433;
  &::backdrop { background: #101b2266; backdrop-filter: blur(4px); }
}
.box { max-height: 77dvh; display: flex; flex-direction: column; }
.query, footer, .suggestions, a { display: flex; align-items: center; }
.query { gap: 12px; padding: 12px 18px; border-bottom: 1px solid var(--line); }
.query:focus-within { border-color: var(--sun); }
input { padding: 0; width: 100%; min-width: 0; background: transparent; border: 0; outline: none; }
.results { padding: 0 12px 12px; overflow-y: auto; overscroll-behavior: contain; }
.suggestions { gap: 8px; padding: 15px 20px 0; flex-wrap: wrap; }
.tag { font: 13px var(--mono); }
p,small,.none,footer { font-size: 13px; color: var(--muted); }
p { padding: 14px 23px 8px; }
.none { padding: 16px 16px 32px; font-size: 15px; display: grid; justify-items: center; gap: 14px; text-align: center; }
.none button { font-weight: 600; color: var(--accent); }
a {
  padding: 10px 13px; gap: 14px; border-radius: 10px; font-size: 15px; font-weight: 550;
  &[aria-selected=true], &:focus-visible { background: var(--selected); color: var(--accent); }
  svg { color: var(--muted); }
  span { flex: 1; }
  small { display: block; margin-top: 2px; font-weight: 400; }
}
footer { border-top: 1px solid var(--line); padding: 10px 22px; gap: 20px; font: 12px var(--mono); }
@media(max-width: 720px) {
  dialog { margin-top: 4dvh; }
  footer { display: none; }
  .box { max-height: 85dvh; }
  .tag { padding: 6px 10px; }
}
</style>

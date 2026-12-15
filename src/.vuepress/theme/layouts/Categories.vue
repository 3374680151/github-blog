<script setup lang="ts">
import { computed, shallowRef, toRef } from 'vue'
import { RouteLink } from 'vuepress/client'
import { ArrowDownUp, Bookmark, ChevronDown, List, Rows3, Search, SearchX, Tags, X } from '@lucide/vue'
import CategoryFilter from '../components/CategoryFilter.vue'
import PageHeading from '../components/PageHeading.vue'
import ArticleRow from '../components/catalog/ArticleRow.vue'
import ArticleSidebar from '../components/catalog/ArticleSidebar.vue'
import { useCatalog } from '../composables/useCatalog'
import type { Post } from '../posts'

const props = defineProps<{ posts: Post[] }>()
const { category, term, tag, status, saved, compact, oldest, active, categories, results, tags, books, recent,
  loading, failed, change, reset, selectCategory, selectTag } = useCatalog(toRef(props, 'posts'))
const showTags = shallowRef(false)
const names = computed(() => categories.value.slice(1).map(item => item.name))
const counts = computed(() => Object.fromEntries(categories.value.map(item => [item.name, item.count])))

function typeQuery(event: Event) {
  if ((event as InputEvent).isComposing) return
  change({ q: (event.target as HTMLInputElement).value || undefined }, true)
}
</script>

<template>
  <PageHeading>
    <div class="actions">
      <button class="saved" :aria-pressed="saved" @click="change({ saved: saved ? undefined : '1' })">
        <Bookmark :size="16" />我的收藏
      </button>
      <label class="search">
        <Search :size="17" />
        <input :value="term" type="search" aria-label="筛选文章" placeholder="搜索文章、代码或标签" @input="typeQuery" @compositionend="typeQuery" />
      </label>
    </div>
  </PageHeading>
  <div class="catalog">
    <div class="toolbar">
      <CategoryFilter :names="names" :counts="counts" :active="category" @select="selectCategory" />
      <div class="options">
        <button v-if="tags.length" class="mobile-tags" :aria-expanded="showTags" aria-controls="tag-panel" @click="showTags = !showTags">
          <Tags :size="15" />标签
        </button>
        <label class="status">
          <select aria-label="阅读状态" :value="status" @change="change({ status: ($event.target as HTMLSelectElement).value || undefined })">
            <option value="">阅读状态</option>
            <option value="unread">仅看未读</option>
            <option value="read">仅看已读</option>
          </select>
          <ChevronDown :size="14" />
        </label>
        <button :title="oldest ? '切换为最新发布' : '切换为最早发布'" @click="change({ sort: oldest ? undefined : 'oldest' })">
          <ArrowDownUp :size="15" />{{ oldest ? '最早发布' : '最新发布' }}
        </button>
        <div class="view" role="group" aria-label="列表样式">
          <button title="摘要列表" aria-label="摘要列表" :aria-pressed="!compact" @click="change({ view: undefined }, true)"><Rows3 :size="16" /></button>
          <button title="紧凑列表" aria-label="紧凑列表" :aria-pressed="compact" @click="change({ view: 'compact' }, true)"><List :size="17" /></button>
        </div>
      </div>
    </div>
    <ArticleSidebar :category="category" :recent="recent" :books="books" :tag="tag" :tags="tags" :show-tags="showTags"
      @select="selectTag($event); showTags = false" />
    <div class="feed">
      <div v-if="active" class="summary" role="status">
        <span>{{ loading ? '搜索中…' : '找到 ' + results.length + ' 篇' }}</span>
        <button v-if="tag" @click="selectTag(tag)">#{{ tag }} <X :size="14" /></button>
        <button @click="reset">清除筛选</button>
      </div>
      <p v-if="failed" role="alert">正文索引未加载，仅搜索文章信息和章节。</p>
      <ArticleRow v-for="hit in results" :key="hit.post.path" :post="hit.post" :heading="hit.heading"
        :compact="compact" :tag="tag" @tag="selectTag" @category="selectCategory" />
      <div v-if="!results.length && !loading" class="empty">
        <SearchX :size="30" />
        <strong>{{ saved && !term && !category && !status && !tag ? '还没有收藏文章' : '没有匹配的文章' }}</strong>
        <p>{{ saved ? '点文章旁的书签即可收藏，记录保存在当前浏览器中。' : '换个关键词，或减少筛选条件试试。' }}</p>
        <RouteLink class="pill" to="/categories/">查看全部文章</RouteLink>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.actions, .actions > *, .toolbar, .options, .view, .summary, button, .status { display: flex; align-items: center; }
button { gap: 6px; }
.actions { gap: 18px; }
.actions > * { min-height: 44px; border-radius: 10px; border: 1px solid var(--line); font-size: 14px; }
.saved { padding: 0 15px; white-space: nowrap; }
.saved[aria-pressed=true] { background: var(--selected); color: var(--accent); border-color: transparent; }
.saved[aria-pressed=true] svg { fill: currentColor; }
.search { width: var(--rail); padding-inline: 14px; gap: 8px; color: var(--muted); background: var(--tint); border-color: transparent; }
.search:focus-within { border-color: var(--accent); }
input { min-width: 0; width: 100%; background: transparent; color: var(--ink); border: 0; outline: none; }
input::placeholder { color: var(--muted); }
.catalog, .actions { --rail: clamp(252px, 22vw, 292px); }
.catalog { display: grid; grid-template-rows: max-content 1fr; grid-template-columns: minmax(0, 1fr) var(--rail); gap: 0 6%; align-items: start; }
.catalog :deep(aside) { grid-column: 2; grid-row: 1 / 3; }
.toolbar { justify-content: space-between; gap: 0 12px; padding-bottom: 10px; border-bottom: 1px dashed var(--line); flex-wrap: wrap; }
.options { margin-left: auto; gap: 18px; font-size: 13px; color: var(--muted); min-height: 50px; }
.options > button { min-height: 42px; }
.mobile-tags { display: none; }
.status { position: relative; }
select { appearance: none; border: 0; background: none; color: inherit; font: inherit; padding: 0 18px 0 0; min-height: 42px; cursor: pointer; }
.status svg { pointer-events: none; position: absolute; right: 0; }
.view { border-radius: 8px; background: var(--tint); padding: 3px; }
.view button { border-radius: 6px; width: 32px; height: 27px; justify-content: center; }
.view [aria-pressed=true] { background: var(--panel); box-shadow: 0 1px 4px #1a2b421a; color: var(--accent); }
.feed { grid-column: 1; min-width: 0; }
.summary { padding-top: 14px; gap: 8px; color: var(--muted); font-size: 13px; flex-wrap: wrap; }
.summary button { color: var(--accent); background: var(--tint); border-radius: 8px; padding: 5px 9px; overflow-wrap: anywhere; }
.summary button:last-child { margin-left: auto; background: none; }
button:hover, select:hover, [aria-expanded=true] { color: var(--accent); }
.empty { display: grid; justify-items: center; text-align: center; gap: 14px; padding: 64px 0; }
.empty p { color: var(--muted); }
@media(max-width: 1000px) {
  .catalog { display: block; }
  .mobile-tags { display: flex; }
  .options { gap: 14px; }
}
@media(max-width: 840px) {
  .actions { gap: 10px; }
  .saved { order: 1; padding: 0 12px; }
  .search { min-width: 0; flex: 1; padding-inline: 10px; }
  input { font-size: 16px; }
  input::placeholder { font-size: 14px; }
  .toolbar { display: block; border: 0; }
  .options { justify-content: space-between; min-height: 49px; gap: 5px; border-bottom: 1px solid var(--line); }
  .view button { height: 30px; }
}
@media(max-width: 460px) {
  .options { font-size: 12px; }
  .view button { width: 29px; }
}
@media(max-width: 355px) {
  .options > button svg { display: none; }
}
</style>

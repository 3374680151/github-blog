<script setup lang="ts">
import { toRef } from 'vue'
import { RouteLink, usePageData } from 'vuepress/client'
import { Search, SearchX, X } from '@lucide/vue'
import ArticleRow from '../components/catalog/ArticleRow.vue'
import ArticleSidebar from '../components/catalog/ArticleSidebar.vue'
import ArticleToolbar from '../components/catalog/ArticleToolbar.vue'
import { useCatalog } from '../composables/useCatalog'
import type { Post } from '../posts'

const props = defineProps<{ posts: Post[] }>()
const page = usePageData()
const { category, term, tag, status, saved, compact, oldest, active, categories, results, tags, books, recent,
  loading, failed, change, reset, selectCategory, selectTag } = useCatalog(toRef(props, 'posts'))

function typeQuery(event: Event) {
  if ((event as InputEvent).isComposing) return
  change({ q: (event.target as HTMLInputElement).value || undefined }, true)
}
</script>

<template>
  <div class="catalog">
    <header>
      <h1>{{ page.title }}</h1>
      <label class="search">
        <Search :size="17" />
        <input :value="term" type="search" aria-label="筛选文章" placeholder="搜索文章、代码或标签" @input="typeQuery" @compositionend="typeQuery" />
      </label>
    </header>
    <div class="feed">
      <ArticleToolbar :total="posts.length" :saved="saved" :status="status" :oldest="oldest" :compact="compact"
        :tags="tags" :tag="tag" :categories="categories" :category="category"
        @change="change" @category="selectCategory" @tag="selectTag" />
      <div v-if="active" class="summary" role="status">
        <span>{{ loading ? '搜索中…' : '找到 ' + results.length + ' 篇' }}</span>
        <button v-if="category" @click="selectCategory('')">{{ category }} <X :size="14" /></button>
        <button v-if="tag" @click="selectTag(tag)">{{ tag }} <X :size="14" /></button>
        <button v-if="status" @click="change({ status: undefined })">{{ status === 'read' ? '已读' : '未读' }} <X :size="14" /></button>
        <button class="clear" @click="reset">清除筛选</button>
      </div>
      <p v-if="failed" role="alert">正文索引未加载，仅搜索文章信息和章节。</p>
      <ArticleRow v-for="hit in results" :key="hit.post.path" :post="hit.post" :heading="hit.heading"
        :compact="compact" :tag="tag" :show-category="categories.length > 1 && !category"
        @tag="selectTag" @category="selectCategory" />
      <div v-if="!results.length && !loading" class="empty">
        <SearchX :size="30" />
        <strong>{{ saved && !active ? '还没有收藏文章' : '没有匹配的文章' }}</strong>
        <p>{{ saved && !active ? '点文章旁的书签即可收藏，记录保存在当前浏览器中。' : '换个关键词，或减少筛选条件试试。' }}</p>
        <RouteLink class="pill" to="/categories/">查看全部文章</RouteLink>
      </div>
    </div>
    <ArticleSidebar :category="category" :recent="recent" :books="books" :tag="tag" :tags="tags" @select="selectTag" />
  </div>
</template>

<style scoped lang="scss">
.catalog {
  --rail: clamp(270px, 24vw, 300px);
  display: grid; grid-template-columns: minmax(0, 1fr) var(--rail); gap: 23px clamp(40px, 5.3vw, 76px);
  align-items: start; margin-top: 41px; color: var(--ink);
}
header, .search, .summary, .summary button { display: flex; align-items: center; }
header { grid-column: 1 / -1; justify-content: space-between; }
h1 { font-size: 35px; font-weight: 690; letter-spacing: -.035em; line-height: 1.35; }
h1::after { content: ''; display: inline-block; width: .16em; height: .16em; margin-left: .1em; background: var(--sun); border-radius: 50%; }
.search {
  width: var(--rail); padding: 0 14px; gap: 9px; height: 43px; color: var(--muted); background: var(--tint);
  border: 1px solid var(--line); border-radius: 10px; font-size: 14px;
}
.search:focus-within { border-color: var(--accent); }
input { min-width: 0; width: 100%; background: transparent; color: var(--ink); border: 0; outline: none; }
input::placeholder { color: var(--muted); }
.feed { min-width: 0; }
.summary { padding-top: 14px; gap: 8px; color: var(--muted); font-size: 13px; flex-wrap: wrap; }
.summary button { gap: 5px; color: var(--accent); background: var(--selected); border-radius: 6px; padding: 5px 9px; overflow-wrap: anywhere; }
.summary .clear { margin-left: auto; background: none; padding-right: 0; }
.summary button:hover { text-decoration: underline; }
.empty { display: grid; justify-items: center; text-align: center; gap: 14px; padding: 64px 0; }
.empty p { color: var(--muted); }
@media(max-width: 1000px) {
  .catalog { grid-template-columns: minmax(0, 1fr); margin-top: 26px; gap: 14px; }
}
@media(max-width: 720px) {
  .catalog { margin-top: 22px; gap: 8px; }
  header { flex-direction: column; align-items: stretch; gap: 16px; }
  h1 { font-size: 27px; }
  .search { width: 100%; height: 42px; }
  input { font-size: 16px; }
  input::placeholder { font-size: 14px; }
}
</style>

<script setup lang="ts">
import { shallowRef } from 'vue'
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Bookmark, ChevronDown, List, Rows3, SlidersHorizontal } from '@lucide/vue'

type Option = { name: string; count: number }
defineProps<{
  total: number; saved: boolean; status: string; oldest: boolean; compact: boolean
  categories: Option[]; category: string; tags: Option[]; tag: string
}>()
const emit = defineEmits<{
  change: [values: Record<string, string | undefined>, replace?: boolean]
  category: [value: string]
  tag: [value: string]
}>()
const expanded = shallowRef(false)
</script>

<template>
  <div class="toolbar" @keydown.esc="expanded = false">
    <div class="tabs" role="group" aria-label="文章范围">
      <button :aria-pressed="!saved" @click="saved && emit('change', { saved: undefined })">
        全部文章 <small>{{ total }}</small>
      </button>
      <button :aria-pressed="saved" @click="!saved && emit('change', { saved: '1' })">
        <Bookmark :size="17" />我的收藏
      </button>
    </div>
    <button class="filters" :aria-expanded="expanded" aria-controls="catalog-options" @click="expanded = !expanded">
      <SlidersHorizontal :size="16" />{{ expanded ? '收起' : '筛选' }}
    </button>
    <div id="catalog-options" class="options" :class="{ expanded }">
      <label v-if="categories.length > 1">
        <select aria-label="技术分类" :value="category" @change="emit('category', ($event.target as HTMLSelectElement).value)">
          <option value="">全部分类</option>
          <option v-for="item in categories" :key="item.name" :value="item.name">{{ item.name }} ({{ item.count }})</option>
        </select>
        <ChevronDown :size="14" />
      </label>
      <label>
        <select aria-label="阅读状态" :value="status" @change="emit('change', { status: ($event.target as HTMLSelectElement).value || undefined })">
          <option value="">阅读状态</option>
          <option value="unread">仅看未读</option>
          <option value="read">仅看已读</option>
        </select>
        <ChevronDown :size="14" />
      </label>
      <button class="sort" :title="oldest ? '切换为最新发布' : '切换为最早发布'"
        @click="emit('change', { sort: oldest ? undefined : 'oldest' })">
        <ArrowUpNarrowWide v-if="oldest" :size="17" /><ArrowDownWideNarrow v-else :size="17" />
        {{ oldest ? '最早发布' : '最新发布' }}
      </button>
      <div class="view" role="group" aria-label="列表样式">
        <button title="摘要列表" aria-label="摘要列表" :aria-pressed="!compact" @click="emit('change', { view: undefined }, true)"><Rows3 :size="17" /></button>
        <button title="紧凑列表" aria-label="紧凑列表" :aria-pressed="compact" @click="emit('change', { view: 'compact' }, true)"><List :size="17" /></button>
      </div>
      <div v-if="tags.length" class="topics" role="group" aria-label="按主题筛选">
        <button v-for="item in tags" :key="item.name" :aria-pressed="tag === item.name"
          @click="emit('tag', item.name); expanded = false">{{ item.name }} <small>{{ item.count }}</small></button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.toolbar, .tabs, button, .options, label, .view { display: flex; align-items: center; }
.toolbar { justify-content: space-between; flex-wrap: wrap; gap: 0 14px; border-bottom: 1px solid var(--line); color: var(--muted); }
button { gap: 6px; min-height: 40px; }
button:hover, select:hover, [aria-pressed=true], [aria-expanded=true] { color: var(--accent); }
.tabs { gap: clamp(20px, 2vw, 30px); font-size: 15px; }
.tabs button { min-height: 53px; gap: 7px; position: relative; }
.tabs [aria-pressed=true] {
  font-weight: 600;
  &::after { content: ''; position: absolute; bottom: -1px; inset-inline: 0; height: 2.5px; border-radius: 2px; background: currentColor; }
}
.tabs small { font-size: 12px; line-height: 20px; border-radius: 6px; padding-inline: 7px; background: var(--tint); }
.tabs [aria-pressed=true] small, .view [aria-pressed=true], .topics [aria-pressed=true] { background: var(--selected); }
.options { gap: 0 18px; margin-left: auto; font-size: 13px; flex-wrap: wrap; }
label { position: relative; }
select {
  appearance: none; border: 0; background: none; color: inherit; font: inherit; padding: 0 20px 0 0;
  min-height: 42px; max-width: 144px; text-overflow: ellipsis; cursor: pointer;
}
label svg { pointer-events: none; position: absolute; right: 0; }
.sort, .view { position: relative; padding-left: 18px; }
.sort::before, .view::before { content: ''; position: absolute; left: 0; height: 14px; border-left: 1px solid var(--line); }
.view { gap: 6px; }
.view button { min-height: 30px; width: 32px; border-radius: 6px; justify-content: center; }
.filters, .topics { display: none; }
@media(max-width: 1000px) {
  .filters { display: flex; font-size: 13px; min-height: 44px; }
  .tabs { gap: 21px; font-size: 14px; }
  .tabs button { min-height: 49px; }
  .options { display: none; }
  .options.expanded {
    width: 100%; display: flex; justify-content: space-between; border-top: 1px solid var(--line); padding-block: 10px 15px; gap: 8px;
  }
  .sort, .view { padding: 0; }
  .sort::before, .view::before { display: none; }
  .topics { display: flex; width: 100%; gap: 8px; flex-wrap: wrap; }
  .topics button { border-radius: 8px; padding-inline: 12px; background: var(--tint); overflow-wrap: anywhere; }
  .topics [aria-pressed=true] { background: var(--selected); }
  .view button { width: 44px; }
  .options button, select { min-height: 44px; }
}
@media(max-width: 365px) {
  .tabs { gap: 12px; }
  .tabs button { gap: 4px; }
  .toolbar { column-gap: 4px; }
}
</style>

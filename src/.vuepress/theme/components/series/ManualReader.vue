<script setup lang="ts">
import { computed, shallowRef, useTemplateRef } from 'vue'
import { ALargeSmall, ArrowUp, Plus, X } from '@lucide/vue'
import { RouteLink } from 'vuepress/client'
import type { Post } from '../../posts'
import type { Manual } from '../../data/manuals'
import { useArticleSettings } from '../../composables/useArticleSettings'
import { useReading } from '../../composables/useReading'
import BookNav from '../BookNav.vue'
import ReadingOutline from '../ReadingOutline.vue'
import ReadingTools from '../ReadingTools.vue'
import ImagePreview from '../ImagePreview.vue'
import ScrollRing from '../ScrollRing.vue'
import ManualHeader from './ManualHeader.vue'

const props = defineProps<{ book: Manual; title: string; post?: Post; sections: Post['sections'] }>()
defineSlots<{ default(): unknown; bottom(props: { navigation: boolean }): unknown }>()
const { settings, options, change } = useArticleSettings(props.post?.path ?? '')
const layout = computed(() => props.post ? settings.value.layout : 'standard')
const sidebar = computed(() => options.value.sidebar !== false)
const outline = computed(() => props.sections.length > 0 && options.value.outline !== false)
const prose = useTemplateRef('prose')
const sheet = useTemplateRef('sheet')
const preview = useTemplateRef('preview')
const collection = computed(() => props.book.kind === 'series' ? undefined : props.book.id)
const { active, progress } = useReading(props.post, prose, collection)
const menu = computed(() => props.book.kind === 'series' ? '章节目录' : '文章目录')
const panel = shallowRef<'目录' | '阅读设置' | ''>('')
function show(name: '目录' | '阅读设置') {
  panel.value = name
  sheet.value?.showModal()
}
</script>

<template>
  <div class="manual-reader" :class="[layout, { single: !sidebar, green: post && settings.green }]">
    <div v-if="post" class="progress" role="progressbar" aria-label="阅读进度" :aria-valuenow="progress"
      :style="{ width: progress + '%' }" />
    <aside v-if="sidebar && layout === 'standard'" class="books">
      <BookNav :book="book" :path="post?.path" :key="book.id" />
    </aside>
    <article>
      <div class="mobile-bar">
        <button v-if="sidebar" class="chapter-button" aria-haspopup="dialog" @click="show('目录')">
          <span>{{ book.title }}</span>{{ menu }} <Plus :size="14" />
        </button>
        <RouteLink v-else :to="book.index.path">{{ book.index.back }}</RouteLink>
        <button v-if="post" class="settings" aria-label="阅读设置" @click="show('阅读设置')"><ALargeSmall :size="21" /></button>
        <button v-if="layout === 'focus'" class="exit" @click="change({ layout: 'standard' })">退出专注</button>
      </div>
      <ManualHeader :book="book" :post="post" :title="title" :meta="options.meta !== false" />
      <details v-if="outline && (post || sections.length > 1)" class="local-outline">
        <summary>本文目录</summary>
        <ReadingOutline :sections="sections" :active="active" />
      </details>
      <div ref="prose" class="prose" :class="{ wrap: post && settings.wrap }"
        :style="post ? { fontSize: settings.font + 'px' } : undefined" @click="preview?.open($event)">
        <p v-if="post?.description && options.summary !== false" class="lead">{{ post.description }}</p>
        <slot />
      </div>
      <slot name="bottom" :navigation="options.navigation !== false" />
    </article>
    <aside v-if="layout !== 'focus'" class="right">
      <div v-if="outline" class="outline">
        <h2>本文目录</h2>
        <ReadingOutline :sections="sections" :active="active" />
      </div>
      <a class="to-top" href="#top">回到顶部 <ArrowUp :size="14" /></a>
      <ReadingTools v-if="post" :path="post.path" />
    </aside>
    <ImagePreview v-if="post" ref="preview" />
    <ScrollRing v-if="post" :reading="progress" />
    <dialog class="reader-sheet" ref="sheet" :aria-label="panel" @click.self="sheet?.close()" @close="panel = ''">
      <div class="sheet-body">
        <div class="sheet-title">
          <strong>{{ panel === '目录' ? menu : panel }}</strong>
          <button class="icon-btn" aria-label="关闭面板" @click="sheet?.close()"><X :size="21" /></button>
        </div>
        <BookNav v-if="panel === '目录'" :book="book" :path="post?.path" @navigate="sheet?.close()" />
        <ReadingTools v-if="panel === '阅读设置' && post" expanded :path="post.path" @relayout="sheet?.close()" />
      </div>
    </dialog>
  </div>
</template>

<style scoped lang="scss">
.progress { position: fixed; left: 0; top: var(--bar); height: 2px; background: var(--sun); z-index: 12; pointer-events: none; }
.manual-reader {
  --gap: clamp(24px, 2.25vw, 36px);
  display: grid; grid-template-columns: clamp(218px, 17.3vw, 268px) minmax(0, 840px) clamp(188px, 16.3vw, 240px);
  gap: var(--gap); justify-content: center; align-items: start;
  &.single { grid-template-columns: minmax(0, 820px) 220px; }
  &.wide { grid-template-columns: minmax(0, 970px) 220px; }
  &.focus { display: block; max-width: 790px; margin: auto; }
}
aside { position: sticky; overflow-y: auto; scrollbar-width: thin; overscroll-behavior: contain; }
.books { top: var(--bar); height: calc(100dvh - var(--bar)); padding: 34px 12px 30px 0; border-right: 1px solid var(--line); }
.right {
  top: calc(var(--bar) + 34px); max-height: calc(100dvh - var(--bar) - 54px);
  margin-top: 34px; padding: 0 4px 6px; display: flex; flex-direction: column;
}
.outline {
  display: flex; flex-direction: column; min-height: 130px;
  border-bottom: 1px solid var(--line); padding-bottom: 14px; margin-bottom: 8px;
}
.outline h2 { font-size: 16px; font-weight: 650; margin: 0 0 12px; }
.right > :not(.outline) { flex-shrink: 0; }
.to-top { display: flex; align-items: center; gap: 6px; min-height: 40px; font-size: 14px; color: var(--muted); }
.to-top:hover, .mobile-bar button:hover { color: var(--accent); }
article { min-width: 0; padding-top: 35px; overflow-wrap: anywhere; }
.mobile-bar, .local-outline { display: none; }
.wide article, .focus article { padding-top: 0; }
.wide .mobile-bar, .focus .mobile-bar { display: flex; }
.focus .local-outline { display: block; }
.mobile-bar {
  position: sticky; top: var(--bar); z-index: 4; min-height: 51px; align-items: center; gap: 15px;
  margin-bottom: 24px; background: var(--paper); border-bottom: 1px solid var(--line); font-size: 14px;
  button { display: flex; align-items: center; min-height: 44px; white-space: nowrap; color: var(--muted); }
  .chapter-button { flex: 1; min-width: 0; gap: 5px; font-size: 13px; }
  span { margin-right: auto; font-size: 15px; color: var(--ink); white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
  .settings { margin-left: auto; justify-content: center; width: 44px; margin-right: -8px; }
}
.local-outline {
  background: var(--tint); padding: 0 16px; border-radius: 12px; margin-top: 22px;
  summary { padding-block: 13px; font-weight: 600; cursor: pointer; font-size: 15px; }
  nav { padding-bottom: 9px; }
}
.prose { margin-top: 24px; line-height: 1.9; font-size: 18px; }
.lead { color: var(--muted); font-size: .95em; text-wrap: pretty; }
.prose :deep(h2) {
  font-size: 1.5em; letter-spacing: -.025em; margin: 1.45em 0 .75em;
  border-bottom: 1px solid var(--line); padding-bottom: .36em;
}
.prose :deep(a:not(.header-anchor)) {
  text-decoration-color: color-mix(in srgb, var(--accent) 45%, transparent);
  &:hover { text-decoration-color: currentColor; }
}
.prose :deep(h3) { font-size: 1.22em; margin: 1.35em 0 .6em; }
.prose :deep(:is(h4,h5,h6)) { font-size: 1.04em; margin: 1.4em 0 .6em; font-weight: 600; }
.prose :deep(:is(h2,h3,h4,h5,h6) .header-anchor)::after { content: ' #'; opacity: 0; font-weight: 450; color: var(--accent); }
.prose :deep(:is(h2,h3,h4,h5,h6) .header-anchor:is(:hover,:focus-visible))::after { opacity: 1; }
.prose :deep(:not(pre) > code) { color: color-mix(in srgb, var(--accent) 65%, var(--ink)); }
.prose :deep(th) { background: color-mix(in srgb, var(--selected) 70%, var(--tint)); text-align: left; font-weight: 600; }
.prose :deep(tbody tr:nth-child(even)) { background: var(--tint); }
.prose :deep(:is(th,td)) { padding: .52em .85em; font-size: .9em; line-height: 1.7; vertical-align: top; }
.prose :deep(blockquote) {
  margin: 1.2em 0; border-radius: 0 9px 9px 0; border-color: var(--line); padding: 14px 18px;
  color: color-mix(in srgb, var(--ink) 65%, var(--muted));
  &.tip { --mark: var(--accent); }
  &.notice { --mark: #cb8516; }
  &.warning { --mark: #dc5151; }
  &:is(.tip,.notice,.warning) { border-color: var(--mark); background: color-mix(in srgb, var(--mark) 8%, var(--panel)); }
}
.prose :deep(img) { height: auto; margin: 1.5em auto; }
.prose :deep(.zoom-image) { display: block; margin: 1.4em auto; max-width: 100%; cursor: zoom-in; border-radius: 10px; }
.prose :deep(.zoom-image img) { margin: 0; border-radius: inherit; }
.prose.wrap :deep(pre), .prose.wrap :deep(pre code) { white-space: pre-wrap; overflow-wrap: anywhere; }
.focus, .wide { .prose :deep(:is(h1,h2,h3,h4,h5,h6)) { scroll-margin-top: calc(var(--bar) + 72px); } }
.reader-sheet {
  width: min(100%, 480px); max-width: 100%; max-height: 80dvh; border: 0;
  border-radius: 18px; padding: 0; background: var(--paper); color: var(--ink);
  &::backdrop { background: #0a211f66; backdrop-filter: blur(3px); }
}
.sheet-body { padding: 0 22px calc(22px + env(safe-area-inset-bottom)); }
.sheet-title {
  display: flex; align-items: center; justify-content: space-between; padding: 8px 0;
  background: var(--paper); margin-bottom: 8px; border-bottom: 1px solid var(--line); position: sticky; top: 0; z-index: 2;
  button { width: 44px; height: 44px; }
}
@media(max-width: 1060px) {
  .manual-reader { display: block; max-width: 790px; margin: auto; }
  article { padding-top: 0; }
  .books, .right, .mobile-bar .exit { display: none; }
  .mobile-bar { display: flex; }
  .local-outline { display: block; }
  .prose :deep(:is(h1,h2,h3,h4,h5,h6)) { scroll-margin-top: calc(var(--bar) + 70px); }
  .reader-sheet { border-radius: 18px 18px 0 0; margin: auto auto 0; }
}
@media(max-width: 720px) {
  .prose { margin-top: 22px; font-size: 17px; }
  .prose :deep(h2) { font-size: 1.35em; }
}
</style>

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
  --gap: clamp(14px, 1.4vw, 22px);
  --inset: clamp(20px, 2.2vw, 36px);
  --radius: 16px;
  display: grid; grid-template-columns: clamp(224px, 18.5vw, 274px) minmax(0, 900px) clamp(204px, 17vw, 252px);
  gap: var(--gap); padding-top: var(--gap); justify-content: center; align-items: start;
  &.single { grid-template-columns: minmax(0, 880px) 240px; }
  &.wide { grid-template-columns: minmax(0, 1030px) 240px; }
  &.focus { display: block; max-width: 850px; margin: auto; }
}
article, aside {
  border-radius: var(--radius);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--line) 75%, transparent), 0 6px 26px #18386709;
}
aside {
  position: sticky; top: calc(var(--bar) + var(--gap));
  max-height: calc(100dvh - var(--bar) - 2 * var(--gap));
  overflow-y: auto; scrollbar-width: thin; overscroll-behavior: contain;
  padding: 18px clamp(12px, 1vw, 16px); text-wrap: balance;
  background: linear-gradient(var(--selected), transparent 140px), color-mix(in srgb, var(--panel) 94%, transparent);
}
.right {
  // 右下角留给悬浮阅读进度环。
  max-height: calc(100dvh - var(--bar) - var(--gap) - 76px);
  display: flex; flex-direction: column; padding-bottom: 10px;
}
.outline {
  display: flex; flex-direction: column; min-height: 130px;
  border-bottom: 1px solid var(--line); padding-bottom: 14px; margin-bottom: 8px;
}
.outline h2 { font-size: 16px; font-weight: 650; margin: 0 0 12px; }
.right > :not(.outline) { flex-shrink: 0; }
.to-top { display: flex; align-items: center; gap: 6px; min-height: 40px; font-size: 14px; color: var(--muted); }
.to-top:hover, .mobile-bar button:hover { color: var(--accent); }
article {
  min-width: 0; overflow-wrap: anywhere;
  padding: 0 var(--inset) var(--inset); background: var(--sheet);
}
.mobile-bar, .local-outline { display: none; }
.wide .mobile-bar, .focus .mobile-bar { display: flex; }
.focus .local-outline { display: block; }
.mobile-bar {
  position: sticky; top: var(--bar); z-index: 4; min-height: 51px; align-items: center; gap: 15px;
  margin-inline: calc(-1 * var(--inset)); padding-inline: var(--inset);
  background: var(--sheet); border-bottom: 1px solid var(--line); font-size: 14px;
  border-radius: var(--radius) var(--radius) 0 0;
  button { display: flex; align-items: center; min-height: 44px; white-space: nowrap; color: var(--muted); }
  .chapter-button { flex: 1; min-width: 0; gap: 5px; font-size: 13px; }
  span { margin-right: auto; font-size: 15px; color: var(--ink); white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
  .settings { margin-left: auto; justify-content: center; width: 44px; margin-right: -8px; }
}
.local-outline {
  background: linear-gradient(105deg, var(--selected), var(--tint));
  padding: 0 16px; border-radius: 10px; margin-top: 20px;
  summary { padding-block: 13px; font-weight: 600; cursor: pointer; font-size: 15px; }
  nav { padding-bottom: 9px; }
}
.prose { margin-top: 22px; line-height: 1.9; font-size: 18px; }
.lead { color: var(--muted); font-size: .95em; text-wrap: pretty; }
.prose :deep(h2) {
  font-size: 1.42em; letter-spacing: -.025em; margin: 1.38em 0 .8em;
  padding-block: .4em; padding-left: .7em; border-radius: 8px; text-wrap: balance;
  background: linear-gradient(90deg, var(--selected), transparent);
  box-shadow: inset 4px 0 var(--sun);
}
.prose :deep(a:not(.header-anchor)) {
  text-decoration-color: color-mix(in srgb, var(--accent) 45%, transparent);
  &:hover { text-decoration-color: currentColor; }
}
.prose :deep(h3) { font-size: 1.22em; margin: 1.35em 0 .6em; }
.prose :deep(:is(h4,h5,h6)) { font-size: 1.04em; margin: 1.4em 0 .6em; font-weight: 600; }
.prose :deep(:is(h2,h3,h4,h5,h6) .header-anchor)::after { content: ' #'; opacity: 0; font-weight: 450; color: var(--accent); }
.prose :deep(:is(h2,h3,h4,h5,h6) .header-anchor:is(:hover,:focus-visible))::after { opacity: 1; }
.prose :deep(:not(pre) > code) {
  color: color-mix(in srgb, var(--accent) 65%, var(--ink)); background: var(--selected);
}
.prose :deep(table) {
  width: fit-content; max-width: 100%; border-radius: 10px;
  background: var(--panel); box-shadow: 0 0 0 1px var(--line);
}
.prose :deep(th) { background: var(--selected); text-align: left; font-weight: 600; word-break: keep-all; }
.prose :deep(tbody tr:nth-child(even)) { background: var(--tint); }
.prose :deep(:is(th,td)) {
  padding: .58em .95em; font-size: .9em; line-height: 1.7; vertical-align: top; overflow-wrap: normal;
  border: 0; border-bottom: 1px solid var(--line);
}
.prose :deep(blockquote) {
  --mark: var(--sun);
  margin: 1.2em 0; border-radius: 0 10px 10px 0; border-color: var(--mark); padding: 14px 18px;
  background: linear-gradient(105deg, color-mix(in srgb, var(--mark) 11%, var(--sheet)), var(--tint));
  color: color-mix(in srgb, var(--ink) 65%, var(--muted));
  &.tip { --mark: var(--accent); }
  &.notice { --mark: #cb8516; }
  &.warning { --mark: #dc5151; }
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
  .manual-reader { display: block; max-width: 850px; margin: auto; padding-top: 0; --radius: 0px; }
  .books, .right, .mobile-bar .exit { display: none; }
  .mobile-bar { display: flex; }
  .local-outline { display: block; }
  .prose :deep(:is(h1,h2,h3,h4,h5,h6)) { scroll-margin-top: calc(var(--bar) + 70px); }
  .reader-sheet { border-radius: 18px 18px 0 0; margin: auto auto 0; }
}
@media(max-width: 720px) {
  article { margin-inline: calc(-1 * var(--inset)); box-shadow: none; }
  .prose { margin-top: 22px; font-size: 17px; }
  .prose :deep(h2) { font-size: 1.35em; }
  .prose :deep(:is(th,td)) { padding-inline: .58em; font-size: .86em; }
}
</style>

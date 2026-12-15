<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef, useTemplateRef, watch } from 'vue'
import { RouteLink, useRoute, useSiteData, withBase } from 'vuepress/client'
import { Bookmark, ChevronDown, Menu, Moon, Radar, Search, Sun, Wrench, X } from '@lucide/vue'
import type { TopicGroup } from '../data/topics'
import BrowseNav from './BrowseNav.vue'

const props = defineProps<{ dark: boolean; chapter: boolean; groups: TopicGroup[] }>()
defineEmits<{ search: []; theme: [event: MouseEvent] }>()
const site = useSiteData()
const route = useRoute()
const current = computed(() => {
  const article = route.path.startsWith('/posts/')
  const collection = article ? route.query.collection : route.path === '/handbooks/' && route.query.book
  if (typeof collection === 'string') {
    if (collection.startsWith('topic-')) return '/topics/'
    if (collection.startsWith('category-') && collection.endsWith('-articles')) return '/categories/'
  }
  return article ? (props.chapter ? '/handbooks/' : '/categories/') : route.path
})
const more = [
  { path: '/categories/?saved=1', title: '我的收藏', icon: Bookmark },
  { path: '/radar/', title: '技术雷达', icon: Radar },
  { path: '/tools/', title: '工具箱', icon: Wrench },
]
const atTop = shallowRef(true)
const open = shallowRef(false)
const trigger = useTemplateRef('trigger')
const header = useTemplateRef('header')
function updatePosition() {
  atTop.value = window.scrollY < 12
}
onMounted(() => {
  updatePosition()
  window.addEventListener('scroll', updatePosition, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', updatePosition))
watch(open, (visible, _, onCleanup) => {
  if (!visible) return
  function dismiss(event: PointerEvent) {
    if (!header.value?.contains(event.target as Node)) open.value = false
  }
  document.addEventListener('pointerdown', dismiss)
  onCleanup(() => document.removeEventListener('pointerdown', dismiss))
})
function closeLink(event: MouseEvent) {
  if ((event.target as Element).closest('a')) open.value = false
}
function closeOutside(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) open.value = false
}
watch(() => route.fullPath, () => { open.value = false })
</script>

<template>
  <a class="jump" href="#main">跳至正文</a>
  <header ref="header" class="site-header" :class="{ overlay: route.path === '/' && atTop }"
    @keydown.esc="open = false; trigger?.focus()" @focusout="closeOutside" @click="closeLink">
    <div class="header-row">
      <RouteLink class="brand" to="/" :aria-label="site.title + ' 首页'">
        <img :src="withBase('/mark.svg')" width="23" height="24" alt="" />{{ site.title }}
      </RouteLink>
      <nav aria-label="主导航" class="primary">
        <BrowseNav :groups="groups" :current="current" @expand="open = false" />
      </nav>
      <div class="tools">
        <button class="icon-btn" aria-label="搜索文章" title="搜索文章 (⌘ / Ctrl + K)" aria-haspopup="dialog" @click="open = false; $emit('search')">
          <Search :size="19" />
        </button>
        <button class="icon-btn appearance" :aria-label="dark ? '切换浅色模式' : '切换深色模式'" @click="$emit('theme', $event)">
          <Sun v-if="dark" :size="19" /><Moon v-else :size="18" />
        </button>
        <button ref="trigger" class="menu" :aria-expanded="open" aria-controls="more-nav"
          aria-label="更多导航" @click="open = !open">
          <span>更多 <ChevronDown :size="14" /></span>
          <X v-if="open" :size="21" /><Menu v-else :size="21" />
        </button>
      </div>
      <nav v-if="open" id="more-nav" aria-label="更多导航" class="dropdown">
        <div class="mobile-links">
          <BrowseNav :groups="groups" :current="current" mobile />
        </div>
        <RouteLink v-for="item in more" :key="item.path" :to="item.path"
          :aria-current="(item.path === route.path || item.path === route.fullPath) ? 'page' : undefined">
          <component :is="item.icon" :size="17" />{{ item.title }}
        </RouteLink>
      </nav>
    </div>
  </header>
</template>

<style scoped lang="scss">
.jump { position: fixed; z-index: 20; left: 12px; top: -70px; background: var(--panel); padding: 10px; }
.jump:focus { top: 10px; }
.site-header {
  position: sticky; top: 0; z-index: 10; background: color-mix(in srgb, var(--paper) 94%, transparent);
  backdrop-filter: blur(18px); box-shadow: 0 1px var(--line);
  transition: background-color .24s, color .24s;
}
.overlay {
  color: white; background: transparent; box-shadow: none; backdrop-filter: none;
  .primary { --active: white; }
  .icon-btn:hover, .menu:hover, .menu[aria-expanded=true] { background: #ffffff24; color: white; }
  .menu span { border-color: #ffffff55; }
}
.header-row {
  position: relative; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center;
  width: var(--home-width); min-height: var(--bar); margin: auto;
}
.brand, .dropdown > a, .tools, .menu, .menu span { display: flex; align-items: center; }
.brand { justify-self: start; gap: 7px; font: 720 21px/1 system-ui; letter-spacing: -.7px; }
.tools { justify-self: end; gap: 4px; }
.menu { min-height: 42px; font-size: 14px; border-radius: 10px; justify-content: center; }
.menu span { gap: 4px; border-left: 1px solid var(--line); padding-left: 16px; margin-left: 6px; }
.menu span svg { transition: rotate .2s; }
.menu[aria-expanded=true] span svg { rotate: 180deg; }
.menu > svg, .mobile-links { display: none; }
.menu[aria-expanded=true], .menu:hover { color: var(--accent); }
.dropdown {
  position: absolute; top: calc(100% + 5px); right: 0; padding: 5px 0;
  color: var(--ink); background: var(--panel); border: 1px solid var(--line); border-radius: 5px;
  width: 170px; box-shadow: 0 4px 14px #0a1d3b17; max-height: calc(100dvh - var(--bar) - 20px); overflow-y: auto;
  overscroll-behavior: contain;
  > a { padding: 0 13px; min-height: 36px; gap: 9px; font-size: 14px; }
  > a:hover, > a[aria-current] { background: var(--tint); color: var(--accent); }
}
@media(max-width: 950px) {
  .header-row { grid-template-columns: 1fr auto; }
  .primary,.menu span { display: none; }
  .menu > svg { display: block; }
  .menu, .icon-btn { width: 44px; height: 44px; justify-content: center; }
  .tools { gap: 0; margin-right: -10px; }
  .mobile-links { display: block; padding-bottom: 6px; margin-bottom: 6px; border-bottom: 1px solid var(--line); }
  .dropdown {
    width: min(100%, 316px); padding: 6px; border-radius: 10px;
    > a { min-height: 44px; font-size: 15px; border-radius: 6px; }
  }
}
@media(max-width: 480px) {
  .brand { font-size: 18px; gap: 5px; }
  .brand img { width: 20px; height: 21px; }
}
</style>

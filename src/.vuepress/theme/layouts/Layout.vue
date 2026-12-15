<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, shallowRef, watch } from 'vue'
import { Content, RouteLink, usePageData, useRoute, useSiteData } from 'vuepress/client'
import { ArrowUp } from '@lucide/vue'
import { usePosts } from '../posts'
import { topicGroups } from '../data/topics'
import SiteHeader from '../components/SiteHeader.vue'
import SiteSearch from '../components/SiteSearch.vue'
import ScrollRing from '../components/ScrollRing.vue'
import { useLibrary } from '../composables/useLibrary'
import Home from './Home.vue'
import Categories from './Categories.vue'
import Archives from './Archives.vue'
import About from './About.vue'
import Article from './Article.vue'
import Handbooks from './Handbooks.vue'
import Topics from './Topics.vue'
import Radar from './Radar.vue'
import Tools from './Tools.vue'

const page = usePageData()
const site = useSiteData()
const posts = usePosts()
const { notice } = useLibrary()
const groups = computed(() => topicGroups(posts.value))
const post = computed(() => posts.value.find(item => item.path === page.value.path))

const route = useRoute()
const dark = shallowRef(false)
const searchOpen = shallowRef(false)
function switchAppearance() {
  dark.value = !dark.value
  const mode = dark.value ? 'dark' : 'light'
  document.documentElement.dataset.theme = mode
  try { localStorage.setItem('appearance', mode) } catch {}
}
function toggleTheme(event: MouseEvent) {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    switchAppearance()
    return
  }
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  document.documentElement.style.setProperty('--theme-origin', `${x}px ${y}px`)
  document.startViewTransition(() => {
    switchAppearance()
    return nextTick()
  })
}
function onKeydown(event: KeyboardEvent) {
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return
  if (!searchOpen.value && document.querySelector('dialog[open]')) return
  event.preventDefault()
  searchOpen.value = !searchOpen.value
}
// VuePress 默认将锚点放在视口顶端，给固定导航栏留出空间。
function revealAnchor() {
  if (!route.hash) return
  requestAnimationFrame(() => {
    const el = document.getElementById(route.hash.slice(1))
    if (!el) return
    const top = el.getBoundingClientRect().top
    const covered = el.closest('.manual-reader') && top >= 0 && top < parseFloat(getComputedStyle(el).scrollMarginTop) - 1
    const part = route.path === '/handbooks/' && route.hash.startsWith('#part-')
    if (part || Math.abs(top) < 2 || covered) el.scrollIntoView()
  })
}
onMounted(() => {
  try { dark.value = localStorage.getItem('appearance') === 'dark' } catch {}
  document.documentElement.dataset.theme = dark.value ? 'dark' : 'light'
  window.addEventListener('keydown', onKeydown)
  revealAnchor()
})
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
watch(() => route.fullPath, () => {
  searchOpen.value = false
  revealAnchor()
}, { flush: 'post' })
watch(() => route.path, () => {
  if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    document.getElementById('main')?.animate({ opacity: [.72, 1] }, { duration: 180, easing: 'ease-out' })
  }
}, { flush: 'post' })
</script>

<template>
  <div id="top" />
  <SiteHeader :groups="groups" :chapter="!!post?.series" :dark="dark" @search="searchOpen = true" @theme="toggleTheme" />
  <main id="main" :class="[{ shell: page.path !== '/', reader: post }, page.frontmatter.pageClass]">
    <Home v-if="page.path === '/'" :posts="posts" />
    <Topics v-else-if="page.path === '/topics/'" :groups="groups" />
    <Handbooks v-else-if="page.path === '/handbooks/'" :groups="groups" />
    <Categories v-else-if="page.path === '/categories/'" :posts="posts" />
    <Radar v-else-if="page.path === '/radar/'" :posts="posts" />
    <Tools v-else-if="page.path === '/tools/'" />
    <Archives v-else-if="page.path === '/archives/'" :posts="posts" />
    <About v-else-if="page.path === '/about/'" :posts="posts" />
    <Article v-else-if="post" :key="post.path" :post="post" :groups="groups" />
    <div v-else class="document prose"><Content /></div>
  </main>
  <footer class="shell">
    <RouteLink to="/">© {{ site.title }}</RouteLink>
    <RouteLink to="/archives/">文章归档</RouteLink>
    <RouteLink to="/about/">关于我</RouteLink>
    <RouteLink to="/radar/">技术雷达</RouteLink>
    <RouteLink to="/tools/">工具箱</RouteLink>
    <a href="#top">回到顶部 <ArrowUp :size="15" /></a>
  </footer>
  <ScrollRing v-if="!post" />
  <div role="status" class="notice" :class="{ shown: notice }">{{ notice }}</div>
  <SiteSearch v-if="searchOpen" :posts="posts" @close="searchOpen = false" />
</template>

<style scoped>
.notice {
  position: fixed; z-index: 15; left: 50%; bottom: calc(28px + env(safe-area-inset-bottom));
  translate: -50% 8px; opacity: 0; pointer-events: none;
  padding: 8px 18px; background: var(--ink); color: var(--paper); border-radius: 24px;
  font-size: 14px; box-shadow: 0 4px 16px #051b3f22; transition: opacity .18s, translate .2s;
}
.notice.shown { translate: -50% 0; opacity: 1; }
main.shell { scroll-margin-top: var(--bar); }
main.shell:not(.reader), main.shell + footer { width: var(--home-width); }
main.shell + footer { margin-top: 64px; }
main.shell:has(> .manual-reader) { width: min(95%, 1450px); }
@media(max-width: 720px) { main.shell:has(> .manual-reader) { width: calc(100% - 40px); } }
footer {
  margin-top: 82px; border-top: 1px solid var(--line); padding: 28px 0 36px;
  display: flex; flex-wrap: wrap; align-items: center; gap: 28px; color: var(--muted); font-size: 14px;
}
footer a { display: inline-flex; align-items: center; gap: 5px; }
footer a:first-child { margin-right: auto; font-weight: 650; }
footer a:hover { color: var(--ink); }
main:not(.shell) + footer {
  width: var(--home-width); margin-top: clamp(30px, 5svh, 50px); padding-block: 22px; font-size: 13px;
}
.document { max-width: 760px; margin: 34px auto 0; }
@media(max-width: 550px) {
  footer { gap: 12px; font-size: 12px; flex-wrap: wrap; }
  main:not(.shell) + footer { margin-top: 20px; padding-block: 16px; font-size: 12px; }
  footer a:last-child { display: none; }
}
</style>

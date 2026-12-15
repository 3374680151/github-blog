<script setup lang="ts">
import { shallowRef } from 'vue'
import { RouteLink, useRouter, withBase } from 'vuepress/client'
import { ArrowRight, Search } from '@lucide/vue'

const term = shallowRef('')
const router = useRouter()
function search() {
  router.push({ path: '/categories/', query: { q: term.value.trim() || undefined } })
}
</script>

<template>
  <main class="lost">
    <RouteLink to="/" aria-label="CodeSeed 首页"><img :src="withBase('/mark.svg')" width="52" height="54" alt="" /></RouteLink>
    <div class="eyebrow">CodeSeed / 404</div>
    <h1>没找到这一页</h1>
    <p>链接可能已经失效。试试搜索文章标题或代码片段。</p>
    <form role="search" @submit.prevent="search">
      <Search :size="18" />
      <input v-model="term" aria-label="搜索关键词" type="search" placeholder="搜索文章、代码或标签" />
      <button aria-label="搜索文章"><ArrowRight :size="19" /></button>
    </form>
    <nav>
      <RouteLink to="/categories/">全部文章</RouteLink>
      <RouteLink to="/topics/">浏览分类</RouteLink>
      <RouteLink to="/">返回首页</RouteLink>
    </nav>
  </main>
</template>

<style scoped>
.lost { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; align-content: center; gap: 14px; padding: 24px; text-align: center; min-height: 90vh; }
.lost img { margin-bottom: 12px; }
.lost p { color: var(--muted); }
form { display: flex; align-items: center; gap: 10px; width: min(100%, 426px); padding: 5px 5px 5px 16px; border: 1px solid var(--line); border-radius: 14px; margin: 12px 0; }
form:focus-within { border-color: var(--accent); }
input { background: none; flex: 1; min-width: 0; border: 0; outline: 0; }
button { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 10px; background: var(--accent); color: var(--paper); }
nav { display: flex; gap: 22px; font-size: 14px; color: var(--accent); }
nav a:hover { text-decoration: underline; text-underline-offset: 4px; }
</style>

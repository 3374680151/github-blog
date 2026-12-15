<script setup lang="ts">
import { computed } from 'vue'
import { Content, RouteLink, withBase } from 'vuepress/client'
import { ArrowUpRight, BookOpen, CalendarDays, Files, Layers } from '@lucide/vue'
import { type Post } from '../posts'
import { topicGroups } from '../data/topics'
import PageHeading from '../components/PageHeading.vue'

const props = defineProps<{ posts: Post[] }>()
const groups = computed(() => topicGroups(props.posts))
const links = computed(() => [
  { to: '/categories/', label: '技术文章', detail: props.posts.length + ' 篇', icon: Files },
  { to: '/topics/', label: '技术分类', detail: groups.value.length + ' 个', icon: Layers },
  { to: '/handbooks/', label: '技术手册', detail: groups.value.flatMap(group => group.books).length + ' 本', icon: BookOpen },
  { to: '/archives/', label: '文章归档', detail: props.posts[0]?.date.slice(0, 4), icon: CalendarDays },
])
</script>

<template>
  <div class="about">
    <div>
      <PageHeading />
      <div class="prose"><Content /></div>
    </div>
    <aside>
      <img :src="withBase('/images/lab.webp')" alt="" width="320" height="213" />
      <RouteLink v-for="link in links" :key="link.to" :to="link.to">
        <component :is="link.icon" :size="17" />{{ link.label }}
        <small>{{ link.detail }}</small><ArrowUpRight :size="16" />
      </RouteLink>
    </aside>
  </div>
</template>

<style scoped lang="scss">
.about { display: grid; grid-template-columns: minmax(0, 1fr) 29%; gap: 10%; align-items: start; }
.prose :deep(h2) { font-size: 22px; }
.prose :deep(ul) { list-style: none; padding: 0; margin: 16px 0 24px; }
.prose :deep(li) { padding: 15px 0; border-top: 1px solid var(--line); margin: 0; font-size: 16px; color: var(--muted); text-wrap: pretty; }
.prose :deep(li:last-child) { border-bottom: 1px solid var(--line); }
.prose :deep(li a) { font-weight: 600; text-decoration: none; margin-right: 8px; }
.prose :deep(li a:hover) { text-decoration: underline; }
aside { margin-top: 48px; padding: 24px; background: var(--tint); border-radius: 18px; }
img { width: 100%; height: auto; margin: 0 auto 24px; }
aside a { display: flex; align-items: center; gap: 10px; min-height: 52px; border-top: 1px solid var(--line); font-size: 15px; }
aside small { margin-left: auto; color: var(--muted); font-size: 13px; }
aside a:hover { color: var(--accent); }
@media(max-width: 900px) {
  .about { display: block; }
  .prose :deep(li a) { display: block; margin: 0 0 3px; }
  aside { margin-top: 26px; padding: 16px; }
  img { max-width: 190px; margin-bottom: 16px; }
}
</style>

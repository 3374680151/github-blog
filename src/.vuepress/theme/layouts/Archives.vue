<script setup lang="ts">
import { computed, shallowRef, onMounted, watch } from 'vue'
import { RouteLink, useRoute, useRouter, withoutScrollRestoration } from 'vuepress/client'
import { ArrowUpRight, ChevronDown } from '@lucide/vue'
import { categoriesOf, categoryLink, colorOf, type Post } from '../posts'
import CategoryFilter from '../components/CategoryFilter.vue'
import PageHeading from '../components/PageHeading.vue'

const props = defineProps<{ posts: Post[] }>()
const category = shallowRef('')
const categories = computed(() => categoriesOf(props.posts))
const route = useRoute()
const router = useRouter()
function readCategory() {
  category.value = categories.value.find(name => name === route.query.category) ?? ''
}
onMounted(readCategory)
watch(() => route.query.category, readCategory)
function selectCategory(name: string) {
  router.push(withoutScrollRestoration({ path: route.path, query: { category: name || undefined } }))
}
const visible = computed(() => props.posts.filter(post => !category.value || category.value === post.category))
const years = computed(() => {
  const years = new Map<string, Map<string, Post[]>>()
  for (const post of visible.value) {
    const year = post.date.slice(0, 4) || '无日期'
    const month = post.date ? Number(post.date.slice(5, 7)) + ' 月' : '未标注日期'
    const months = years.get(year) ?? new Map<string, Post[]>()
    const items = months.get(month) ?? []
    items.push(post)
    months.set(month, items)
    years.set(year, months)
  }
  return Array.from(years, ([year, months]) => ({
    year, months: [...months], count: [...months.values()].reduce((total, items) => total + items.length, 0),
  }))
})
</script>

<template>
  <PageHeading :subtitle="'共 ' + visible.length + ' 篇文章，按发布时间排列'">
    <CategoryFilter :names="categories" :active="category" @select="selectCategory" />
  </PageHeading>
  <section v-for="{ year, count, months } in years" :id="'year-' + year" :key="year" class="year">
    <h2>{{ year }}<small>{{ count }} 篇</small></h2>
    <div class="timeline">
      <details v-for="[month, items] in months" :key="month" open>
        <summary>{{ month }} <small>{{ items.length }} 篇</small><ChevronDown :size="16" /></summary>
        <div v-for="post in items" :key="post.path" class="entry">
          <RouteLink :to="post.path" class="article">
            <time v-if="post.date" :datetime="post.date">{{ post.date.slice(5).replace('-', '.') }}</time>
            {{ post.title }}
          </RouteLink>
          <RouteLink class="category" :style="{ '--category': colorOf(post.category) }" :to="categoryLink(post.category)">{{ post.category }}</RouteLink>
          <ArrowUpRight :size="16" aria-hidden="true" />
        </div>
      </details>
    </div>
  </section>
  <p v-if="!posts.length">还没有发布文章。</p>
</template>

<style scoped lang="scss">
h2, summary, .entry, .article { display: flex; align-items: center; gap: 12px; }
.year { display: grid; grid-template-columns: 21% minmax(0, 1fr); gap: 6%; padding: 22px 0; border-top: 1px solid var(--line); align-items: start; }
h2 { position: sticky; top: calc(var(--bar) + 22px); font-size: 30px; letter-spacing: -.025em; line-height: 1.55; }
small { font-size: 13px; font-weight: 450; letter-spacing: normal; color: var(--muted); }
.timeline { padding-left: 28px; border-left: 1px solid var(--line); }
details + details { margin-top: 20px; }
summary {
  min-height: 46px; cursor: pointer; list-style: none; position: relative; font-weight: 600; font-size: 19px;
  &::-webkit-details-marker { display: none; }
  &::before { content: ''; position: absolute; left: -34px; width: 11px; height: 11px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 5px var(--paper); }
}
summary svg { margin-left: auto; color: var(--muted); }
details:not([open]) summary svg { transform: rotate(-90deg); }
.entry { gap: 24px; color: var(--muted); }
.entry + .entry { border-top: 1px solid var(--line); }
.article { flex: 1; gap: 24px; padding-block: 14px; color: var(--ink); font-weight: 510; overflow-wrap: anywhere; }
time { font: 13px var(--mono); color: var(--muted); }
.category { font-size: 13px; font-weight: 500; }
a:hover, summary:hover, .entry:has(.article:hover) > svg { color: var(--accent); }
@media(max-width: 780px) {
  .year { display: block; padding: 16px 0; }
  h2 { position: static; font-size: 23px; margin-bottom: 8px; }
  .timeline { margin-left: 6px; padding-left: 20px; }
  summary { font-size: 17px; }
  summary::before { left: -26px; }
  .article { gap: 12px; font-size: 15px; }
  .entry { gap: 12px; }
  .entry > svg { display: none; }
  .category { font-size: 12px; }
}
@media(max-width: 540px) {
  .entry { position: relative; }
  .article { display: block; padding-block: 10px 14px; }
  time { display: block; margin-bottom: 6px; line-height: 22px; }
  .category { position: absolute; top: 0; right: 0; min-height: 42px; }
}
</style>

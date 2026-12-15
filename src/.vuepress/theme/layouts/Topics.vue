<script setup lang="ts">
import { computed, onMounted, shallowRef, toRef } from 'vue'
import { RouteLink, useRoute, useRouter, withoutScrollRestoration } from 'vuepress/client'
import { ArrowRight, ArrowUpRight, Search, SearchX } from '@lucide/vue'
import { bookLink, categoryLink } from '../posts'
import { manualsOf, matchChapter } from '../data/manuals'
import CategoryFilter from '../components/CategoryFilter.vue'
import type { TopicGroup } from '../data/topics'
import PageHeading from '../components/PageHeading.vue'
import TopicArticles from '../components/TopicArticles.vue'
import TopicArt from '../components/TopicArt.vue'
import TrackIcon from '../components/TrackIcon.vue'

const props = defineProps<{ groups: TopicGroup[] }>()
const route = useRoute()
const router = useRouter()
const ready = shallowRef(false)
onMounted(() => {
  ready.value = true
  // 兼容原来从分类页打开的手册链接。
  if (route.query.book) router.replace({ path: '/handbooks/', query: route.query, hash: route.hash })
})
const groups = toRef(props, 'groups')
const names = computed(() => groups.value.map(group => group.category))
const category = computed(() => ready.value && groups.value.some(group => group.category === route.query.category)
  ? String(route.query.category) : '')
const term = computed(() => ready.value ? String(route.query.q ?? '') : '')
const words = computed(() => term.value.toLowerCase().trim().split(/\s+/).filter(Boolean))

function update(query: { category?: string; q?: string }, replace = false) {
  const target = withoutScrollRestoration({ path: route.path, query: { ...route.query, ...query } })
  if (replace) router.replace(target)
  else router.push(target)
}
function search(event: Event) {
  if (!(event as InputEvent).isComposing) update({ q: (event.target as HTMLInputElement).value || undefined }, true)
}

const visible = computed(() => groups.value.flatMap(group => {
  if (category.value && group.category !== category.value) return []
  const paths = new Set<string>()
  const entries = manualsOf([group]).filter(book => book.kind === 'topic').map(book => {
    const items = book.chapters.flatMap(post => {
      const hit = matchChapter(book, post, words.value)
      if (!hit) return []
      paths.add(post.path)
      return [{ post, section: hit === true ? undefined : hit }]
    })
    const folder = book.chapters[0].folders[0]
    const parent = group.books.find(item => item.title === book.chapters[0].series)
    const part = parent?.contents.children.find(item => item.title === folder)
    const isPart = parent && part && part.count === book.chapters.length
      && book.chapters.every(post => post.series === parent.title && post.folders[0] === folder)
    const target = isPart ? bookLink(parent.id) + '#' + part.id : bookLink(book.id)
    return { id: book.id, title: book.title, items, target, collection: isPart ? undefined : book.id }
  }).filter(entry => entry.items.length)
  return entries.length ? [{ ...group, entries, count: paths.size }] : []
}))
const summary = computed(() => {
  const count = visible.value.reduce((n, group) => n + group.count, 0)
  const topics = visible.value.reduce((n, group) => n + group.entries.length, 0)
  return visible.value.length + ' 个方向 · ' + topics + ' 个专题 · ' + count + ' 篇文章'
})
</script>

<template>
  <PageHeading :subtitle="summary">
    <label class="search">
      <Search :size="17" />
      <input type="search" :value="term" aria-label="筛选专题" placeholder="搜索专题、文章或小节"
        @input="search" @compositionend="search" />
    </label>
  </PageHeading>
  <CategoryFilter v-if="groups.length" class="filters" :names="names" :active="category"
    @select="update({ category: $event || undefined })" />
  <section v-for="group in visible" :key="group.id" :id="group.id" class="direction-row"
    :style="{ '--tone': group.color }" :aria-label="group.category">
    <header class="overview">
      <TopicArt :icon="group.icon" />
      <h2>
        <RouteLink :to="categoryLink(group.category)">
          <TrackIcon :id="group.icon" :size="23" />{{ group.category }}
        </RouteLink>
      </h2>
      <p>{{ group.entries.length }} 个专题 · {{ group.count }} 篇</p>
      <RouteLink v-if="group.books.length" :to="group.books.length === 1 ? bookLink(group.books[0].id) : '/handbooks/'" class="series">{{ group.books.length === 1 ? '手册目录' : '全部手册' }} <ArrowRight :size="15" /></RouteLink>
    </header>
    <div class="topics">
      <div v-for="entry in group.entries" :key="entry.id" class="subject">
        <h3>
          <RouteLink :to="entry.target">{{ entry.title }} <ArrowUpRight :size="15" /></RouteLink>
        </h3>
        <TopicArticles :collection="entry.collection" :items="entry.items" :searching="!!words.length" />
      </div>
    </div>
  </section>
  <div v-if="!visible.length" class="empty" role="status">
    <SearchX :size="28" />
    <p>{{ groups.length ? '没有找到匹配的专题或文章' : '还没有发布文章' }}</p>
    <button v-if="groups.length" @click="update({ category: undefined, q: undefined })">清除筛选</button>
  </div>
</template>

<style scoped lang="scss">
label, h2 a, h3 a, .series { display: flex; align-items: center; }
.page-heading { margin-bottom: 18px; }
.filters { margin: 18px 0 22px; }
.search { min-height: 44px; width: 300px; padding: 0 14px; gap: 8px; color: var(--muted); background: var(--tint); border-radius: 10px; font-size: 14px; }
.search:focus-within { outline: 2px solid var(--sun); }
input { min-width: 0; width: 100%; border: 0; background: transparent; outline: 0; color: var(--ink); }
input::placeholder { color: var(--muted); }
.direction-row {
  --color: color-mix(in srgb, var(--tone) 82%, var(--ink));
  display: grid; grid-template-columns: 25% minmax(0, 1fr); gap: 5%;
  padding: 23px 0; border-top: 1px solid var(--line); overflow-wrap: anywhere;
}
:root[data-theme=dark] .direction-row { --color: color-mix(in srgb, var(--tone) 48%, var(--ink)); }
.overview {
  position: relative; isolation: isolate; align-self: start; overflow: hidden;
  padding: 20px; min-height: 148px; border-radius: 14px;
  background: color-mix(in srgb, var(--tone) 7%, var(--paper));
}
.overview .art {
  position: absolute; z-index: -1; width: 80%; height: auto; right: -19%; bottom: -8%;
  background: none; mask-image: radial-gradient(ellipse closest-side, #000 70%, transparent);
}
h2 { font-size: 21px; line-height: 1.5; letter-spacing: -.02em; }
h2 a { gap: 10px; width: fit-content; }
h2 svg, .series, h3 svg, a:hover { color: var(--color); }
.overview p { font-size: 13px; color: var(--muted); margin-top: 4px; }
.series { width: fit-content; margin-top: 16px; gap: 6px; font-size: 14px; font-weight: 540; }
.series:hover, h3 a:hover { text-decoration: underline; text-underline-offset: 4px; }
.subject { display: grid; grid-template-columns: 26% minmax(0, 1fr); gap: 4%; align-items: start; }
.subject + .subject { border-top: 1px solid var(--line); margin-top: 9px; padding-top: 9px; }
h3 { font-size: 16px; font-weight: 600; }
h3 a { gap: 6px; min-height: 44px; width: fit-content; }
.empty { display: grid; justify-items: center; padding: 56px 0; gap: 12px; color: var(--muted); }
.empty button { color: var(--accent); min-height: 44px; }
@media(max-width: 1070px) {
  .direction-row { grid-template-columns: 26% minmax(0, 1fr); gap: 3%; }
  .overview { padding: 16px; }
  .subject { grid-template-columns: 160px minmax(0, 1fr); gap: 10px; }
  .overview .art { bottom: 0; }
}
@media(max-width: 910px) {
  .subject { display: block; }
  .subject + .subject { border: 0; padding: 0; }
  .overview { position: sticky; top: calc(var(--bar) + 20px); }
}
@media(max-width: 760px) {
  .page-heading { margin-bottom: 6px; }
  .filters { margin-block: 14px; }
  .search { width: 100%; padding-inline: 12px; }
  input { font-size: 16px; }
  input::placeholder { font-size: 14px; }
  .direction-row { display: block; border: 0; padding: 0; }
  .direction-row + .direction-row { margin-top: 20px; }
  .overview { position: relative; top: auto; display: grid; grid-template-columns: 1fr auto; align-items: center; min-height: 0; padding: 10px 16px; border-radius: 12px; }
  .overview .art { width: 144px; right: 17%; bottom: -10px; opacity: .8; }
  h2 { font-size: 19px; }
  h2 a { gap: 7px; }
  h2 svg { width: 20px; }
  .overview p { margin-top: 0; font-size: 12px; }
  .series { grid-column: 2; grid-row: 1 / 3; margin: 0; min-height: 44px; font-size: 13px; }
  .topics { margin: 8px 4px 0; }
  .subject + .subject { margin-top: 5px; }
}
@media(max-width: 540px) {
  .overview .art { right: 19%; width: 130px; }
}
</style>

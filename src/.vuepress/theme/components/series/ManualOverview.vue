<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { ArrowRight, X } from '@lucide/vue'
import { bookLink } from '../../posts'
import { chapterLink, chapterTree, matchChapter, type Manual } from '../../data/manuals'
import { useLibrary } from '../../composables/useLibrary'
import ManualReader from './ManualReader.vue'
import ChapterList from './ChapterList.vue'

const props = defineProps<{ book: Manual; manuals: Manual[]; query: string; words: string[] }>()
defineEmits<{ clear: [] }>()
const { library, resume } = useLibrary()
const reading = computed(() => {
  const list = props.book.chapters
  if (props.words.length) {
    for (const chapter of list) {
      const hit = matchChapter(props.book, chapter, props.words)
      if (hit) return {
        to: chapterLink(props.book, chapter, hit === true ? '' : hit.link),
        title: hit === true ? chapter.title : hit.title,
        label: hit === true ? '阅读匹配文章' : '直达小节',
      }
    }
  }
  const pending = list.filter(post => !library.value.finished.includes(post.path))
  const recent = resume(pending)
  const next = recent?.post ?? pending[0] ?? list[0]
  return {
    to: chapterLink(props.book, next, recent?.section?.link),
    title: next.title,
    label: !pending.length ? '重新阅读' : recent || pending.length < list.length ? '继续阅读' : '开始阅读',
  }
})
const tree = computed(() => chapterTree(props.book, props.words))
const related = computed(() => props.manuals.filter(item => item.category === props.book.category && item.id !== props.book.id))
const sections = computed(() => [
  { title: props.book.kind === 'series' ? '章节目录' : '文章目录', link: '#chapters', children: tree.value.children.map(item => ({ title: item.title, link: '#' + item.id })) },
  ...(related.value.length ? [{ title: '延伸阅读', link: '#further', children: [] }] : []),
])
</script>

<template>
  <ManualReader :book="book" :title="book.title" :sections="sections">
    <button v-if="words.length" class="clear" @click="$emit('clear')">搜索「{{ query }}」 · 显示全部 <X :size="14" /></button>
    <ChapterList :book="book" :tree="tree" :title="sections[0].title" />
    <template v-if="related.length">
      <h2 id="further">延伸阅读</h2>
      <ul>
        <li v-for="item in related" :key="item.id">
          <RouteLink :to="bookLink(item.id)">{{ item.title }}</RouteLink>
        </li>
      </ul>
    </template>
    <template #bottom>
      <RouteLink class="start" :to="reading.to">
        <small>{{ reading.label }} <ArrowRight :size="15" /></small>{{ reading.title }}
      </RouteLink>
    </template>
  </ManualReader>
</template>

<style scoped lang="scss">
.clear, small { display: flex; align-items: center; gap: 7px; color: var(--muted); font-size: 14px; }
.clear { min-height: 44px; }
.start {
  display: block; margin: 42px 0 0 auto; padding: 18px 21px; width: fit-content; max-width: 100%;
  border: 1px solid var(--line); border-radius: 12px; text-align: right; background: var(--panel); font-weight: 550;
}
small { justify-content: flex-end; margin-bottom: 4px; font-weight: 450; }
.start:hover, .clear:hover { color: var(--accent); border-color: var(--accent); }
</style>

<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { Bookmark, Check, Clock3, CornerDownRight } from '@lucide/vue'
import { colorOf, formatDate, trackOf, type Heading, type Post } from '../../posts'
import { useLibrary } from '../../composables/useLibrary'
import TopicArt from '../TopicArt.vue'

const props = defineProps<{ post: Post; heading?: Heading; compact: boolean; tag: string }>()
defineEmits<{ category: [name: string]; tag: [name: string] }>()
const { library, toggle } = useLibrary()
const saved = computed(() => library.value.saved.includes(props.post.path))
const target = computed(() => props.post.path + (props.heading?.link ?? ''))
</script>

<template>
  <article :class="{ compact }" :style="{ '--tone': colorOf(post.category) }">
    <div class="info">
      <div class="byline">
        <button class="category" :style="{ '--category': 'var(--tone)' }" @click="$emit('category', post.category)">
          {{ post.category }}
        </button>
        <time v-if="post.date" :datetime="post.date">{{ formatDate(post.date) }}</time>
        <span><Clock3 :size="13" />{{ post.minutes }} 分钟</span>
        <span v-if="library.finished.includes(post.path)" class="done"><Check :size="14" />已读</span>
      </div>
      <h2><RouteLink :to="target">{{ post.title }}</RouteLink></h2>
      <p v-if="!compact && post.description">{{ post.description }}</p>
      <RouteLink v-if="heading" class="match" :to="target">
        <CornerDownRight :size="15" />{{ heading.title }}
      </RouteLink>
      <div v-if="!compact" class="tags">
        <button v-for="name in post.tags" :key="name" :aria-pressed="name === tag" @click="$emit('tag', name)">#{{ name }}</button>
      </div>
      <button class="save" :aria-pressed="saved" :aria-label="(saved ? '取消收藏 ' : '收藏文章 ') + post.title"
        :title="saved ? '取消收藏' : '收藏文章'" @click="toggle('saved', post.path)"><Bookmark :size="17" /></button>
    </div>
    <RouteLink v-if="!compact" :to="target" :aria-label="post.title" class="cover" tabindex="-1">
      <TopicArt :icon="trackOf(post.category)?.id ?? 'book'" :chapter="post.chapter" />
    </RouteLink>
  </article>
</template>

<style scoped lang="scss">
article {
  display: flex; gap: clamp(20px, 2vw, 32px); align-items: center; padding: 24px 0;
  border-bottom: 1px solid var(--line); overflow-wrap: anywhere;
}
.info { position: relative; flex: 1; min-width: 0; }
.byline, .byline span, .tags, .match { display: flex; align-items: center; }
.byline {
  flex-wrap: wrap; font-size: 13px; color: var(--muted); gap: 4px 14px;
  .category { font-size: inherit; }
  span { gap: 5px; }
  time { font-variant-numeric: tabular-nums; }
  time::before { content: ''; display: inline-block; height: 10px; border-left: 1px solid var(--line); margin-right: 14px; }
}
h2 { margin: 7px 0 6px; font-size: clamp(19px, 1.63vw, 23px); line-height: 1.45; letter-spacing: -.02em; font-weight: 650; }
h2 a { transition: color .16s; }
p { font-size: 15px; line-height: 1.72; color: var(--muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.cover { width: 24%; max-width: 204px; aspect-ratio: 1.56; border-radius: 12px; overflow: hidden; }
.cover svg { transition: transform .22s; }
.cover:hover svg { transform: scale(1.045); }
.tags { flex-wrap: wrap; margin-top: 8px; gap: 2px 16px; padding-right: 36px; min-height: 27px; }
.tags button { color: var(--muted); font-size: 13px; min-height: 27px; }
.save { position: absolute; right: -8px; bottom: -5px; color: var(--muted); width: 36px; height: 36px; display: grid; place-items: center; }
.save[aria-pressed=true] svg { color: var(--accent); fill: currentColor; }
.match { gap: 6px; font-size: 14px; margin-top: 6px; }
article:has(.cover:hover) h2, h2 a:hover, button:hover, button[aria-pressed=true], .done, .match { color: var(--accent); }
.compact {
  padding: 15px 0;
  .info { padding-right: 40px; }
  h2 { margin: 4px 0 0; font-size: 18px; }
  .save { top: calc(50% - 18px); }
}
@media(max-width: 1030px) { .cover { max-width: 175px; } }
@media(max-width: 650px) {
  article { padding: 18px 0 12px; position: relative; gap: 0; }
  .info { position: static; }
  .byline { font-size: 12px; gap: 4px 10px; min-height: 24px; padding-right: 34px; }
  .byline time::before { margin-right: 10px; }
  .cover { display: none; }
  h2 { font-size: 18px; margin: 6px 0; }
  p { font-size: 14px; }
  .save { width: 44px; height: 44px; right: -12px; top: 8px; }
  .tags { margin: 2px 0 -4px; gap: 0 14px; padding: 0; }
  .tags button { font-size: 12px; min-height: 36px; }
  .compact .save { top: calc(50% - 22px); }
  .compact h2 { font-size: 16px; }
  .compact .byline { padding-right: 0; }
}
</style>

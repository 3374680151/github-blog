<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { Bookmark, Check, Clock3, CornerDownRight } from '@lucide/vue'
import { formatDate, type Heading, type Post } from '../../posts'
import { useLibrary } from '../../composables/useLibrary'

const props = defineProps<{ post: Post; heading?: Heading; compact: boolean; tag: string; showCategory: boolean }>()
defineEmits<{ tag: [name: string]; category: [name: string] }>()
const { library, toggle } = useLibrary()
const saved = computed(() => library.value.saved.includes(props.post.path))
const target = computed(() => props.post.path + (props.heading?.link ?? ''))
const summary = computed(() => props.post.description || props.post.excerpt)
const tags = computed(() => props.post.tags.filter(name => !props.showCategory || name !== props.post.category))
</script>

<template>
  <article :class="{ compact }">
    <div class="title">
      <h2><RouteLink :to="target" :title="post.shortTitle ? post.title : undefined">{{ post.shortTitle || post.title }}</RouteLink></h2>
      <button class="save" :aria-pressed="saved" :aria-label="(saved ? '取消收藏 ' : '收藏文章 ') + post.title"
        :title="saved ? '取消收藏' : '收藏文章'" @click="toggle('saved', post.path)"><Bookmark :size="18" /></button>
    </div>
    <p v-if="!compact && summary">{{ summary }}</p>
    <RouteLink v-if="heading" class="match" :to="target">
      <CornerDownRight :size="15" />{{ heading.title }}
    </RouteLink>
    <div class="byline">
      <button v-if="showCategory" class="direction" @click="$emit('category', post.category)">{{ post.category }}</button>
      <button v-for="name in tags" :key="name" :aria-pressed="name === tag" @click="$emit('tag', name)">{{ name }}</button>
      <time v-if="post.date" :datetime="post.date">{{ formatDate(post.date) }}</time>
      <span><Clock3 :size="14" />{{ post.minutes }} 分钟</span>
      <span v-if="library.finished.includes(post.path)" class="done"><Check :size="14" />已读</span>
    </div>
  </article>
</template>

<style scoped lang="scss">
article { padding: 23px 0 22px; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
.title, .byline, .byline span, .match { display: flex; align-items: center; }
.title { position: relative; padding-right: 42px; }
h2 { font-size: 21px; font-weight: 640; line-height: 1.45; letter-spacing: -.018em; }
h2 a { transition: color .16s; }
.save {
  position: absolute; right: -8px; top: -7px; width: 44px; height: 44px; display: grid; place-items: center;
  color: color-mix(in srgb, var(--muted) 85%, var(--panel)); border-radius: 9px;
}
.save[aria-pressed=true] svg { fill: currentColor; }
h2 a:hover, .save:hover, .save[aria-pressed=true], .done, .match { color: var(--accent); }
p {
  margin-top: 7px; color: color-mix(in srgb, var(--muted) 88%, var(--ink)); font-size: 15px; line-height: 1.65;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-wrap: pretty;
}
.match { gap: 6px; font-size: 14px; margin-top: 7px; }
.match:hover { text-decoration: underline; }
.byline {
  flex-wrap: wrap; gap: 6px 15px; color: var(--muted); font-size: 13px; margin-top: 12px;
  span { gap: 5px; }
  time { font-variant-numeric: tabular-nums; }
  button { position: relative; padding: 0 8px; font-size: 12px; line-height: 23px; border-radius: 5px; background: var(--selected); color: var(--accent); }
  .direction { color: var(--muted); background: var(--tint); }
  button::after { content: ''; position: absolute; inset: -5px 0; }
  button:hover, button[aria-pressed=true] { box-shadow: inset 0 0 0 1px var(--accent); }
}
.compact {
  padding: 14px 0;
  h2 { font-size: 18px; }
  .byline { margin-top: 6px; }
}
@media(max-width: 720px) {
  article { padding: 20px 0; }
  h2 { font-size: 18px; }
  .save { right: -11px; top: -9px; }
  p { font-size: 14px; }
  .byline { font-size: 12px; margin-top: 11px; gap: 6px 12px; }
  .compact h2 { font-size: 16px; }
}
</style>

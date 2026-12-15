<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { RouteLink } from 'vuepress/client'
import { ChevronDown } from '@lucide/vue'
import { formatDate, readingLink, type Heading, type Post } from '../posts'

const props = defineProps<{
  items: { post: Post; section?: Heading }[]
  searching: boolean
  collection?: string
}>()
const expanded = shallowRef(false)
const open = shallowRef('')
const preview = 3
const rows = computed(() => expanded.value || props.searching ? props.items : props.items.slice(0, preview))
</script>

<template>
  <ul>
    <li v-for="{ post, section } in rows" :key="post.path">
      <div class="row">
        <RouteLink :to="readingLink(post.path, collection, section?.link)">
          <span>{{ post.title }}<em v-if="section"> · {{ section.title }}</em></span>
          <time v-if="post.date" :datetime="post.date">{{ formatDate(post.date) }}</time>
        </RouteLink>
        <button v-if="post.sections.length" :aria-expanded="open === post.path"
          :aria-label="post.title + '的小节目录'" title="小节目录" @click="open = open === post.path ? '' : post.path">
          <ChevronDown :size="16" />
        </button>
      </div>
      <Transition name="fold">
        <div v-if="open === post.path">
          <div class="sections">
            <div v-for="heading in post.sections" :key="heading.link">
              <RouteLink :to="readingLink(post.path, collection, heading.link)">{{ heading.title }}</RouteLink>
              <RouteLink v-for="child in heading.children" :key="child.link" class="sub" :style="{ paddingLeft: (child.depth ?? 1) * 14 + 'px' }" :to="readingLink(post.path, collection, child.link)">
                {{ child.title }}
              </RouteLink>
            </div>
          </div>
        </div>
      </Transition>
    </li>
    <li v-if="!searching && items.length > preview">
      <button class="more" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? '收起' : '展开其余 ' + (items.length - preview) + ' 篇' }} <ChevronDown :size="15" />
      </button>
    </li>
  </ul>
</template>

<style scoped lang="scss">
ul { --branch: color-mix(in srgb, var(--tone) 26%, var(--line)); padding: 0; margin: 0; list-style: none; }
li { position: relative; padding-left: 24px; }
li::before, li::after { content: ''; position: absolute; background: var(--branch); }
li::before { left: 0; width: 1px; top: 0; bottom: 0; }
li:first-child::before { top: 22px; }
li:last-child::before { bottom: calc(100% - 22px); }
li::after { left: 0; height: 1px; width: 12px; top: 22px; }
.row, .row a, button { display: flex; align-items: center; }
.row a { min-height: 44px; flex: 1; padding: 8px 0; gap: 14px; font-size: 15px; }
.row a span { text-wrap: pretty; }
time { margin-left: auto; flex: none; font: 13px var(--mono); color: var(--muted); }
em { font-style: normal; }
button { min-height: 44px; color: var(--muted); }
.row button { justify-content: center; width: 44px; margin-right: -10px; }
button svg { transition: transform .18s; }
button[aria-expanded=true] svg { transform: rotate(180deg); }
.more { font-size: 14px; gap: 6px; }
.sections { margin: 2px 0 10px 3px; border-left: 1px solid var(--branch); padding-left: 16px; }
.sections a { display: block; padding-block: 6px; color: var(--muted); font-size: 14px; }
.sections .sub { padding-left: 16px; font-size: 13px; }
em, .more, button[aria-expanded=true], button:hover, a:hover, .sections a:hover { color: var(--color); }
@media(max-width: 1070px) { time { font-size: 12px; } }
@media(max-width: 910px) {
  ul { margin-left: 6px; }
  li:first-child::before { top: 0; }
  .row a { padding-block: 6px; }
  .sections a { min-height: 44px; padding-block: 10px; }
}
@media(max-width: 540px) {
  time { display: none; }
  li { padding-left: 20px; }
}
</style>

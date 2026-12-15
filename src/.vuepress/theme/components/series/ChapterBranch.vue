<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { Check, ChevronDown, ChevronRight } from '@lucide/vue'
import type { Branch, Post } from '../../posts'
import { chapterLink, type Manual } from '../../data/manuals'
import { useLibrary } from '../../composables/useLibrary'

const props = defineProps<{
  book: Manual; tree: Branch; sidebar?: boolean; current?: Post; depth?: number; opened?: Set<string>
}>()
const emit = defineEmits<{ navigate: []; toggle: [path: string] }>()
const { library } = useLibrary()
const level = computed(() => props.depth ?? 0)
</script>

<template>
  <div class="branch" :class="{ side: sidebar, nested: level > 1 }">
    <div v-for="{ post, number, section } in tree.rows" :key="post.path" class="entry">
      <div class="line">
        <RouteLink class="document" :to="chapterLink(book, post)" :title="post.title"
          :aria-current="current?.path === post.path ? 'page' : undefined" @click="emit('navigate')">
          <span class="number">{{ String(number).padStart(2, '0') }}</span>
          <span>{{ post.shortTitle || post.title }}</span>
          <Check v-if="library.finished.includes(post.path)" :size="15" aria-label="已读" />
        </RouteLink>
        <button v-if="!sidebar && post.sections.length" :aria-label="post.title + '的小节目录'" title="小节目录"
          :aria-expanded="opened?.has(post.path)" @click="emit('toggle', post.path)"><ChevronDown :size="16" /></button>
      </div>
      <Transition name="fold">
        <div v-if="!sidebar && opened?.has(post.path)">
          <div class="sections">
            <div v-for="item in post.sections" :key="item.link">
              <RouteLink :class="{ match: section === item }" :to="chapterLink(book, post, item.link)">{{ item.title }}</RouteLink>
              <RouteLink v-for="child in item.children" :key="child.link" class="sub" :style="{ '--depth': child.depth }"
                :class="{ match: section === child }" :to="chapterLink(book, post, child.link)">{{ child.title }}</RouteLink>
            </div>
          </div>
        </div>
      </Transition>
    </div>
    <template v-for="child in tree.children" :key="child.id">
      <details v-if="sidebar" :open="current?.folders[level] === child.title">
        <summary><ChevronRight :size="14" /><span>{{ child.title }}</span><small>{{ child.count }}</small></summary>
        <ChapterBranch :tree="child" :book="book" :current="current" :depth="level + 1" sidebar @navigate="emit('navigate')" />
      </details>
      <section v-else>
        <h3 :id="child.id">{{ child.title }} <small>{{ child.count }} 篇</small></h3>
        <ChapterBranch :tree="child" :book="book" :depth="level + 1" :opened="opened" @toggle="emit('toggle', $event)" />
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
.branch { font-size: 16px; line-height: 1.55; }
.nested { margin-left: 7px; padding-left: 7px; border-left: 1px solid var(--line); }
.line, .document, button, summary, .branch h3 { display: flex; align-items: center; }
.line { gap: 6px; }
.branch .document {
  flex: 1; min-width: 0; gap: 12px; min-height: 40px; padding: 7px 0; color: var(--ink);
  text-decoration: none; overflow-wrap: anywhere;
}
.number { flex: none; white-space: nowrap; font: 12px var(--mono); color: var(--muted); }
.document svg, .document:hover, .document:hover .number, button:hover, button[aria-expanded=true], summary:hover { color: var(--accent); }
svg { flex: none; }
button { justify-content: center; min-height: 40px; width: 40px; color: var(--muted); }
button[aria-expanded=true] svg { transform: rotate(180deg); }
.branch h3 {
  margin: 18px 0 4px; padding: 7px 0; gap: 10px; font-size: 16px;
  border-bottom: 1px solid var(--line); font-weight: 620;
}
.branch h3:target { color: var(--accent); border-color: var(--accent); }
small { margin-left: auto; font-size: 13px; white-space: nowrap; color: var(--muted); font-weight: 400; }
.sections { margin: 4px 0 16px 6px; border-left: 2px solid var(--line); padding-left: 18px; }
.sections a { display: block; font-size: 14px; padding: 5px 0; }
.sections .sub { padding-left: calc(var(--depth, 1) * 14px); color: var(--muted); }
.sections .match, .sections a:hover { font-weight: 600; color: var(--accent); }
.side { font-size: 14px; color: var(--muted); }
summary { min-height: 42px; padding-block: 6px; gap: 6px; cursor: pointer; list-style: none; color: var(--ink); font-weight: 550; }
summary::-webkit-details-marker { display: none; }
details[open] > summary svg { transform: rotate(90deg); }
.side .document {
  align-items: baseline; gap: 7px; padding: 8px; margin-bottom: 2px;
  border-left: 2px solid transparent; border-radius: 0 7px 7px 0; color: var(--muted);
}
.side .document:hover { color: var(--accent); background: var(--tint); }
.side .document[aria-current] { color: var(--accent); background: var(--selected); border-color: var(--accent); font-weight: 550; }
.side .document[aria-current] .number { color: inherit; }
@media(max-width: 1060px) {
  .branch .document, button, summary { min-height: 44px; }
  .branch .document { align-items: baseline; gap: 9px; }
  .branch h3 { font-size: 15px; }
  .sections a { padding-block: 10px; min-height: 44px; }
  button { width: 44px; margin-right: -9px; }
}
</style>

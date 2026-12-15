<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { ArrowRight, Check, ChevronRight } from '@lucide/vue'
import { manualLink, type Manual } from '../../data/manuals'
import { useLibrary } from '../../composables/useLibrary'

const props = defineProps<{ book: Manual; query: string; preview: boolean }>()
const { library } = useLibrary()
const read = computed(() => props.book.chapters.filter(post => library.value.finished.includes(post.path)).length)
</script>

<template>
  <article :style="{ '--tone': book.color }" :class="{ preview: preview && book.parts.length }">
    <RouteLink class="volume" :to="manualLink(book, query)">
      <div class="spine" aria-hidden="true">
        <b>{{ book.code }}</b><span>HANDBOOK</span>
      </div>
      <div class="copy">
        <span class="count"><template v-if="book.parts.length">{{ book.parts.length }} 个{{ book.unit }} · </template>{{ book.chapters.length }} 篇文章</span>
        <h2>{{ book.title }}</h2>
        <p>{{ book.description }}</p>
        <div class="meta-line">
          <span v-if="read === book.chapters.length" class="done"><Check :size="14" />已读完</span>
          <span v-else-if="read">已读 {{ read }} 篇</span>
          <span v-else>约 {{ book.minutes }} 分钟</span>
          <span class="action">查看目录 <ArrowRight :size="14" /></span>
        </div>
      </div>
    </RouteLink>
    <nav v-if="preview && book.parts.length" aria-label="按目录查看手册">
      <RouteLink v-for="part in book.parts.slice(0, 6)" :key="part.id" :to="manualLink(book) + '#' + part.id">
        <span>{{ part.title }}</span><small>{{ part.count }} 篇</small><ChevronRight :size="15" />
      </RouteLink>
      <RouteLink v-if="book.parts.length > 6" :to="manualLink(book)">查看全部{{ book.unit }} <ArrowRight :size="15" /></RouteLink>
    </nav>
  </article>
</template>

<style scoped lang="scss">
article {
  --color: color-mix(in srgb, var(--tone) 74%, var(--ink));
  --cover: color-mix(in srgb, var(--tone) 9%, var(--panel));
  border: 1px solid var(--line); border-radius: 13px; background: var(--panel);
  transition: border-color .18s, box-shadow .18s;
}
.volume {
  display: grid; grid-template-columns: 58px minmax(0, 1fr); gap: clamp(12px, 1.25vw, 20px);
  padding: 10px 17px 10px 10px; height: 100%;
}
:root[data-theme=dark] article {
  --color: color-mix(in srgb, var(--tone) 48%, var(--ink));
  --cover: color-mix(in srgb, var(--tone) 17%, var(--panel));
}
article:has(.volume:hover, .volume:focus-visible) {
  border-color: color-mix(in srgb, var(--tone) 55%, var(--line));
  box-shadow: 0 5px 18px color-mix(in srgb, var(--tone) 9%, transparent);
  h2 { color: var(--color); }
}
.spine {
  display: flex; flex-direction: column; align-items: center; justify-content: space-between;
  gap: 18px; padding: 15px 0; color: var(--color); background: var(--cover);
  border-radius: 3px 8px 8px 3px; border-left: 4px solid color-mix(in srgb, var(--tone) 25%, var(--cover));
  &::after { content: ''; width: 55%; height: 4px; border-block: 1px solid currentColor; opacity: .4; }
  b { font: 650 23px/1 system-ui, sans-serif; letter-spacing: -.05em; }
  span { font: 550 10px/1 var(--mono); writing-mode: vertical-rl; letter-spacing: 1.6px; }
}
.copy { display: flex; flex-direction: column; padding-block: 10px 8px; overflow-wrap: anywhere; }
.count { color: var(--color); font-size: 13px; font-weight: 550; }
h2 { margin: 6px 0; font-size: 18px; font-weight: 640; line-height: 1.45; letter-spacing: -.015em; }
p { color: var(--muted); font-size: 14px; text-wrap: pretty; }
.meta-line, .done, .action { display: flex; align-items: center; gap: 4px; }
.meta-line { margin-top: auto; padding-top: 16px; justify-content: space-between; font-size: 12px; color: var(--muted); flex-wrap: wrap; }
.action, .done { color: var(--color); font-weight: 530; }
.preview { display: grid; grid-template-columns: 44% minmax(0, 1fr); gap: 16px; padding: 8px; }
.preview h2 { font-size: clamp(19px, 1.6vw, 24px); }
.preview .copy { justify-content: center; }
.preview .meta-line { margin-top: 12px; font-size: 14px; }
.preview .spine { max-height: 216px; align-self: stretch; }
nav {
  align-self: center; padding: 0 16px 0 28px; margin-block: 12px; border-left: 1px solid var(--line);
  a { display: flex; align-items: center; gap: 8px; min-height: 40px; color: var(--ink); font-size: 14px; }
  a + a { border-top: 1px solid var(--line); }
  a:hover { color: var(--color); }
  span { overflow-wrap: anywhere; }
  small { color: var(--muted); margin-left: auto; font-size: 13px; white-space: nowrap; }
  svg { color: var(--muted); flex: none; }
}
@media(max-width: 760px) {
  .preview { padding: 0; display: block; }
  .preview .volume { height: auto; }
  .preview .meta-line { margin-top: 0; font-size: 13px; }
  nav { border: none; margin: 3px 14px; padding: 0; }
  nav a { min-height: 44px; }
  nav a:first-child { border-top: 1px solid var(--line); }
  .volume { grid-template-columns: 48px minmax(0, 1fr); gap: 14px; padding: 8px 14px 8px 8px; }
  .spine { padding-block: 10px; gap: 8px; }
  .spine span { font-size: 9px; letter-spacing: 1.1px; }
  .spine b { font-size: 20px; }
  .copy { padding-block: 4px; }
  h2 { font-size: 17px; margin-block: 4px; }
  .meta-line { padding-top: 10px; }
}
</style>

<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, ArrowRight, BookOpen } from '@lucide/vue'
import { RouteLink } from 'vuepress/client'
import PageHeading from '../components/PageHeading.vue'
import TrackIcon from '../components/TrackIcon.vue'
import { radarNotes } from '../data/workbench'
import { tagLink, type Post } from '../posts'

const props = defineProps<{ posts: Post[] }>()
const notes = computed(() => radarNotes.map(note => ({
  ...note, articles: props.posts.filter(post => post.tags.includes(note.name)),
})))
</script>

<template>
  <PageHeading />
  <section v-for="(note, i) in notes" :id="'note-' + i" :key="note.name" :style="{ '--tone': note.color }">
    <div class="topic">
      <span><TrackIcon :id="note.id" :size="23" /></span>
      <strong>{{ note.name }}</strong><small>{{ note.version }}</small>
    </div>
    <div class="note">
      <h2>{{ note.title }}</h2>
      <p>{{ note.body }}</p>
      <a :href="note.href" target="_blank" rel="noopener noreferrer">{{ note.source }} <ArrowUpRight :size="16" /></a>
    </div>
    <aside v-if="note.articles.length">
      <RouteLink class="links" :to="tagLink(note.name)">
        <BookOpen :size="16" />相关文章 · {{ note.articles.length }} 篇<ArrowRight :size="15" />
      </RouteLink>
      <RouteLink v-for="post in note.articles.slice(0, 2)" :key="post.path" :to="post.path">{{ post.title }}</RouteLink>
    </aside>
  </section>
</template>

<style scoped lang="scss">
section {
  display: grid; grid-template-columns: 19% minmax(0,1fr) 24%; align-items: start;
  gap: 5%; padding: 32px 0; border-top: 1px solid var(--line); overflow-wrap: anywhere;
  --color: color-mix(in srgb, var(--tone) 76%, var(--ink));
}
section:target .topic span { outline: 2px solid var(--tone); outline-offset: 4px; }
.topic {
  display: grid; align-items: center; grid-template-columns: auto 1fr; column-gap: 14px;
  span { grid-row: span 2; display: grid; place-items: center; width: 46px; height: 46px; color: var(--color); border-radius: 12px; background: color-mix(in srgb, var(--tone) 10%, var(--paper)); }
  strong { font-size: 18px; }
  small { font: 13px var(--mono); color: var(--muted); }
}
h2 { margin-bottom: 10px; font-size: clamp(19px, 1.7vw, 23px); }
p { font-size: 16px; line-height: 1.9; color: var(--muted); }
.note a, .links { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 550; color: var(--color); }
.note a { margin-top: 12px; width: fit-content; min-height: 32px; }
.note a:hover { text-decoration: underline; text-underline-offset: 4px; }
aside { padding: 12px 16px; background: color-mix(in srgb, var(--tone) 6%, var(--panel)); border-radius: 12px; }
aside a { display: block; padding-block: 6px; font-size: 14px; }
aside a:hover { color: var(--color); }
.links svg:last-child { margin-left: auto; }
@media(max-width: 940px) {
  section { grid-template-columns: minmax(0, 1fr); gap: 14px; padding: 24px 0; }
  p { font-size: 15px; }
  .topic { display: flex; gap: 10px; }
  .topic span { width: 36px; height: 36px; }
  .topic strong { font-size: 16px; }
  aside a { padding-block: 9px; }
}
</style>

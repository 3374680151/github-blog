<script setup lang="ts">
import { RouteLink } from 'vuepress/client'
import { categoryLink, colorOf, formatDate, type Post } from '../posts'

defineProps<{ post: Post }>()
</script>

<template>
  <article class="entry">
    <h3><RouteLink :to="post.path">{{ post.title }}</RouteLink></h3>
    <time v-if="post.date" :datetime="post.date">{{ formatDate(post.date) }}</time>
    <div class="details">
      <RouteLink class="category" :to="categoryLink(post.category)" :style="{ '--category': colorOf(post.category) }">
        {{ post.category }}
      </RouteLink>
      <p v-if="post.description || post.series">{{ post.description || [post.series, ...post.folders].join(' / ') }}</p>
    </div>
  </article>
</template>

<style scoped lang="scss">
.entry {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 6px 16px;
  align-items: baseline;
  align-content: center;
  min-height: var(--home-row);
  padding-block: 12px;
  color: var(--muted);
  font-size: 13px;
  & + & { border-top: 1px solid var(--line); }
  h3 a::after { content: ''; position: absolute; inset: 0; }
  h3 a:hover, h3 a:focus-visible { color: var(--accent); }
}

h3 {
  color: var(--ink);
  font-size: 19px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -.01em;
  overflow-wrap: anywhere;
  transition: color .16s;
}

time { font-variant-numeric: tabular-nums; }

.details {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  p {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
  }
}

.category {
  position: relative;
  &:hover { text-decoration: underline; text-underline-offset: 4px; }
  flex: none;
  font-size: 13px;
  font-weight: 500;
  gap: 6px;
  max-width: 44%;
  overflow-wrap: anywhere;
  &::before { width: 5px; height: 5px; flex: none; }
  &:not(:only-child)::after {
    content: '';
    width: 1px;
    height: 12px;
    background: var(--line);
    margin-left: 6px;
  }
}

@media (max-width: 720px) {
  .entry { min-height: 0; padding-block: 15px; font-size: 12px; }
  h3 { font-size: 17px; grid-column: 1 / -1; }
  .details { grid-column: 1; grid-row: 2; }
  .category { max-width: 100%; font-size: inherit; }
  .details p, .category::after { display: none; }
  time { grid-column: 2; grid-row: 2; }
}
</style>

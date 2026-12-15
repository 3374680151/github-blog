<script setup lang="ts">
import type { Post } from '../posts'

defineProps<{ sections: Post['sections']; active: string }>()
</script>

<template>
  <nav aria-label="本文目录">
    <div v-for="section in sections" :key="section.link">
      <a :href="section.link" :aria-current="section.link === active ? 'location' : undefined">
        {{ section.title }}
      </a>
      <a v-for="item in section.children" :key="item.link" class="sub" :href="item.link"
        :aria-current="item.link === active ? 'location' : undefined">
        {{ item.title }}
      </a>
    </div>
  </nav>
</template>

<style scoped lang="scss">
a {
  display: block; font-size: 14px; line-height: 1.6; padding: 9px 0;
  color: var(--muted); overflow-wrap: anywhere;
  &:hover, &[aria-current] { color: var(--accent); }
  &[aria-current] { font-weight: 600; }
}
.sub { padding-left: 14px; }
@media(max-width: 1060px) { a { padding-block: 11px; } }
</style>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { ChevronDown } from '@lucide/vue'
import type { Post } from '../posts'

const props = defineProps<{ sections: Post['sections']; active: string }>()
const long = computed(() => props.sections.length > 1 &&
  props.sections.reduce((count, item) => count + item.children.length, 0) > 16)
const current = computed(() => props.sections.find(group =>
  group.link === props.active || group.children.some(child => child.link === props.active))?.link)
const toggled = reactive(new Map<string, boolean>())
const expanded = (link: string) => !long.value || (toggled.get(link) ?? link === current.value)
watch(current, link => { if (link) toggled.delete(link) })
</script>

<template>
  <nav aria-label="本文目录">
    <div v-for="section in sections" :key="section.link">
      <div class="row">
        <a :href="section.link" :aria-current="section.link === active ? 'location' : undefined">
          {{ section.title }}
        </a>
        <button v-if="long && section.children.length" :aria-expanded="expanded(section.link)"
          :aria-label="section.title + '的小节'" @click="toggled.set(section.link, !expanded(section.link))">
          <ChevronDown :size="14" />
        </button>
      </div>
      <div v-if="expanded(section.link)">
        <a v-for="item in section.children" :key="item.link" class="sub" :href="item.link"
          :style="{ '--depth': item.depth }" :aria-current="item.link === active ? 'location' : undefined">
          {{ item.title }}
        </a>
      </div>
    </div>
  </nav>
</template>

<style scoped lang="scss">
.row { display: flex; align-items: center; }
a {
  display: block; flex: 1; font-size: 14px; line-height: 1.55; padding: 7px 0;
  color: var(--muted); overflow-wrap: anywhere;
  &:hover, &[aria-current] { color: var(--accent); }
  &[aria-current] { font-weight: 600; }
}
button { display: grid; place-items: center; width: 30px; min-height: 34px; color: var(--muted); }
button:hover { color: var(--accent); }
button[aria-expanded=true] svg { transform: rotate(180deg); }
.sub { padding-left: calc(var(--depth, 1) * 12px); }
@media(max-width: 1060px) {
  a { padding-block: 11px; }
  button { width: 44px; min-height: 44px; }
}
</style>

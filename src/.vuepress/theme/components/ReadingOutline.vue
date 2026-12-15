<script setup lang="ts">
import { computed, reactive, useTemplateRef, watch } from 'vue'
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
const nav = useTemplateRef('nav')
watch(() => props.active, () => {
  const menu = nav.value
  const item = menu?.querySelector('a[aria-current]')
  if (!menu || !item || !menu.clientHeight || menu.scrollHeight <= menu.clientHeight) return
  const bounds = menu.getBoundingClientRect()
  const link = item.getBoundingClientRect()
  if (link.top < bounds.top || link.bottom > bounds.bottom) {
    menu.scrollTop += link.top - bounds.top - menu.clientHeight / 3
  }
}, { flush: 'post' })
</script>

<template>
  <nav ref="nav" aria-label="本文目录">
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
nav { border-left: 1px solid var(--line); overflow-y: auto; scrollbar-width: thin; overscroll-behavior: contain; }
.row { display: flex; align-items: center; }
a {
  display: block; flex: 1; font-size: 14px; line-height: 1.55; padding: 6px 0 6px 12px;
  color: var(--muted); overflow-wrap: anywhere;
  &:hover, &[aria-current] { color: var(--accent); }
  &[aria-current] { font-weight: 600; box-shadow: inset 2px 0 currentColor; background: var(--selected); border-radius: 0 6px 6px 0; }
}
button { display: grid; place-items: center; width: 30px; min-height: 34px; color: var(--muted); }
button:hover { color: var(--accent); }
button[aria-expanded=true] svg { transform: rotate(180deg); }
.sub { padding-left: calc(12px + var(--depth, 1) * 10px); font-size: 13px; }
@media(max-width: 1060px) {
  a { padding-block: 11px; }
  button { width: 44px; min-height: 44px; }
}
</style>

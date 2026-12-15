<script setup lang="ts">
import { computed, nextTick, onUnmounted, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { RouteLink, useRoute } from 'vuepress/client'
import { ChevronDown } from '@lucide/vue'
import { categoryLink } from '../posts'
import type { TopicGroup } from '../data/topics'

const props = defineProps<{ groups: TopicGroup[]; current: string; mobile?: boolean }>()
const emit = defineEmits<{ expand: [] }>()
const route = useRoute()
const id = useId()
const root = useTemplateRef('root')
const links = [['/topics/', '分类'], ['/archives/', '归档'], ['/about/', '关于我']]
const open = shallowRef(false)
let pinned = false
let timer: ReturnType<typeof setTimeout>

const sections = computed(() => props.groups.map(group => ({
  group,
  items: group.entries.filter(entry => entry.to),
  to: categoryLink(group.category),
})))

function show(visible = false, pin = false) {
  clearTimeout(timer)
  pinned = pin
  open.value = visible
}
function hover(event: PointerEvent, visible: boolean) {
  if (props.mobile || event.pointerType !== 'mouse') return
  clearTimeout(timer)
  if (open.value === visible || pinned) return
  timer = setTimeout(() => show(visible), visible ? 100 : 200)
}
function toggle() {
  // 悬停后点击固定菜单，避免第一次点击反而把菜单关掉。
  if (pinned) show()
  else show(true, true)
}
function dismiss(event: Event) {
  const expanded = root.value?.querySelector('[aria-expanded="true"]')?.parentElement
  if (!expanded?.contains(event.target as Node)) show()
}
function escape(event: KeyboardEvent) {
  if (!open.value) return
  event.stopPropagation()
  root.value?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus()
  show()
}
async function move(event: KeyboardEvent) {
  const down = event.key === 'ArrowDown'
  if (!down && event.key !== 'ArrowUp') return
  event.preventDefault()
  show(true, true)
  await nextTick()
  const rows = root.value?.querySelectorAll<HTMLAnchorElement>('.panel a')
  if (!rows?.length) return
  const index = [...rows].indexOf(document.activeElement as HTMLAnchorElement)
  const next = index === -1 ? (down ? 0 : rows.length - 1) : (index + (down ? 1 : -1) + rows.length) % rows.length
  rows[next].focus()
}
watch(open, (visible, _, cleanup) => {
  if (!visible) return
  emit('expand')
  document.addEventListener('pointerdown', dismiss)
  document.addEventListener('focusin', dismiss)
  cleanup(() => {
    document.removeEventListener('pointerdown', dismiss)
    document.removeEventListener('focusin', dismiss)
  })
})
watch(() => route.fullPath, () => show())
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div ref="root" class="browse" :class="{ mobile }" @keydown.esc="escape">
    <RouteLink class="direct" to="/" :aria-current="current === '/' ? 'page' : undefined">首页</RouteLink>
    <div class="item" @keydown="move" @pointerenter="hover($event, true)" @pointerleave="hover($event, false)">
      <button class="trigger" :aria-current="current === '/categories/' ? 'true' : undefined"
        :aria-expanded="open" :aria-controls="id" @click="toggle">
        技术文章 <ChevronDown :size="14" />
      </button>
      <div v-if="open" :id="id" class="panel">
        <RouteLink class="all" to="/categories/" :aria-current="route.fullPath === '/categories/' ? 'page' : undefined"
          @click="show()">全部文章</RouteLink>
        <div v-for="{ group, items, to } in sections" :key="group.id" class="choices"
          role="group" :aria-label="group.category">
          <RouteLink class="category-link" :to="to" :style="{ '--tone': group.color }"
            :aria-current="route.fullPath === to ? 'page' : undefined" @click="show()">{{ group.category }}</RouteLink>
          <RouteLink v-for="item in items" :key="item.to" :to="item.to"
            :aria-current="route.fullPath === item.to ? 'page' : undefined" @click="show()">
            {{ item.tag }}
          </RouteLink>
        </div>
      </div>
    </div>
    <RouteLink class="direct" to="/handbooks/" :aria-current="current === '/handbooks/' ? 'page' : undefined">技术手册</RouteLink>
    <div class="other">
      <RouteLink v-for="[path, label] in links" :key="path" class="direct" :to="path"
        :aria-current="current === path ? 'page' : undefined">{{ label }}</RouteLink>
    </div>
  </div>
</template>

<style scoped lang="scss">
.browse { display: flex; align-items: center; gap: clamp(20px, 2.4vw, 36px); }
.other { display: contents; }
.item { position: relative; }
.direct, .trigger {
  display: flex; align-items: center; position: relative; gap: 7px; min-height: var(--bar);
  font-size: 15px; font-weight: 500; white-space: nowrap;
  &:is([aria-current], [aria-expanded=true], :hover) { color: var(--active, var(--accent)); }
  &[aria-current]::after {
    position: absolute; bottom: 0; content: ''; inset-inline: 0; height: 3px; border-radius: 2px; background: currentColor;
  }
}
.trigger svg { transition: transform .16s; }
.trigger[aria-expanded=true] svg { transform: rotate(180deg); }
.panel {
  position: absolute; top: calc(100% + 5px); left: -14px; width: 200px; padding: 5px 0;
  max-height: min(470px, 100dvh - var(--bar) - 18px); overflow-y: auto; overscroll-behavior: contain;
  scrollbar-width: thin; background: var(--panel); color: var(--ink); border: 1px solid var(--line);
  border-radius: 5px; box-shadow: 0 4px 14px #0a1d3b17;
  a {
    display: flex; align-items: center; min-height: 36px; padding: 6px 13px;
    font-size: 14px; line-height: 1.55; overflow-wrap: anywhere;
    &[aria-current] { color: var(--accent); font-weight: 600; }
    &:hover, &:focus-visible { background: var(--tint); color: var(--accent); outline-offset: -2px; }
  }
  .choices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-top: 1px solid var(--line); padding-block: 3px; }
  .choices a { min-height: 31px; padding: 4px 10px 4px 26px; }
  .choices .category-link { padding-left: 13px; gap: 7px; font-weight: 600; }
  .category-link::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--tone); flex: none; }
  .choices .category-link { grid-column: 1 / -1; }
  .choices a:nth-child(odd):not(.category-link) { padding-left: 5px; }
}
.browse:not(.mobile) .item:has(.panel)::before {
  position: absolute; content: ''; top: 100%; height: 6px; left: -14px; width: 200px;
}
.mobile {
  display: block;
  .trigger, .direct { width: 100%; justify-content: space-between; min-height: 44px; padding-inline: 14px; }
  [aria-current]::after { display: none; }
  .other { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .other .direct { justify-content: center; padding: 0; }
  .panel {
    position: static; width: 100%; max-height: none; overflow: visible;
    padding: 0; border: none; border-radius: 6px; box-shadow: none; background: var(--tint);
    .choices { padding: 0; }
    .choices .category-link { grid-column: auto; }
    .choices .category-link:last-child { grid-column: 1 / -1; }
    .choices a, .choices .category-link, .all { min-height: 44px; padding-inline: 10px; }
    a:active { background: var(--selected); }
  }
}
</style>

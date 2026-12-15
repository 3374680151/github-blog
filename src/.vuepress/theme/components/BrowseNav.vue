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
  items: group.entries.filter(entry => entry.tag !== group.category),
  to: categoryLink(group.category),
})))
const total = computed(() => props.groups.reduce((count, group) => count + group.count, 0))
const inCatalog = computed(() => route.path === '/categories/' && route.query.saved !== '1')
const allActive = computed(() => inCatalog.value && !route.query.category && !route.query.tag)

function selected(category: string, tag = '') {
  if (!inCatalog.value || (route.query.tag || '') !== tag) return false
  return route.query.category === category || (!route.query.category && !!tag)
}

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
  const rows = root.value?.querySelectorAll<HTMLElement>('.panel > a, .choices > a, .choices summary, .choices details[open] a')
  if (!rows?.length) return
  const index = [...rows].indexOf(document.activeElement as HTMLElement)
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
        <RouteLink class="all" to="/categories/" :aria-current="allActive ? 'page' : undefined" @click="show()">
          全部文章<small>{{ total }} 篇</small>
        </RouteLink>
        <div v-for="{ group, items, to } in sections" :key="group.id" class="choices"
          role="group" :aria-label="group.category">
          <details v-if="items.length">
            <summary>
              {{ group.category }}
              <small v-if="groups.length > 1">{{ group.count }} 篇</small>
              <ChevronDown :size="15" aria-hidden="true" />
            </summary>
            <RouteLink v-if="groups.length > 1" :to="to" :aria-current="selected(group.category) ? 'page' : undefined"
              @click="show()">全部{{ group.category }}文章</RouteLink>
            <RouteLink v-for="item in items" :key="item.to" :to="item.to"
              :aria-current="selected(group.category, item.tag) ? 'page' : undefined" @click="show()">
              {{ item.tag }}<small>{{ item.posts.length }} 篇</small>
            </RouteLink>
          </details>
          <RouteLink v-else class="category-link" :to="to" :aria-current="selected(group.category) ? 'page' : undefined" @click="show()">
            {{ group.category }}<small>{{ group.count }} 篇</small>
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
.item { position: relative; --panel-width: 244px; }
.direct, .trigger {
  display: flex; align-items: center; position: relative; gap: 7px; min-height: var(--bar);
  font-size: 15px; font-weight: 500; white-space: nowrap;
  &:is([aria-current], [aria-expanded=true], :hover) { color: var(--active, var(--accent)); }
  &::after {
    position: absolute; bottom: 0; content: ''; inset-inline: 0; height: 3px; border-radius: 2px; background: currentColor;
    transform: scaleX(0); transition: transform .22s, opacity .22s;
  }
  &:is(:hover, :focus-visible, [aria-expanded=true])::after { transform: scaleX(.64); opacity: .55; }
  &[aria-current]::after { transform: scaleX(1); opacity: 1; }
}
.trigger svg { transition: transform .16s; }
.trigger[aria-expanded=true] svg { transform: rotate(180deg); }
.panel {
  position: absolute; top: calc(100% + 6px); left: -18px; width: var(--panel-width); padding: 7px;
  max-height: min(470px, 100dvh - var(--bar) - 18px); overflow-y: auto; overscroll-behavior: contain;
  scrollbar-width: thin; background: var(--panel); color: var(--ink); border: 1px solid var(--line);
  border-radius: 14px; box-shadow: 0 8px 28px #0a1d3b16, 0 2px 6px #0a1d3b08;
  a, summary {
    display: flex; align-items: center; min-height: 38px; gap: 12px; padding: 7px 11px; border-radius: 8px;
    font-size: 14px; line-height: 1.55; overflow-wrap: anywhere; transition: background .15s, color .15s;
    &:hover, &:focus-visible, &:active { background: var(--tint); color: var(--accent); outline-offset: -2px; }
    &[aria-current] { background: color-mix(in srgb, var(--accent) 8%, var(--panel)); color: var(--accent); font-weight: 600; }
    &:is(:hover, :focus-visible, [aria-current]) small { color: inherit; }
  }
  small { margin-left: auto; color: var(--muted); font-size: 12px; white-space: nowrap; font-variant-numeric: tabular-nums; font-weight: 400; }
  .all, .category-link, summary { font-weight: 600; }
  summary { cursor: pointer; list-style: none; justify-content: space-between; }
  summary::-webkit-details-marker { display: none; }
  summary svg { transition: transform .16s; }
  details[open] summary svg { transform: rotate(180deg); }
  .choices { border-top: 1px solid var(--line); margin-top: 6px; padding-top: 5px; }
  details a { padding-left: 25px; }
}
.browse:not(.mobile) .item:has(.panel)::before {
  position: absolute; content: ''; top: 100%; height: 6px; left: -18px; width: var(--panel-width);
}
.mobile {
  display: block;
  .trigger, .direct { width: 100%; justify-content: space-between; min-height: 44px; padding-inline: 14px; }
  .trigger::after, .direct::after { display: none; }
  .other { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .other .direct { justify-content: center; padding: 0; }
  .panel {
    position: static; width: 100%; max-height: none; overflow: visible;
    padding: 4px; border: none; border-radius: 10px; box-shadow: none; background: var(--tint);
    .choices { padding: 0; margin-top: 3px; }
    a, summary { min-height: 44px; }
  }
}
</style>

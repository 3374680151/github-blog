<script setup lang="ts">
import { ALargeSmall, ChevronDown, Bookmark, BookmarkCheck, Minus, Plus, WrapText, PanelLeft, Columns2, AlignCenter, Leaf } from '@lucide/vue'
import { useLibrary } from '../composables/useLibrary'
import { useArticleSettings } from '../composables/useArticleSettings'

const props = defineProps<{ path: string; expanded?: boolean }>()
const emit = defineEmits<{ relayout: [] }>()
const { library, toggle } = useLibrary()
const { settings, defaults, modified, change, reset } = useArticleSettings(props.path)
const modes = [
  { value: 'standard', name: '标准', icon: PanelLeft },
  { value: 'wide', name: '宽屏', icon: Columns2 },
  { value: 'focus', name: '专注', icon: AlignCenter },
] as const
</script>

<template>
  <div class="reading-tools">
    <details :open="expanded">
      <summary class="tool"><ALargeSmall :size="18" />本文排版<ChevronDown :size="15" /></summary>
      <div class="modes" role="group" aria-label="正文布局">
        <button v-for="mode in modes" :key="mode.value" :aria-pressed="settings.layout === mode.value"
          @click="change({ layout: mode.value }); emit('relayout')">
          <component :is="mode.icon" :size="16" />{{ mode.name }}
        </button>
      </div>
      <div class="size">
        字号
        <div role="group" aria-label="正文字号">
          <button aria-label="缩小文字" :disabled="settings.font <= 15" @click="change({ font: settings.font - 1 })"><Minus :size="14" /></button>
          <button title="恢复默认字号" aria-label="恢复默认字号" @click="change({ font: defaults.font })">{{ settings.font }}</button>
          <button aria-label="放大文字" :disabled="settings.font >= 21" @click="change({ font: settings.font + 1 })"><Plus :size="14" /></button>
        </div>
      </div>
      <button class="tool" role="switch" :aria-checked="settings.wrap" @click="change({ wrap: !settings.wrap })">
        <WrapText :size="17" />代码换行<span class="switch" />
      </button>
      <button class="tool" role="switch" :aria-checked="settings.green" @click="change({ green: !settings.green })">
        <Leaf :size="17" />护眼绿<span class="switch" />
      </button>
      <button v-if="modified" class="restore" @click="reset(); emit('relayout')">还原本文排版</button>
    </details>
    <button class="tool" :aria-pressed="library.saved.includes(path)" @click="toggle('saved', path)">
      <template v-if="library.saved.includes(path)"><BookmarkCheck :size="17" />已收藏</template>
      <template v-else><Bookmark :size="17" />收藏文章</template>
    </button>
  </div>
</template>

<style scoped lang="scss">
.reading-tools { display: grid; gap: 4px; color: var(--muted); font-size: 14px; }
summary { cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
summary svg:last-child { margin-left: auto; }
details[open] summary { margin-bottom: 8px; color: var(--ink); font-weight: 600; }
details[open] summary svg:last-child { transform: rotate(180deg); }
.restore { font-size: 13px; color: var(--accent); min-height: 36px; }
summary:hover { color: var(--accent); }
.modes {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px; padding: 4px;
  border-radius: 12px; background: var(--tint); margin-bottom: 13px;
  button { display: grid; justify-items: center; gap: 4px; font-size: 12px; border-radius: 8px; padding: 8px 0 5px; }
  [aria-pressed=true] { background: var(--panel); box-shadow: 0 1px 4px #0a291614; color: var(--accent); font-weight: 600; }
}
.size,.size div,.size button,.tool { display: flex; align-items: center; }
.size { justify-content: space-between; margin-bottom: 9px; }
.size div { border: 1px solid var(--line); background: var(--panel); border-radius: 9px; }
.size button { justify-content: center; width: 33px; height: 32px; font: 13px var(--mono); color: var(--ink); }
.size button:disabled { opacity: .35; cursor: default; }
.tool { gap: 10px; min-height: 40px; width: 100%; }
button:enabled:hover, .tool[aria-pressed=true] { color: var(--accent); }
.switch { width: 29px; height: 17px; padding: 3px; margin-left: auto; border-radius: 20px; background: #a4aea7; }
.switch::before { content: ''; display: block; width: 11px; height: 11px; border-radius: 50%; background: white; transition: transform .16s; }
[aria-checked=true] .switch { background: var(--accent); }
[aria-checked=true] .switch::before { transform: translateX(12px); }
@media(max-width: 1060px) {
  .modes { display: none; }
  .tool, .size button { min-height: 44px; }
  .size button { width: 45px; }
}
</style>

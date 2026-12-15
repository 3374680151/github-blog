<script setup lang="ts">
import { onUnmounted, shallowRef, useTemplateRef } from 'vue'
import { usePageData } from 'vuepress/client'
import { useArticleSettings } from '../composables/useArticleSettings'
import { Check, Copy, SquareTerminal, WrapText } from '@lucide/vue'

defineProps<{ language: string }>()
const page = usePageData()
const { settings, change } = useArticleSettings(page.value.path)
const block = useTemplateRef('block')
const label = shallowRef('复制代码')
let timer: ReturnType<typeof setTimeout>
async function copy() {
  const code = block.value?.querySelector('code')
  if (!code) return
  try {
    await navigator.clipboard.writeText(code.textContent ?? '')
    label.value = '已复制'
  } catch {
    window.getSelection()?.selectAllChildren(code)
    label.value = '请手动复制'
  }
  clearTimeout(timer)
  timer = setTimeout(() => { label.value = '复制代码' }, 2000)
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div ref="block" class="code-sample">
    <div class="code-bar">
      <SquareTerminal :size="16" /> {{ language }}
      <button v-if="page.path.startsWith('/posts/')" class="wrap-button" type="button" :aria-pressed="settings.wrap"
        aria-label="本文代码自动换行" title="本文代码自动换行" @click="change({ wrap: !settings.wrap })">
        <WrapText :size="16" />
      </button>
      <button type="button" @click="copy">
        <Check v-if="label === '已复制'" :size="15" /><Copy v-else :size="15" />
        <span aria-live="polite">{{ label }}</span>
      </button>
    </div>
    <slot />
  </div>
</template>

<style scoped lang="scss">
.code-sample {
  min-width: 0; margin: 1.3em 0; border-radius: 12px; overflow: hidden;
  background: linear-gradient(120deg, color-mix(in srgb, var(--mist, #60d3ef) 6%, #10192a), #0f1727);
  box-shadow: 0 0 0 1px var(--line), 0 5px 16px #09244b0d;
}
.code-bar {
  display: flex; align-items: center; gap: 9px; padding: 0 18px;
  background: linear-gradient(110deg, color-mix(in srgb, var(--sun) 24%, #142039), #ffffff08);
  border-bottom: 1px solid #ffffff14; color: #e2ebff; font: 13px var(--mono);
  > svg { color: var(--mist, #60d3ef); }
}
button {
  display: inline-flex; align-items: center; gap: 7px; margin-left: auto;
  color: #e4eeff; font: 13px system-ui; min-height: 44px;
  &:hover, &[aria-pressed=true] { color: var(--mist, #85b7ff); }
  &.wrap-button { justify-content: center; width: 44px; }
  + button { margin-left: 0; }
}
.code-sample :deep(pre) {
  font: .85em/1.75 var(--mono); border-radius: 0; margin: 0; padding: 19px;
  background: transparent; tab-size: 4;
}
.code-sample :deep(pre code) { font: inherit; }
</style>

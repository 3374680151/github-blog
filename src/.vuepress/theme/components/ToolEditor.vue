<script setup lang="ts">
import { shallowRef } from 'vue'
import { Check, Copy, Eraser, RotateCcw } from '@lucide/vue'

const props = defineProps<{ tool: {
  id: string
  sample: string
  actions: string[]
  hint: string
  error: string
} }>()
const input = shallowRef(props.tool.sample)
const output = shallowRef('')
const error = shallowRef('')
const copied = shallowRef(false)
function reset() {
  output.value = error.value = ''
  copied.value = false
}
function convert(second: boolean) {
  reset()
  const raw = input.value.trim()
  if (!raw) { error.value = '请先输入要转换的内容。'; return }
  try {
    if (props.tool.id === 'json') {
      output.value = JSON.stringify(JSON.parse(raw), null, second ? 0 : 2)
    } else if (props.tool.id === 'time') {
      if (second) {
        const ms = Date.parse(raw)
        if (!Number.isFinite(ms)) throw new Error()
        output.value = Math.floor(ms / 1000) + ' 秒\n' + ms + ' 毫秒'
      } else {
        if (!/^-?(?:\d{10}|\d{13})$/.test(raw)) throw new Error()
        const date = new Date(Number(raw) * (raw.replace('-', '').length === 10 ? 1000 : 1))
        output.value = date.toISOString() + '\n本地时间 ' + date.toLocaleString('zh-CN')
      }
    } else {
      output.value = second ? decodeURIComponent(input.value) : encodeURIComponent(input.value)
    }
  } catch {
    error.value = props.tool.error
  }
}
async function copy() {
  try { await navigator.clipboard.writeText(output.value); copied.value = true }
  catch { error.value = '请选中结果并手动复制。' }
}
</script>

<template>
  <div class="converter">
    <div class="fields">
      <div class="field">
        <div class="bar">
          <label :for="tool.id + '-input'">输入</label>
          <button @click="input = tool.sample; reset()"><RotateCcw :size="14" />填入示例</button>
          <button :disabled="!input" @click="input = ''; reset()"><Eraser :size="14" />清空</button>
        </div>
        <textarea :id="tool.id + '-input'" v-model="input" :spellcheck="false" placeholder="在这里输入内容" @input="reset" />
      </div>
      <div class="field result">
        <div class="bar">
          <label :for="tool.id + '-output'">结果</label>
          <button :disabled="!output" @click="copy">
            <Check v-if="copied" :size="15" /><Copy v-else :size="15" />{{ copied ? '已复制' : '复制结果' }}
          </button>
        </div>
        <textarea :id="tool.id + '-output'" :value="output" readonly placeholder="选择操作后，结果会显示在这里" />
      </div>
    </div>
    <div class="actions">
      <button v-for="(name, i) in tool.actions" :key="name" class="pill" @click="convert(i === 1)">{{ name }}</button>
      <p v-if="error" role="alert">{{ error }}</p>
      <small v-else>{{ tool.hint }}</small>
    </div>
  </div>
</template>

<style scoped lang="scss">
.converter { padding: 22px; background: var(--panel); border: 1px solid var(--line); border-radius: 0 0 18px 18px; }
.fields { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 18px; }
.field { border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.field:focus-within { border-color: var(--accent); }
.bar, .bar button, .actions { display: flex; align-items: center; gap: 14px; }
.bar { background: var(--tint); padding: 0 16px; }
.bar label { margin-right: auto; font-size: 15px; font-weight: 600; }
.bar button { gap: 5px; font-size: 13px; min-height: 43px; color: var(--accent); }
.bar button:hover { text-decoration: underline; }
.bar button:disabled { opacity: .6; cursor: default; text-decoration: none; }
textarea {
  width: 100%; display: block; padding: 16px; border: none; border-radius: 0; color: inherit;
  background: var(--panel); font: 14px/1.7 var(--mono); resize: vertical; height: 215px; min-height: 130px;
}
textarea:focus-visible { outline-offset: -3px; }
.actions { margin-top: 20px; flex-wrap: wrap; }
.pill { padding: 9px 23px; border-radius: 10px; }
.pill:nth-child(2) { background: var(--tint); color: var(--ink); }
.pill:nth-child(2):hover { background: var(--selected); }
small { color: var(--muted); }
p { color: light-dark(#ae412d, #ffbca5); font-size: 14px; }
@media(max-width: 720px) {
  .converter { display: grid; grid-template-columns: minmax(0,1fr); gap: 12px; padding: 14px; }
  .fields { display: contents; }
  .actions { margin-top: 0; gap: 10px; }
  .actions small, .actions p { width: 100%; }
  .result { order: 1; }
  textarea { height: 136px; padding: 12px; font-size: 16px; }
  .pill { padding: 8px 18px; }
  .bar { padding: 0 11px; }
}
</style>

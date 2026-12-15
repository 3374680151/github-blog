<script setup lang="ts">
import { shallowRef, useTemplateRef, watch } from 'vue'
import { CircleOff, Heart, Sparkles } from '@lucide/vue'
import { effect, setEffect } from '../../composables/useEffects'

const choices = {
  stars: { label: '星芒', icon: Sparkles },
  heart: { label: '飘心', icon: Heart },
  off: { label: '关闭', icon: CircleOff },
}
const open = shallowRef(false)
const picker = useTemplateRef('picker')
const trigger = useTemplateRef('trigger')
function close() {
  open.value = false
  trigger.value?.focus({ preventScroll: true })
}
watch(open, (show, _, cleanup) => {
  if (!show) return
  function dismiss(event: Event) {
    if (!picker.value?.contains(event.target as Node)) open.value = false
  }
  document.addEventListener('pointerdown', dismiss)
  document.addEventListener('focusin', dismiss)
  cleanup(() => {
    document.removeEventListener('pointerdown', dismiss)
    document.removeEventListener('focusin', dismiss)
  })
})
</script>

<template>
  <div ref="picker" class="effects" @keydown.esc="close">
    <button ref="trigger" class="trigger" type="button" :aria-expanded="open"
      :aria-label="'点击特效，当前' + choices[effect].label" title="点击特效" @click="open = !open">
      <component :is="choices[effect].icon" :size="17" />
    </button>
    <div v-if="open" role="group" aria-label="点击特效">
      <button v-for="({ icon, label }, value) in choices" :key="value" type="button"
        :aria-pressed="effect === value" @click="setEffect(value); close()">
        <component :is="icon" :size="15" />{{ label }}
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.effects { position: absolute; bottom: 14px; right: max(12px, (100% - var(--home-width)) / 2); }
button { display: flex; align-items: center; justify-content: center; height: 44px; border-radius: 22px; }
.trigger { width: 44px; opacity: .82; }
.trigger:hover, [aria-expanded=true] { background: #ffffff21; opacity: 1; }
[role=group] {
  position: absolute; bottom: calc(100% + 5px); right: 0; padding: 4px; display: flex;
  background: #091933e6; border: 1px solid #ffffff38; border-radius: 28px; box-shadow: 0 8px 20px #0002;
  button { gap: 6px; width: 78px; font-size: 14px; }
  button:hover { background: #ffffff1a; }
  button[aria-pressed=true] { background: #ecf5ff; color: #174a9e; }
}
@media (max-width: 720px) { .effects { bottom: 6px; right: 6px; } }
@media (max-width: 359px) { .effects { right: 2px; } }
@media (max-width: 720px) and (max-height: 620px) {
  [role=group] { bottom: 100%; padding: 1px; }
}
@media (prefers-reduced-motion: reduce) { .effects { display: none; } }
</style>

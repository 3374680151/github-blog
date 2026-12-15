<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef } from 'vue'

const pulse = shallowRef<{ id: number; x: number; y: number; sky: boolean }>()

function respond(event: MouseEvent) {
  const target = event.target
  if (!(target instanceof Element) || !event.detail || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (target.closest('dialog, input, textarea, select, label, [contenteditable], .appearance, .prose')) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.getSelection()?.isCollapsed) return

  const control = target.closest('a[href], button:enabled, summary')
  const sky = !control && !!target.closest('.hero')
  if (!control && !sky && !target.matches('#app, main, .home-body, footer.shell')) return
  pulse.value = { id: event.timeStamp, x: event.clientX, y: event.clientY, sky }
}

onMounted(() => document.addEventListener('click', respond, true))
onUnmounted(() => document.removeEventListener('click', respond, true))
</script>

<template>
  <span v-if="pulse" :key="pulse.id" aria-hidden="true" class="pulse" :class="{ sky: pulse.sky }"
    :style="{ left: pulse.x + 'px', top: pulse.y + 'px' }" @animationend="pulse = undefined" />
</template>

<style scoped lang="scss">
.pulse {
  position: fixed;
  z-index: 30;
  pointer-events: none;
  translate: -50% -50%;
  width: 46px;
  aspect-ratio: 1;
  border-radius: 50%;
  color: var(--sun);
  border: 1px solid currentColor;
  box-shadow: inset 0 0 14px color-mix(in srgb, currentColor 30%, transparent);
  animation: ripple .42s cubic-bezier(.17,.67,.35,1) both;
}
.sky {
  width: 88px;
  color: #9adfff;
  animation-duration: .65s;
  &::before, &::after {
    content: '';
    position: absolute;
    inset: 50%;
    translate: -50% -50%;
    background: white;
  }
  &::before {
    width: 30px;
    height: 24px;
    clip-path: polygon(0 50%, 44% 43%, 50% 0, 56% 43%, 100% 50%, 56% 57%, 50% 100%, 44% 57%);
  }
  &::after {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    box-shadow: 0 0 12px 5px currentColor, 48px -13px, -44px 27px, -28px -47px, 22px 49px;
  }
}
@keyframes ripple {
  from { scale: .2; opacity: .95; }
  25% { opacity: .72; }
  to { scale: 1.25; opacity: 0; }
}
</style>

<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue'
import { X, ZoomIn, ZoomOut } from '@lucide/vue'

const dialog = useTemplateRef('dialog')
const image = shallowRef<HTMLImageElement>()
const zoom = shallowRef(false)

function open(event: MouseEvent) {
  const button = (event.target as Element).closest('button.zoom-image')
  const source = button?.querySelector('img')
  if (!source) return
  image.value = source
  zoom.value = false
  dialog.value?.showModal()
}
defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" aria-label="图片预览" @click.self="dialog?.close()" @close="image = undefined">
    <div class="actions">
      <button :aria-label="zoom ? '适应屏幕' : '放大图片'" @click="zoom = !zoom">
        <ZoomOut v-if="zoom" :size="21" /><ZoomIn v-else :size="21" />
      </button>
      <button aria-label="关闭图片预览" @click="dialog?.close()"><X :size="22" /></button>
    </div>
    <img v-if="image" :src="image.currentSrc || image.src" :alt="image.alt" :class="{ zoom }"
      :style="{ width: zoom && image.naturalWidth ? image.naturalWidth * 2 + 'px' : undefined }" @click="zoom = !zoom" />
  </dialog>
</template>

<style scoped>
dialog {
  border: 0; max-width: none; max-height: none; width: 100%; height: 100dvh; padding: 64px 15px 20px;
  background: transparent; overscroll-behavior: contain;
}
dialog[open] { display: flex; }
dialog::backdrop { background: #080f20e6; }
.actions { position: fixed; top: 10px; right: 14px; display: flex; gap: 8px; }
button { display: grid; place-items: center; width: 44px; height: 44px; color: white; background: #283348; border-radius: 50%; }
button:hover { background: #46536c; }
img { flex: none; max-height: 100%; object-fit: contain; margin: auto; cursor: zoom-in; }
.zoom { max-width: none; max-height: none; cursor: zoom-out; }
</style>

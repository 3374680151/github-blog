<script setup lang="ts">
import { computed, useId } from 'vue'
import { Braces, CodeXml, Layers, Sparkles } from '@lucide/vue'

const props = defineProps<{ icon: string; chapter?: number }>()
const symbols = { ai: Sparkles, cloud: Layers, go: CodeXml }
const glyph = computed(() => symbols[props.icon as keyof typeof symbols] ?? Braces)
const id = useId()
const variant = computed(() => {
  const offset = props.icon === 'go' ? 1 : -1
  const chapter = props.chapter || (props.icon === 'cloud' ? 2 : 1)
  return (chapter + offset) % 3
})
const paint = (key: string) => 'url(#' + id + key + ')'
</script>

<template>
  <svg class="art" viewBox="0 0 240 150" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient :id="id+'top'" x1="0" y1=".7" x2="1" y2=".1">
        <stop stop-color="currentColor" /><stop offset="1" stop-color="var(--light)" />
      </linearGradient>
      <linearGradient :id="id+'edge'">
        <stop stop-color="currentColor" /><stop offset=".52" stop-color="var(--shade)" /><stop offset="1" stop-color="currentColor" />
      </linearGradient>
      <pattern :id="id+'grid'" width="48" height="28" patternUnits="userSpaceOnUse">
        <path d="M0 0L48 28M0 28L48 0" stroke="currentColor" stroke-width=".65" opacity=".15"/>
      </pattern>
      <g :id="id+'slab'" stroke="white" stroke-linejoin="round">
        <path d="M-55 0V10L0 42 55 10V0" :fill="paint('edge')" />
        <path d="M0-32 55 0 0 32-55 0Z" :fill="paint('top')" />
        <path d="M0 32V42M32 18V28M36 16V26M40 14V24" opacity=".6" />
      </g>
      <g :id="id+'box'" stroke="white" stroke-width="1.3" stroke-linejoin="round">
        <path d="M0-28 25-14 0 0-25-14Z" :fill="paint('top')" />
        <path d="M0 0-25-14V14L0 28Z" fill="currentColor" />
        <path d="M0 0 25-14V14L0 28Z" :fill="paint('edge')" />
        <path d="M-20 6V11L-8 18M20 2V-5" stroke-width="1.6" opacity=".7" />
      </g>
    </defs>
    <path d="M-36 0H276V150H-36Z" :fill="paint('grid')" />
    <g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" opacity=".68">
      <path d="M-12 49 28 72H56L92 93M154 65 191 43H218L258 20M10 140 73 103M162 94 206 120H224L252 136" />
      <path d="M-12 91 17 108 84 69M173 83 206 64 244 86M54 0 98 26M145 121 198 152" stroke-dasharray="3 4"/>
      <g fill="white" stroke-width="1.6">
        <circle cx="28" cy="72" r="3"/><circle cx="191" cy="43" r="3"/><circle cx="206" cy="120" r="3"/>
        <circle cx="49" cy="117" r="2.5"/><circle cx="206" cy="64" r="2.5"/>
      </g>
    </g>
    <g v-if="variant === 0" transform="translate(120 52)">
      <path d="M0-15 83 33 0 81-83 33Z" stroke="currentColor" fill="currentColor" fill-opacity=".09" stroke-opacity=".35"/>
      <use :href="'#'+id+'slab'" y="36" opacity=".56" />
      <use :href="'#'+id+'slab'" y="18" opacity=".78" />
      <use :href="'#'+id+'slab'" />
      <path d="M0-25 43 0 0 25-43 0Z" stroke="white" stroke-opacity=".6" />
      <component :is="glyph" transform="matrix(1 .55 -1 .55 0 -17)" :size="32" color="white" :stroke-width="2" />
    </g>
    <g v-else-if="variant === 1">
      <path d="M120 41 198 86 120 131 42 86Z" fill="currentColor" opacity=".14"/>
      <path d="M120 20 198 65V86L120 131 42 86V65Z" stroke="currentColor" stroke-dasharray="3 3" opacity=".65" />
      <use :href="'#'+id+'box'" x="120" y="56" opacity=".68" />
      <use :href="'#'+id+'box'" x="82" y="77"/>
      <use :href="'#'+id+'box'" x="158" y="77"/>
      <use :href="'#'+id+'box'" x="120" y="98"/>
      <use :href="'#'+id+'box'" x="120" y="42"/>
      <path d="M120 70V91M94 36 82 43V59M146 36 158 43V59" stroke="white" stroke-width="2" stroke-dasharray="3 3"/>
    </g>
    <g v-else transform="translate(120 75) rotate(-22)">
      <g v-for="i in 3" :key="i" :transform="'translate('+(i-2)*37+' 0)'">
        <ellipse rx="26" ry="50" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 5" />
        <path d="M6-46C-27-46-27 46 6 46H-6C-39 46-39-46-6-46Z" :fill="paint('top')" stroke="white"/>
        <path d="M-6-46C27-46 27 46-6 46H6C39 46 39-46 6-46Z" :fill="paint('edge')" stroke="white"/>
        <path d="M6-46C-24-46-24 46 6 46S36-46 6-46Z" stroke="white" stroke-width="1.5" />
      </g>
      <path d="M-101 0H101" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4" />
      <g fill="currentColor" stroke="white" stroke-width="2">
        <circle cx="-76" cy="0" r="6"/><circle cx="0" cy="0" r="6"/><circle cx="76" cy="0" r="6"/>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.art {
  --light: color-mix(in srgb, var(--tone) 42%, white);
  --shade: color-mix(in srgb, var(--tone) 78%, #110934);
  display: block; width: 100%; height: 100%; color: var(--tone);
  background: linear-gradient(135deg, color-mix(in srgb, var(--tone) 6%, white), color-mix(in srgb, var(--tone) 19%, white));
}
:root[data-theme=dark] .art { filter: brightness(.84) saturate(1.2); }
</style>

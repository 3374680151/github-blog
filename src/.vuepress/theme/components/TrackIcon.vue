<script setup lang="ts">
import { BrainCircuit, Cloud, CodeXml, BookOpen } from '@lucide/vue'
defineProps<{ id: string; size: number }>()
const icons: Record<string, typeof BookOpen> = { ai: BrainCircuit, cloud: Cloud, go: CodeXml }
</script>

<template>
  <component :is="icons[id] ?? BookOpen" :size="size" :stroke-width="1.75" aria-hidden="true" />
</template>

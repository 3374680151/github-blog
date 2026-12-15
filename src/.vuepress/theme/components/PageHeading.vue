<script setup lang="ts">
import { usePageData } from 'vuepress/client'

defineProps<{ subtitle?: string }>()
const page = usePageData()
</script>

<template>
  <header class="page-heading">
    <div>
      <h1>{{ page.title }}</h1>
      <p v-if="subtitle || page.frontmatter.description">{{ subtitle || page.frontmatter.description }}</p>
    </div>
    <slot />
  </header>
</template>

<style scoped lang="scss">
.page-heading {
  display: flex; justify-content: space-between; align-items: center; gap: 16px;
  margin: clamp(34px, 3.6vw, 54px) 0 32px;
  h1 { font-size: clamp(31px, 3.1vw, 40px); line-height: 1.3; letter-spacing: -.035em; }
  h1::after { content: ''; display: inline-block; width: .17em; height: .17em; margin-left: .11em; background: var(--sun); border-radius: 100%; }
  p { margin-top: 9px; text-wrap: pretty; font-size: 15px; color: var(--muted); }
}
@media(max-width: 760px) {
  .page-heading { margin: 24px 0 18px; flex-direction: column; align-items: stretch; }
  .page-heading p { font-size: 14px; margin-top: 6px; }
}
</style>

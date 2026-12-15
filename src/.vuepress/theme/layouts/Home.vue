<script setup lang="ts">
import { RouteLink, usePageFrontmatter } from 'vuepress/client'
import { ArrowRight } from '@lucide/vue'
import type { Post } from '../posts'
import HomeHero from '../components/home/HomeHero.vue'
import CategoryGrid from '../components/CategoryGrid.vue'
import HomeFeed from '../components/home/HomeFeed.vue'

defineProps<{ posts: Post[] }>()
const home = usePageFrontmatter<{ featuredCategories?: string[] }>()
</script>

<template>
  <HomeHero />
  <div class="home-body">
    <HomeFeed :posts="posts" />
    <section v-if="posts.length" id="topics" aria-labelledby="topics-heading">
      <div class="section-head">
        <h2 id="topics-heading">技术分类</h2>
        <RouteLink to="/topics/">全部分类 <ArrowRight :size="16" aria-hidden="true" /></RouteLink>
      </div>
      <CategoryGrid :posts="posts" :featured="home.featuredCategories" :limit="6" />
    </section>

  </div>
</template>

<style scoped lang="scss">
.home-body {
  --home-row: clamp(86px, 10.6svh, 104px);
  width: var(--home-width);
  margin-inline: auto;
  padding-top: clamp(24px, 4svh, 48px);
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(310px, 1fr);
  align-items: start;
  gap: clamp(38px, 5.8vw, 84px);
  :deep(.section-head) {
    margin: 0 0 16px;
    h2 {
      margin: 0;
      font-size: clamp(20px, 1.6vw, 23px);
      line-height: 1.35;
      font-weight: 630;
    }
    a { min-height: 36px; gap: 6px; font-weight: 500; }
    a:not(.resume) { color: var(--muted); }
    a:hover { color: var(--accent); }
  }
}

@media (max-width: 960px) {
  .home-body { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  #topics { order: -1; }
}

@media (max-width: 720px) {
  .home-body {
    padding-top: 12px;
    gap: 16px;
    :deep(.section-head) {
      gap: 8px;
      margin-bottom: 6px;
      h2 { font-size: 19px; white-space: nowrap; }
      a { min-height: 44px; }
    }
  }
}
</style>

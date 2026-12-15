<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { ArrowRight } from '@lucide/vue'
import type { Post } from '../../posts'
import { useLibrary } from '../../composables/useLibrary'
import PostCard from '../PostCard.vue'

const props = defineProps<{ posts: Post[] }>()
const { resume } = useLibrary()
const recent = computed(() => resume(props.posts))
const latest = computed(() => props.posts.slice(0, 3))
</script>

<template>
  <section v-if="latest.length" id="articles" aria-labelledby="latest">
    <div class="section-head">
      <h2 id="latest">最近更新</h2>
      <div class="head-links">
        <RouteLink v-if="recent" class="resume" :to="recent.to" :title="recent.post.title">
          继续阅读 <span class="sr-only">{{ recent.post.title }} {{ recent.section?.title }}</span>
        </RouteLink>
        <RouteLink to="/categories/">全部文章 <ArrowRight :size="16" aria-hidden="true" /></RouteLink>
      </div>
    </div>

    <PostCard v-for="post in latest" :key="post.path" :post="post" />
  </section>
</template>

<style scoped lang="scss">
.head-links {
  display: flex;
  align-items: center;
  gap: 0 12px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.resume {
  color: var(--accent);
  font-weight: 600;
}
</style>

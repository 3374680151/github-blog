<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { ArrowUpRight } from '@lucide/vue'
import { categoriesOf, colorOf, trackOf, type Post } from '../posts'
import { topicsLink } from '../data/topics'
import TrackIcon from './TrackIcon.vue'

const props = defineProps<{ posts: Post[]; featured?: string[]; limit?: number }>()

const categories = computed(() => {
  const groups = new Map<string, Post[]>()
  for (const post of props.posts) {
    const group = groups.get(post.category)
    if (group) group.push(post)
    else groups.set(post.category, [post])
  }
  const names = new Set([...(props.featured ?? []), ...categoriesOf(props.posts)])
  return [...names]
    .filter(name => groups.has(name))
    .slice(0, props.limit)
    .map(name => {
      const group = groups.get(name)!
      const track = trackOf(name)
      const tags = [...new Set(group.flatMap(post => post.tags))].filter(tag => tag !== name)
      const totalMinutes = group.reduce((sum, post) => sum + post.minutes, 0)
      return {
        name,
        count: group.length,
        minutes: totalMinutes,
        id: track?.id ?? 'book',
        color: colorOf(name),
        description: track?.topics ?? (tags.slice(0, 3).join(' · ') || group[0].title),
      }
    })
})
</script>

<template>
  <div v-if="categories.length" class="topics" :class="{ featured: Boolean(limit) }">
    <RouteLink
      v-for="(item, index) in categories"
      :key="item.name"
      class="topic"
      :to="topicsLink(item.name)"
      :style="{ '--tone': item.color }"
    >
      <svg class="art" viewBox="0 0 150 140" aria-hidden="true" fill="none" stroke="currentColor">
        <g v-if="index % 3 === 0">
          <ellipse
            v-for="i in 29"
            :key="i"
            cx="108"
            cy="85"
            rx="37"
            ry="62"
            :transform="`rotate(${i * 6} 94 85)`"
          />
        </g>
        <g v-else-if="index % 3 === 1">
          <rect
            v-for="i in 15"
            :key="i"
            x="-43"
            y="-43"
            width="86"
            height="86"
            rx="11"
            :transform="`translate(102 ${46 + i * 4.6}) scale(1 .56) rotate(45)`"
          />
        </g>
        <g v-else>
          <rect
            v-for="i in 19"
            :key="i"
            x="-52"
            y="-29"
            width="104"
            height="58"
            rx="29"
            :transform="`translate(${59 + i * 4.6} ${92 - i}) rotate(-46) skewX(-14)`"
          />
        </g>
      </svg>

      <div class="icons">
        <span class="icon-badge">
          <TrackIcon :id="item.id" :size="22" />
        </span>
        <ArrowUpRight v-if="!limit" class="arrow" :size="18" aria-hidden="true" />
      </div>

      <div class="name">
        <span>{{ item.name }}</span>
        <small>{{ item.count }} 篇<span v-if="!limit"> · {{ item.minutes }} 分钟</span></small>
      </div>
      <p>{{ item.description }}</p>
    </RouteLink>
  </div>
  <p v-else>还没有发布文章。</p>
</template>

<style scoped lang="scss">
.topics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.topic {
  --color: color-mix(in srgb, var(--tone) 82%, var(--ink));
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: clamp(18px, 1.8vw, 24px);
  background: color-mix(in srgb, var(--tone) 7%, var(--paper));
  border-radius: 18px;
  border: 1px solid color-mix(in srgb, var(--tone) 16%, var(--paper));
  transition: box-shadow 0.2s, border-color 0.2s, background-color 0.2s;
  &:hover {
    border-color: color-mix(in srgb, var(--tone) 38%, var(--paper));
    background: color-mix(in srgb, var(--tone) 10%, var(--paper));
    box-shadow: 0 10px 26px color-mix(in srgb, var(--tone) 12%, transparent);
  }
  &:hover .arrow {
    color: var(--color);
  }
}

.art {
  position: absolute;
  z-index: -1;
  right: -6%;
  bottom: -10%;
  width: 46%;
  max-height: 105%;
  color: var(--color);
  opacity: 0.28;
  mask-image: linear-gradient(120deg, transparent 5%, black 50%);
}

.icons {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.icon-badge {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  color: var(--color);
  background: color-mix(in srgb, var(--tone) 14%, var(--panel));
}

.arrow {
  color: var(--muted);
  transition: color 0.18s;
}

.name {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
  font-size: clamp(18px, 1.55vw, 21px);
  font-weight: 650;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
  small {
    color: var(--muted);
    font-size: 12px;
    font-weight: 500;
    letter-spacing: normal;
    white-space: nowrap;
  }
}

.topic p {
  color: color-mix(in srgb, var(--ink) 74%, var(--tone));
  font-size: 14px;
  line-height: 1.55;
  margin-top: 6px;
}

@media (max-width: 960px) {
  .topics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .topics:not(.featured) .topic:first-child:nth-last-child(odd) {
    grid-column: 1 / -1;
  }
}

@media (max-width: 560px) {
  .topics {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }
  .topic {
    padding: 16px;
    border-radius: 14px;
  }
  .icons {
    margin-bottom: 12px;
  }
  .art {
    width: 132px;
    opacity: 0.2;
  }
}

.featured {
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;

  .topic {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-content: center;
    gap: 4px 16px;
    min-height: calc(var(--home-row) - 8px);
    padding: 12px 22px;
    border-radius: 13px;
    border-color: color-mix(in srgb, var(--tone) 14%, var(--paper));
    background: linear-gradient(110deg, var(--paper), color-mix(in srgb, var(--tone) 11%, var(--paper)));
    &:hover { border-color: color-mix(in srgb, var(--tone) 42%, var(--paper)); }
  }
  .icons { grid-row: 1 / 3; margin: 0; }
  .icon-badge { width: 26px; height: 26px; background: none; }
  .icon-badge svg { width: 100%; height: 100%; }
  .name { font-size: 17px; line-height: 1.45; }
  .topic p {
    margin: 0;
    font-size: 13px;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .art {
    width: 124px;
    max-height: none;
    right: -8px;
    bottom: -20px;
    opacity: .4;
    mask-image: linear-gradient(100deg, transparent 8%, black 64%);
  }
}

@media (max-width: 960px) {
  .featured { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .featured .topic { padding: 12px; column-gap: 10px; }
  .featured .art { width: 90px; opacity: .25; }
  .featured .name { font-size: 16px; }
}

@media (min-width: 961px) {
  .featured:has(> :nth-child(4)) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    .topic:first-child:nth-last-child(odd) { grid-column: 1 / -1; }
    .topic { display: flex; justify-content: center; gap: 8px; padding: 13px 14px; }
    .topic p { display: none; }
    .art { width: 84px; opacity: .22; }
  }
}

@media (max-width: 720px) {
  .featured {
    gap: 9px;
    .topic {
      display: flex;
      padding: 14px 11px;
      gap: 10px;
      min-height: 0;
    }
    .icon-badge { width: 21px; height: 21px; }
    .name { font-size: 15px; gap: 1px 6px; }
    .topic p { display: none; }
    .art { width: 78px; bottom: -10px; opacity: .27; }
  }
}
@media (max-width: 560px) {
  .featured .name { flex-direction: column; }
}
</style>

<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef } from 'vue'
import { usePageFrontmatter, withBase } from 'vuepress/client'
import { Pause, Play } from '@lucide/vue'

const home = usePageFrontmatter<{ headline: string; description: string }>()
const slides = [
  {
    src: '/images/home/earth.webp',
    srcset: `${withBase('/images/home/earth-small.webp')} 1440w, ${withBase('/images/home/earth.webp')} 2880w`,
    position: 'center 32%',
    label: '地球夜景',
  },
  { src: '/images/home/signal.webp', position: 'center 42%', label: '射电望远镜' },
  { src: '/images/home/cloud.webp', position: 'center 48%', label: '山间云海' },
  { src: '/images/home/road.webp', position: 'center 52%', label: '山路光轨' },
]

const activeIndex = shallowRef(0)
const paused = shallowRef(false)
const hovered = shallowRef(false)
const focused = shallowRef(false)
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  paused.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  timer = setInterval(() => {
    if (!paused.value && !hovered.value && !focused.value) {
      activeIndex.value = (activeIndex.value + 1) % slides.length
    }
  }, 5500)
})

onUnmounted(() => clearInterval(timer))
</script>

<template>
  <section class="hero" aria-label="博客首页" aria-roledescription="轮播图"
    @mouseenter="hovered = true" @mouseleave="hovered = false"
    @focusin="focused = true" @focusout="focused = false">
    <div class="slides" aria-hidden="true">
      <img
        v-for="(slide, index) in slides"
        :key="slide.src"
        :class="{ active: index === activeIndex }"
        :src="withBase(slide.src)"
        :srcset="slide.srcset"
        :sizes="slide.srcset ? '100vw' : undefined"
        :fetchpriority="index === 0 ? 'high' : 'low'"
        :style="{ objectPosition: slide.position }"
        alt=""
      />
    </div>

    <div class="hero-content">
      <h1>{{ home.headline }}</h1>
      <p v-if="home.description">{{ home.description }}</p>
    </div>

    <div class="carousel-controls" role="group" aria-label="切换背景图">
      <button v-for="(slide, index) in slides" :key="slide.src" type="button"
        class="dot" :aria-pressed="index === activeIndex" :aria-label="'切换到' + slide.label"
        @click="activeIndex = index" />
      <button type="button" class="playback" :aria-label="paused ? '恢复自动轮播' : '暂停自动轮播'"
        @click="paused = !paused">
        <Play v-if="paused" :size="14" aria-hidden="true" />
        <Pause v-else :size="14" aria-hidden="true" />
      </button>
    </div>
  </section>
</template>

<style scoped lang="scss">
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: grid;
  place-items: center;
  text-align: center;
  color: #fff;
  background: #060913;
  min-height: clamp(360px, 64svh, 680px);
  margin-top: calc(-1 * var(--bar));
  padding: calc(var(--bar) + 20px) 18px 60px;
}

.slides, .slides img, .slides::after {
  position: absolute;
  inset: 0;
}

.slides {
  z-index: -1;
  pointer-events: none;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity .9s ease;
    &.active { opacity: 1; }
  }
  &::after {
    content: '';
    background:
      radial-gradient(ellipse 50% 62% at center, rgb(4 8 18 / 44%), transparent),
      linear-gradient(rgb(4 8 18 / 65%), rgb(4 8 18 / 25%) 56%, rgb(4 8 18 / 52%));
  }
}

.hero-content {
  text-shadow: 0 2px 18px rgb(0 0 0 / 40%);
  h1 {
    font-size: clamp(36px, 4.4vw, 58px);
    line-height: 1.2;
    font-weight: 650;
    letter-spacing: -.04em;
    text-wrap: balance;
  }
  p {
    margin-top: 16px;
    font-size: clamp(16px, 1.5vw, 20px);
    letter-spacing: .05em;
    color: #ecf1f9;
    text-wrap: balance;
  }
}

.carousel-controls {
  position: absolute;
  bottom: 10px;
  display: flex;
  align-items: center;
  button {
    display: grid;
    place-items: center;
    width: 30px;
    height: 40px;
    color: #fff;
    border-radius: 8px;
  }
  .dot::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 4px;
    background: rgb(255 255 255 / 52%);
    transition: width .2s, background .2s;
  }
  .dot[aria-pressed=true]::before { width: 20px; background: #fff; }
  .dot:hover::before { background: #fff; }
}

@media (max-width: 720px) {
  .hero { min-height: clamp(288px, 52svh, 480px); padding-block: calc(var(--bar) + 12px) 54px; }
  .hero-content h1 { font-size: clamp(27px, 8.2vw, 38px); }
  .hero-content p { margin-top: 12px; font-size: 15px; }
  .carousel-controls { bottom: 4px; }
}
@media (pointer: coarse) {
  .carousel-controls button { width: 44px; height: 44px; }
}
</style>

<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef, useTemplateRef } from 'vue'
import { usePageFrontmatter, withBase } from 'vuepress/client'
import { Pause, Play } from '@lucide/vue'
import { effect, sparkle } from '../../composables/useEffects'
import EffectPicker from './EffectPicker.vue'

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

const hero = useTemplateRef('hero')
const orbit = useTemplateRef('orbit')
const activeIndex = shallowRef(0)
const paused = shallowRef(true)
const hovered = shallowRef(false)
const visible = shallowRef(false)
const touch = shallowRef<PointerEvent>()
let observer: IntersectionObserver
let motion: MediaQueryList
let lastSpark = 0

function followMotionPreference() {
  paused.value = motion.matches
}

function advance(step = 1) {
  activeIndex.value = (activeIndex.value + step + slides.length) % slides.length
}

function swipe(event: PointerEvent) {
  if (touch.value?.pointerId !== event.pointerId) return
  const dx = event.clientX - touch.value.clientX
  const dy = event.clientY - touch.value.clientY
  touch.value = undefined
  if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) advance(dx < 0 ? 1 : -1)
}

function moveSky(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || motion.matches || effect.value === 'off' || event.buttons) return
  if ((event.target as Element).closest('.carousel-controls, .effects')) return
  if (event.timeStamp - lastSpark > 58) {
    lastSpark = event.timeStamp
    sparkle(event.clientX, event.clientY, Math.random() * 12 - 6, 16, 6 + Math.random() * 4, '#b6e9ff')
  }
  if (activeIndex.value || !orbit.value || !hero.value) return
  const rect = hero.value.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width - .5
  const y = (event.clientY - rect.top) / rect.height - .5
  orbit.value.style.translate = `${x * 24}px ${y * 14}px`
}

function leave() {
  hovered.value = false
  orbit.value?.style.removeProperty('translate')
}

onMounted(() => {
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  followMotionPreference()
  motion.addEventListener('change', followMotionPreference)
  observer = new IntersectionObserver(([entry]) => { visible.value = entry.isIntersecting })
  if (hero.value) observer.observe(hero.value)
})

onUnmounted(() => {
  motion.removeEventListener('change', followMotionPreference)
  observer.disconnect()
})
</script>

<template>
  <section ref="hero" class="hero" aria-label="博客首页" aria-roledescription="轮播图"
    @pointerenter="hovered = $event.pointerType === 'mouse'" @pointermove="moveSky" @pointerleave="leave"
    @pointerdown="touch = $event.pointerType === 'touch' && $event.isPrimary ? $event : undefined"
    @pointerup="swipe" @pointercancel="touch = undefined">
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
    <div ref="orbit" class="orbit" :class="{ bright: activeIndex === 0 }" aria-hidden="true">
      <template v-if="activeIndex === 0 && visible && !paused && effect !== 'off'">
        <i v-for="n in 18" :key="n" :style="{ left: (n * 37 % 97) + '%', top: (n * 19 % 43) + '%', animationDelay: -n * .73 + 's' }" />
      </template>
    </div>

    <div class="hero-content">
      <h1>{{ home.headline }}</h1>
      <p v-if="home.description">{{ home.description }}</p>
    </div>
    <EffectPicker />

    <div class="carousel-controls" role="group" aria-label="切换背景图"
      :class="{ stopped: paused || hovered || !visible || touch }">
      <button v-for="(slide, index) in slides" :key="slide.src" type="button"
        class="dot" :aria-pressed="index === activeIndex" :aria-label="'切换到' + slide.label"
        @click="activeIndex = index">
        <span class="track">
          <span v-if="index === activeIndex" class="fill" @animationend="advance()" />
        </span>
      </button>
      <button type="button" class="playback" :aria-label="paused ? '恢复自动轮播' : '暂停自动轮播'"
        @click="paused = !paused; hovered = false">
        <Play v-if="paused" :size="13" fill="currentColor" aria-hidden="true" />
        <Pause v-else :size="13" fill="currentColor" aria-hidden="true" />
      </button>
    </div>
  </section>
</template>

<style scoped lang="scss">
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  touch-action: pan-y pinch-zoom;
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
      radial-gradient(ellipse 42% 50% at center, rgb(3 12 32 / 55%), transparent),
      linear-gradient(rgb(2 8 23 / 64%), rgb(6 19 42 / 12%) 54%, rgb(2 9 24 / 54%));
  }
}

.orbit {
  position: absolute;
  z-index: -1;
  pointer-events: none;
  top: 9%;
  left: 50%;
  transform: translateX(-50%);
  width: max(104%, 820px);
  height: 56%;
  background: url('../../styles/orbit.svg') center / 100% 100% no-repeat,
    radial-gradient(ellipse 45% 32% at 72% 35%, #207bff33, transparent);
  transition: translate .65s ease-out, opacity .9s;
  opacity: 0;
  &.bright { opacity: 1; }
  i {
    position: absolute; width: 2px; height: 2px; border-radius: 50%;
    background: white; box-shadow: 0 0 7px 1px #78c9ff;
    animation: twinkle 3.6s ease-in-out alternate infinite;
  }
}
@keyframes twinkle { from { opacity: .1; } to { opacity: .85; } }
@media (prefers-reduced-motion: reduce) { .orbit i { display: none; } }

.hero-content {
  text-shadow: 0 3px 24px rgb(0 8 30 / 55%);
  h1 {
    font-size: clamp(36px, 4.4vw, 58px);
    line-height: 1.2;
    font-weight: 650;
    letter-spacing: -.025em;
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
  bottom: 14px;
  display: flex;
  align-items: center;
  button {
    display: grid;
    place-items: center;
    width: 38px;
    height: 44px;
    color: #fff;
    border-radius: 8px;
  }
  .track {
    width: 23px;
    height: 3px;
    border-radius: 4px;
    background: #ffffff59;
    overflow: hidden;
    transition: width .24s, background .2s;
  }
  .dot:hover .track { background: #ffffffa6; }
  .dot[aria-pressed=true] .track { width: 34px; background: #82c2ff88; }
  .fill {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: white;
    transform-origin: left;
    animation: progress 5.5s linear both;
  }
  &.stopped .fill, &:has(.dot:focus-visible) .fill { animation-play-state: paused; }
  .playback { margin-left: 4px; }
}
@keyframes progress { from { transform: scaleX(.16); } to { transform: scaleX(1); } }

@media (max-width: 720px) {
  .hero { min-height: clamp(288px, 52svh, 480px); padding-block: calc(var(--bar) + 12px) 54px; }
  .slides::after { background: linear-gradient(#020817b3, #03112855 30%, #020a1c88 56%, #02081755 75%, #020817b3); }
  .hero-content h1 { font-size: clamp(27px, 8.2vw, 38px); }
  .hero-content p { margin-top: 12px; font-size: 15px; }
  .orbit { top: 14%; }
  .carousel-controls { bottom: 6px; }
}
@media (pointer: coarse) {
  .carousel-controls button { width: 44px; height: 44px; }
}
</style>

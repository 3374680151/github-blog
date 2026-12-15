<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'
import { useRoute, useRouter, withoutScrollRestoration } from 'vuepress/client'
import { ArrowUpRight } from '@lucide/vue'
import PageHeading from '../components/PageHeading.vue'
import ToolEditor from '../components/ToolEditor.vue'
import { devResources, devTools } from '../data/workbench'

const route = useRoute()
const tools = devTools
const resources = devResources
const router = useRouter()
const mounted = shallowRef(false)
onMounted(() => { mounted.value = true })
const active = computed(() => mounted.value && tools.some(item => item.id === route.query.tool)
  ? route.query.tool : tools[0].id)
function select(id: string) {
  router.push(withoutScrollRestoration({ path: route.path, query: { ...route.query, tool: id } }))
}
</script>

<template>
  <PageHeading />
  <div class="tabs" role="group" aria-label="开发工具">
    <button v-for="item in tools" :key="item.id" :aria-pressed="active === item.id" @click="select(item.id)">
      <component :is="item.icon" :size="18" /><span>{{ item.name }}<small>{{ item.summary }}</small></span>
    </button>
  </div>
  <ToolEditor v-for="item in tools" v-show="active === item.id" :key="item.id" :tool="item" />
  <h2>开发资源</h2>
  <div class="resources">
    <a v-for="[title, desc, url] in resources" :key="url" :href="url" target="_blank" rel="noopener noreferrer">
      <ArrowUpRight :size="17" /><strong>{{ title }}</strong><small>{{ desc }}</small>
    </a>
  </div>
</template>

<style scoped lang="scss">
.tabs {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding: 0 10px; gap: 8px; background: var(--panel);
  border: 1px solid var(--line); border-bottom: 0; border-radius: 18px 18px 0 0;
}
.tabs button {
  display: flex; align-items: center; justify-content: center; gap: 14px; text-align: left; padding: 16px 6px;
  font-size: 15px; color: var(--muted); border-bottom: 3px solid transparent;
  &:hover { color: var(--ink); }
  &[aria-pressed=true] { color: var(--accent); border-color: currentColor; font-weight: 600; }
}
.tabs small { display: block; color: var(--muted); font-size: 13px; margin-top: 2px; font-weight: 400; }
@media(max-width: 900px) { .tabs small { display: none; } }
h2 { margin: 42px 0 18px; }
.resources { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 15px; }
.resources a {
  padding: 18px 20px; border: 1px solid var(--line); background: var(--panel); border-radius: 14px;
  &:hover { border-color: var(--accent); }
  svg { float: right; margin-top: 5px; color: var(--accent); }
  small { display: block; margin-top: 5px; color: var(--muted); }
}
@media(max-width: 1030px) { .resources { grid-template-columns: repeat(2,minmax(0,1fr)); } }
@media(max-width: 720px) {
  .tabs { gap: 0; padding: 0 5px; }
  .tabs button { flex-direction: column; font-size: 13px; gap: 5px; padding: 12px 0; }
  .resources { grid-template-columns: 1fr; gap: 10px; }
  h2 { margin-top: 28px; }
}
</style>

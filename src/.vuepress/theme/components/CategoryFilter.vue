<script setup lang="ts">
defineProps<{ names: string[]; active: string; counts?: Record<string, number> }>()
defineEmits<{ select: [name: string] }>()
</script>

<template>
  <nav class="directions" aria-label="按技术方向筛选">
    <button v-for="name in ['', ...names]" :key="name" :aria-pressed="active === name" @click="$emit('select', name)">
      {{ name || '全部' }}<small v-if="counts">{{ counts[name] }}</small>
    </button>
  </nav>
</template>

<style scoped lang="scss">
.directions { display: flex; gap: 7px; flex-wrap: wrap; }
button {
  display: inline-flex; gap: 6px; align-items: center; min-height: 38px; padding: 6px 16px; border: 1px solid var(--line); border-radius: 24px;
  color: var(--ink); background: var(--panel); font-size: 14px; overflow-wrap: anywhere;
  transition: color .16s, background .16s, border-color .16s;
  &:hover { border-color: var(--accent); color: var(--accent); }
  &[aria-pressed=true] {
    color: var(--accent); font-weight: 550;
    background: color-mix(in srgb, var(--accent) 9%, var(--panel));
    border-color: color-mix(in srgb, var(--accent) 32%, var(--line));
  }
}
small { font: 12px var(--mono); }
@media(max-width: 475px) { small { display: none; } }
@media(max-width: 760px) {
  .directions { gap: 6px; }
  button { min-height: 40px; font-size: 14px; padding-inline: 12px; }
}
@media(max-width: 375px) { button { font-size: 13px; padding-inline: 10px; } }
</style>

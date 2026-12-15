import { computed } from 'vue'
import { usePageFrontmatter } from 'vuepress/client'
import { useLibrary } from './useLibrary'

export type ReadingPreferences = {
  layout: 'standard' | 'wide' | 'focus'
  font: number
  wrap: boolean
  green: boolean
}

type ReaderOptions = Partial<ReadingPreferences> & {
  sidebar?: boolean
  outline?: boolean
  summary?: boolean
  meta?: boolean
  navigation?: boolean
}

// 作者在 Markdown 中设置初始排版，读者的调整只覆盖当前文章。
export function useArticleSettings(path: string) {
  const frontmatter = usePageFrontmatter<{ reader?: ReaderOptions }>()
  const { library, update } = useLibrary()
  const options = computed(() => frontmatter.value.reader ?? {})
  const overrides = computed(() => library.value.articles[path])
  const defaults = computed<ReadingPreferences>(() => {
    const { layout, font, wrap } = options.value
    return {
      layout: layout === 'wide' || layout === 'focus' ? layout : 'standard',
      font: typeof font === 'number' && Number.isInteger(font) && font >= 15 && font <= 21 ? font : library.value.font,
      wrap: typeof wrap === 'boolean' ? wrap : library.value.wrap,
      green: options.value.green === true,
    }
  })
  const settings = computed(() => ({ ...defaults.value, ...overrides.value }))

  function change(values: Partial<ReadingPreferences>) {
    const next = { ...overrides.value, ...values }
    for (const key of Object.keys(next) as (keyof ReadingPreferences)[]) {
      if (next[key] === defaults.value[key]) delete next[key]
    }
    update({ articles: { ...library.value.articles, [path]: Object.keys(next).length ? next : undefined } })
  }

  return { options, settings, defaults, modified: computed(() => !!overrides.value), change, reset: () => change(defaults.value) }
}

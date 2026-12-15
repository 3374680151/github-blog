import { computed, shallowRef, watch, type Ref } from 'vue'
import type { Heading, Post } from '../posts'

type SearchIndex = Record<string, { link: string; text: string }[]>
export interface SearchHit { post: Post; heading?: Heading; body?: boolean }

export function usePostSearch(posts: Ref<Post[]>, query: Ref<string>) {
  const index = shallowRef<SearchIndex>()
  const loading = shallowRef(false)
  const failed = shallowRef(false)
  const terms = computed(() => query.value.toLowerCase().trim().split(/\s+/).filter(Boolean))
  watch(terms, async words => {
    if (!words.length || index.value || loading.value) return
    loading.value = true
    failed.value = false
    try {
      index.value = (await import('../../.temp/post-search')).default
    } catch {
      failed.value = true
    } finally {
      loading.value = false
    }
  }, { immediate: true })

  const hits = computed<SearchHit[]>(() => {
    if (!terms.value.length) return posts.value.map(post => ({ post }))
    const results: SearchHit[] = []
    for (const post of posts.value) {
      const meta = [post.title, post.shortTitle, post.category, post.series, post.description, ...post.tags].join(' ').toLowerCase()
      const missing = terms.value.filter(word => !meta.includes(word))
      if (!missing.length) {
        results.push({ post })
        continue
      }
      const headings = post.sections.flatMap(section => [section, ...section.children])
      const matches = (text: string) => missing.every(word => text.includes(word))
      const heading = headings.find(item => matches(item.title.toLowerCase()))
      if (heading) {
        results.push({ post, heading })
        continue
      }
      const blocks = index.value?.[post.path]
      const block = blocks?.find(item => matches(item.text))
      if (block || (blocks && matches(blocks.map(item => item.text).join(' ')))) {
        results.push({ post, heading: headings.find(item => item.link === block?.link), body: true })
      }
    }
    return results
  })
  return { hits, loading, failed }
}

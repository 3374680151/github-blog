import { computed, onMounted, shallowRef, type Ref } from 'vue'
import { useRoute, useRouter, withoutScrollRestoration } from 'vuepress/client'
import { categoriesOf, directoryOf, tagsOf, type Post } from '../posts'
import { useLibrary } from './useLibrary'
import { usePostSearch } from './usePostSearch'

export function useCatalog(posts: Ref<Post[]>) {
  const route = useRoute()
  const router = useRouter()
  const { library, resume } = useLibrary()
  const mounted = shallowRef(false)
  onMounted(() => { mounted.value = true })
  // 静态 HTML 是完整列表，挂载后再应用地址栏和本地阅读记录。
  const param = (key: string) => computed(() => mounted.value ? String(route.query[key] ?? '') : '')
  const category = param('category')
  const term = param('q')
  const tag = param('tag')
  const status = param('status')
  const saved = computed(() => mounted.value && route.query.saved === '1')
  const compact = computed(() => mounted.value && route.query.view === 'compact')
  const oldest = computed(() => mounted.value && route.query.sort === 'oldest')
  const { hits, loading, failed } = usePostSearch(posts, term)
  const savedPaths = computed(() => new Set(library.value.saved))
  const finished = computed(() => new Set(library.value.finished))
  const selection = computed(() => hits.value.filter(({ post }) => {
    if (saved.value && !savedPaths.value.has(post.path)) return false
    if (status.value === 'read') return finished.value.has(post.path)
    if (status.value === 'unread') return !finished.value.has(post.path)
    return true
  }))
  const categories = computed(() => ['', ...categoriesOf(posts.value)].map(name => ({
    name, count: selection.value.filter(({ post }) => !name || post.category === name).length,
  })))
  const scope = computed(() => selection.value.filter(({ post }) => !category.value || post.category === category.value))
  const tags = computed(() => tagsOf(scope.value.map(hit => hit.post)))
  const results = computed(() => {
    const rows = scope.value.filter(({ post }) => !tag.value || post.tags.includes(tag.value))
    return oldest.value ? rows.reverse() : rows
  })
  const books = computed(() => directoryOf(posts.value).filter(group => !category.value || group.category === category.value)
    .flatMap(group => group.books))
  const recent = computed(() => resume(posts.value))
  const active = computed(() => !!(category.value || saved.value || status.value || tag.value || term.value))

  function change(values: Record<string, string | undefined>, replace = false) {
    const location = withoutScrollRestoration({ path: route.path, query: { ...route.query, ...values } })
    if (replace) router.replace(location)
    else router.push(location)
  }
  function selectCategory(name: string) {
    change({ category: name || undefined, tag: undefined })
  }
  function selectTag(name: string) {
    change({ tag: name === tag.value ? undefined : name })
  }
  function reset() {
    change({ q: undefined, category: undefined, tag: undefined, saved: undefined, status: undefined })
  }
  return { category, term, tag, status, saved, compact, oldest, active, categories, results, tags, books, recent,
    loading, failed, change, reset, selectCategory, selectTag }
}

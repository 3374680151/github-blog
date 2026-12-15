import { categoryLink, directoryOf, type Post } from '../posts'

export const topicsLink = (category: string) => '/topics/?category=' + encodeURIComponent(category)

// 分类页和导航共用专题。每篇在主专题出现一次，其他标签仍可用于筛选和搜索。
export function topicGroups(posts: Post[]) {
  return directoryOf(posts).map(group => {
    const byTopic = new Map<string, Post[]>()
    for (const post of [...group.books.flatMap(book => book.chapters), ...group.articles]) {
      const key = post.tags[0] || post.series || group.category
      const items = byTopic.get(key) ?? []
      items.push(post)
      byTopic.set(key, items)
    }
    const entries = Array.from(byTopic, ([tag, posts]) => ({
      tag, posts,
      title: posts.every(post => post.folders[0]?.endsWith(' · ' + tag)) ? posts[0].folders[0] : tag,
      to: categoryLink(group.category) + '&tag=' + encodeURIComponent(tag),
    }))
    return { ...group, entries }
  })
}

export type TopicGroup = ReturnType<typeof topicGroups>[number]

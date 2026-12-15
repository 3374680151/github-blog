import { categoryLink, directoryOf, type Post } from '../posts'

// 配置顺序决定专题展示顺序，文章可同时出现在多个专题中。
type Topic = { category: string; tag: string; title: string; cover?: [string, string] }

const topics: Topic[] = [
  { category: 'AI 工程', tag: 'Agent', title: 'AI Agent 工具调用', cover: ['AG', '用本地函数和 MCP 接入库存查询工具'] },
  { category: 'AI 工程', tag: 'RAG', title: 'RAG 与知识库', cover: ['RG', '定位检索偏差，检查模型引用的原文'] },
  { category: '云原生', tag: 'Docker', title: 'Docker 容器网络', cover: ['DK', '弄清宿主机与容器之间的端口映射'] },
  { category: '云原生', tag: 'Kubernetes', title: 'Kubernetes 实战', cover: ['K8', '从 Service 到 Pod 排查流量问题'] },
  { category: 'Go 编程', tag: '并发', title: 'Go 并发编程', cover: ['CH', '管理 channel 的关闭与任务取消'] },
  { category: 'Go 编程', tag: '错误处理', title: 'Go 错误处理', cover: ['ER', '保留错误链，追踪最初的失败原因'] },
]

export const topicsLink = (category: string) => '/topics/?category=' + encodeURIComponent(category)

export function topicGroups(posts: Post[]) {
  // 分组时保留发布日期顺序，专栏另按 chapter 排序。
  const byCategory = new Map<string, Post[]>()
  for (const post of posts) {
    const articles = byCategory.get(post.category) ?? []
    articles.push(post)
    byCategory.set(post.category, articles)
  }
  return directoryOf(posts).map(group => {
    const { category } = group
    const labels = new Map(topics.filter(item => item.category === category).map(item => [item.tag, item]))
    const byTag = new Map<string, Post[]>()
    for (const post of byCategory.get(category)!) {
      if (!post.tags.some(tag => labels.has(tag))) {
        const tag = post.tags[0] ?? ''
        labels.set(tag, { category, tag, title: tag || '未标记文章' })
      }
      for (const tag of post.tags.length ? post.tags : ['']) {
        const articles = byTag.get(tag) ?? []
        articles.push(post)
        byTag.set(tag, articles)
      }
    }
    const entries = Array.from(labels.values(), ({ tag, title, cover }) => ({
      title, tag, cover,
      to: tag ? categoryLink(category) + '&tag=' + encodeURIComponent(tag) : '',
      posts: byTag.get(tag) ?? [],
    })).filter(entry => entry.posts.length)
    return { ...group, entries }
  })
}

export type TopicGroup = ReturnType<typeof topicGroups>[number]

import { Braces, Clock3, Link2 } from '@lucide/vue'
import { tracks } from '../posts'

export interface RadarNote {
  id: string
  name: string
  version: string
  title: string
  body: string
  href: string
  source: string
  color: string
}

export const radarNotes: RadarNote[] = [
  {
    id: 'ai',
    name: 'MCP',
    version: '2025-06-18',
    title: '工具返回值可以直接交给程序处理吗？',
    body: 'MCP 在这个版本引入了结构化工具结果。服务端可以通过 outputSchema 描述返回格式，让调用方按字段读取 structuredContent。可以用一份库存查询结果，对比文本解析与结构校验的差异。',
    href: 'https://modelcontextprotocol.io/specification/2025-06-18/server/tools#structured-content',
    source: 'MCP 协议规范',
  },
  {
    id: 'cloud',
    name: 'Kubernetes',
    version: 'v1.33',
    title: '排查 Service 时，为什么要看 EndpointSlice？',
    body: 'Kubernetes 从 v1.33 开始将 Endpoints API 标记为弃用。旧脚本如果只读一个 Endpoints 对象，迁移时要考虑合并多个 EndpointSlice，并且按服务名称筛选。',
    href: 'https://kubernetes.io/blog/2025/04/24/endpoints-deprecation/',
    source: 'Kubernetes 官方博客',
  },
  {
    id: 'go',
    name: 'Go',
    version: '1.25',
    title: '怎样测试超时逻辑，又不用真的等一分钟？',
    body: 'testing/synctest 在 Go 1.25 成为正式标准库包。它给并发测试提供独立的虚拟时钟。可以选择一个只依赖计时器和 channel 的任务，比较用真实等待和虚拟时间跑完测试的耗时。',
    href: 'https://go.dev/blog/testing-time',
    source: 'Go 官方博客',
  },
].map(note => ({
  ...note,
  color: tracks.find(track => track.id === note.id)?.color ?? '#51758c',
}))

export const devTools = [
  {
    id: 'json',
    name: 'JSON 格式化',
    summary: '校验、缩进美化或一键压缩 JSON',
    icon: Braces,
    sample: '{"name":"CodeSeed","tags":["Go","MCP"]}',
    actions: ['格式化', '压缩'],
    hint: '超长整数请用字符串表示，避免丢失精度。',
    error: 'JSON 格式有误，请检查引号、逗号和括号。',
  },
  {
    id: 'time',
    name: 'Unix 时间戳',
    summary: '秒/毫秒时间戳与 ISO 日期互转',
    icon: Clock3,
    sample: '1704067200',
    actions: ['转日期', '转时间戳'],
    hint: '可输入 10 位秒数、13 位毫秒数或 ISO 日期，如 2024-01-01T00:00:00Z。',
    error: '请检查转换方向，输入 10 位秒数、13 位毫秒数或 ISO 日期。',
  },
  {
    id: 'url',
    name: 'URL 编解码',
    summary: '安全转义和还原 URL 查询参数',
    icon: Link2,
    sample: '技术文章 / Go',
    actions: ['编码', '解码'],
    hint: '适用于 URL 中单个参数值的编码和解码。',
    error: '编码无效，请检查百分号后面的十六进制数。',
  },
]

export const devResources: [string, string, string][] = [
  ['Go Playground', '在线运行 Go 代码', 'https://go.dev/play/'],
  ['Docker Docs', '查阅镜像和容器命令', 'https://docs.docker.com/'],
  ['Kubernetes', '查阅集群配置与资源定义', 'https://kubernetes.io/zh-cn/docs/'],
  ['MCP Inspector', '调试 MCP 工具调用', 'https://modelcontextprotocol.io/docs/tools/inspector'],
]

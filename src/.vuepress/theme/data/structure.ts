// 保留已发布的手册标识，兼容旧的「阶段/笔记」导入路径。
export const rootCourse = {
  category: '云原生',
  title: 'Kubernetes 技术手册',
  id: 'k8s',
  description: '从 Docker 和 containerd 入门，学习 Kubernetes 集群搭建、项目上线、持续交付和日志收集。',
}

export const tracks = [
  { name: 'AI 工程', id: 'ai', color: '#8151de', title: 'AI Agent 开发' },
  { name: '云原生', id: 'cloud', color: '#216ad5', title: '云原生实战' },
  { name: 'Go 编程', id: 'go', color: '#027f87', title: 'Go 语言进阶' },
]

const stagePattern = /^(?:第\s*)?([零〇一二三四五六七八九十百两\d]+)\s*(?:阶段|篇|部分|单元|章|节|课|卷)/
const numericPrefix = /^(\d+)[.、_\s-]+(?=\D)/
const chapterPattern = /^第[零〇一二三四五六七八九十百两\d]+[章节篇课]/
export const isChapterHeading = (name: string) => chapterPattern.test(name.trim())
export const isStage = (name: string) => /^(?:第\s*)?[零〇一二三四五六七八九十百两\d]+\s*阶段/.test(name)

function numberOf(value: string) {
  if (/^\d+$/.test(value)) return Number(value)
  let total = 0
  let digit = 0
  for (const char of value.replaceAll('两', '二').replaceAll('〇', '零')) {
    if (char === '百' || char === '十') {
      total += (digit || 1) * (char === '百' ? 100 : 10)
      digit = 0
    } else digit = '零一二三四五六七八九'.indexOf(char)
  }
  return total + digit
}

export function orderOf(name: string) {
  const number = (stagePattern.exec(name) ?? numericPrefix.exec(name))?.[1]
  return number ? numberOf(number) : Number.MAX_SAFE_INTEGER
}
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })
export function compareName(a: string, b: string) {
  return orderOf(a) - orderOf(b) || collator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0)
}

export function displayName(name: string) {
  return name.replace(numericPrefix, '').replace(/k8s/gi, 'K8s')
    .replace(/docker/gi, 'Docker').replace(/ci[-_]?cd/gi, 'CI/CD').replace(/ELKStack/gi, 'ELK Stack')
    .replace(/(?<=\w)\+(?=\w)/g, ' + ').replace(/\((Docker|containerd)\)$/i, '（$1）')
    .replace(/([a-zA-Z0-9])([\u4e00-\u9fff])/g, '$1 $2')
    .replace(/([\u4e00-\u9fff])([a-zA-Z0-9])/g, '$1 $2')
    .replace(/K8s(?=\d)/g, 'K8s ').replace(/\s+/g, ' ').trim() || name
}

// 文件夹用补零编号保证在 GitHub 和文件管理器中顺序一致，网页保留中文阶段名。
function sectionName(name: string) {
  if (!isStage(name)) return name
  const number = orderOf(name)
  const suffix = name.replace(stagePattern, '').replace(/^[\s·:：_-]+/, '').trim()
  const ordinal = '零一二三四五六七八九十'[number] ?? number
  return `第${ordinal}阶段` + (suffix ? ' · ' + displayName(suffix) : '')
}

export function classify(file: string, data: Record<string, unknown>) {
  const parts = file.replaceAll('\\', '/').replace(/^posts\//, '').split('/')
  const stem = parts.pop()!.replace(/\.md$/i, '')
  const dirs = parts.filter(part => !/^(笔记|文档|notes?|docs?)$/i.test(part))
  // 「01-安装/README.md」「01-安装/安装.md」与「01-安装.md」共用标题和排序规则。
  const leaf = dirs.at(-1)
  const isIndex = /^(index|readme)$/i.test(stem)
  const sameName = leaf && leaf.replace(numericPrefix, '') === stem.replace(numericPrefix, '')
  const articleFolder = leaf && !isStage(leaf) && (isIndex || (sameName && dirs.length > 1))
  const filename = articleFolder ? dirs.pop()! : stem
  const loose = isStage(dirs[0] ?? '')
  const top = loose ? '' : dirs.shift() || ''
  const track = tracks.find(item => item.id === top.toLowerCase() || item.name === top)
  const folderBook = !loose && isStage(dirs[0] ?? '')
  const inferredCategory = loose ? rootCourse.category : track?.name || displayName(top) || '随笔'
  const category = String(data.category ?? '').trim() || inferredCategory
  const defaultTitle = tracks.find(item => item.name === category)?.title || category
  const chapter = typeof data.chapter === 'boolean' ? 0 : Number(data.chapter)
  const explicit = Number.isSafeInteger(chapter) && chapter > 0 ? chapter : 0
  let inferred = ''
  if (loose) inferred = rootCourse.title
  else if (folderBook) inferred = displayName(top)
  else if (dirs.length) inferred = displayName(dirs.shift()!)
  const series = data.series === false ? '' : String(data.series || '').trim() || inferred || (explicit ? defaultTitle : '')
  const folders = series ? dirs.map(sectionName) : []
  const topic = folders[0]?.replace(/^.+?阶段\s*[·:：_\s-]+/, '') || series || category
  const tags = Array.isArray(data.tags) ? data.tags : [data.tags]
  const labels = [...new Set(tags.map(tag => String(tag ?? '').trim()).filter(Boolean))]
  return {
    filename, fallbackTitle: displayName(filename), category, series, folders,
    chapter: series ? explicit : 0,
    tags: labels.length ? labels : [topic],
  }
}

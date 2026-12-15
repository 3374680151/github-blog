// 旧笔记直接以阶段开头，缺少上层的分类、手册名。在这里补足，不移动源文件。
export const rootCourse = {
  category: '云原生',
  title: 'Kubernetes 技术手册',
  id: 'k8s',
  description: '从 Docker 和 containerd 入门，学习 Kubernetes 集群搭建、项目上线、持续交付和日志收集。',
  labels: new Map([
    [1, '容器基础'], [2, '集群部署与管理'], [3, '项目部署实战'],
    [4, 'Jenkins CI/CD'], [5, 'ELK 日志收集'],
  ]),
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
    .replace(/docker/gi, 'Docker').replace(/cicd/gi, 'CI/CD').replace(/ELKStack/gi, 'ELK Stack')
    .replace(/(?<=\w)\+(?=\w)/g, ' + ').replace(/\((Docker|containerd)\)$/i, '（$1）')
    .replace(/([a-zA-Z0-9])([\u4e00-\u9fff])/g, '$1 $2')
    .replace(/([\u4e00-\u9fff])([a-zA-Z0-9])/g, '$1 $2')
    .replace(/K8s(?=\d)/g, 'K8s ').replace(/\s+/g, ' ').trim() || name
}

export function classify(file: string, data: Record<string, unknown>) {
  const parts = file.replaceAll('\\', '/').replace(/^posts\//, '').split('/')
  const stem = parts.pop()!.replace(/\.md$/i, '')
  const dirs = parts.filter(part => !/^(笔记|文档|notes?|docs?)$/i.test(part))
  const isIndex = /^(index|readme)$/i.test(stem)
  const original = isIndex ? dirs.at(-1) || stem : stem
  // 导出的「课程名/笔记/课程名.md」只保留一个课程名。
  if ((dirs.length > 2 || isStage(dirs[0] ?? '')) && dirs.at(-1) === stem && !isStage(stem)) dirs.pop()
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
  const folders = series ? dirs : []
  if (loose && series === rootCourse.title && /^[第零〇一二三四五六七八九十百两\d\s]+阶段$/.test(folders[0])) {
    const label = rootCourse.labels.get(orderOf(folders[0]))
    if (label) folders[0] += ' · ' + label
  }
  const topic = folders[0]?.replace(/^.+?阶段\s*[·:：_\s-]+/, '') || series || category
  const tags = Array.isArray(data.tags) ? data.tags : [data.tags]
  const labels = [...new Set(tags.map(tag => String(tag ?? '').trim()).filter(Boolean))]
  return {
    filename: stem, fallbackTitle: displayName(original), category, series, folders,
    chapter: series ? explicit : 0,
    tags: labels.length ? labels : [topic],
  }
}

import { defineUserConfig } from 'vuepress'
import theme from './theme/index.js'

// GitHub 项目站点默认挂在 /仓库名/ 下。自定义域名可通过 SITE_BASE 覆盖。
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
const folder = (process.env.SITE_BASE ?? (repo && !repo.endsWith('.github.io') ? repo : ''))
  .replace(/^\/+|\/+$/g, '')
const base = folder ? `/${folder}/` as const : '/'

export default defineUserConfig({
  base,
  lang: 'zh-CN',
  title: 'CodeSeed',
  description: 'AI 工程、云原生与 Go 编程的实战文章、技术专栏和开发工具。',
  head: [
    ['link', { rel: 'icon', href: `${base}mark.svg`, type: 'image/svg+xml' }],
    ['script', {}, `try { if (localStorage.getItem('appearance') === 'dark') document.documentElement.dataset.theme = 'dark' } catch {}`],
  ],
  pagePatterns: ['**/*.md', '!.vuepress', '!posts/**/{*.assets,*.accets,assets,images,node_modules}/**'],
  markdown: {
    headers: { level: [2, 3, 4, 5, 6] },
    // 编辑器导出的「笔记.assets/图片.png」按当前文档的相对路径解析。
    assets: { aliasSupport: '@-prefix' },
  },
  theme,
})

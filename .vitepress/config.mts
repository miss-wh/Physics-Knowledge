import { defineConfig } from 'vitepress'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// 中文数字转阿拉伯数字，用于章节目录排序
const CN_DIGITS: Record<string, number> = {
  一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9
}

function cnToNumber(text: string): number {
  if (text === '十') return 10
  const index = text.indexOf('十')
  if (index === -1) return CN_DIGITS[text] ?? 99
  const tens = index === 0 ? 1 : CN_DIGITS[text.slice(0, index)] ?? 0
  const ones = text.slice(index + 1)
  return tens * 10 + (ones ? CN_DIGITS[ones] ?? 0 : 0)
}

function chapterNumber(fileName: string): number {
  const match = fileName.match(/^第([一二三四五六七八九十]+)章/)
  return match ? cnToNumber(match[1]) : 99
}

/** 扫描某个目录下的 Markdown 文件，按章节编号生成侧边栏条目 */
function listChapters(dir: string) {
  const full = path.join(root, dir)
  if (!fs.existsSync(full)) return []
  return fs
    .readdirSync(full)
    .filter((file) => file.endsWith('.md'))
    .sort((a, b) => chapterNumber(a) - chapterNumber(b) || a.localeCompare(b, 'zh-CN'))
    .map((file) => ({
      text: file.replace(/\.md$/, ''),
      link: `/${dir}/${file.replace(/\.md$/, '')}`
    }))
}

const books = [
  { text: '八年级上册', dir: '八年级上册', collapsed: false },
  { text: '八年级下册', dir: '八年级下册', collapsed: true },
  { text: '九年级全一册', dir: '九年级全一册', collapsed: true }
]

const highSchoolBooks = [
  { text: '必修第一册', dir: '必修第一册', collapsed: false },
  { text: '必修第二册', dir: '必修第二册', collapsed: true },
  { text: '必修第三册', dir: '必修第三册', collapsed: true },
  { text: '选择性必修第一册', dir: '选择性必修第一册', collapsed: true },
  { text: '选择性必修第二册', dir: '选择性必修第二册', collapsed: true },
  { text: '选择性必修第三册', dir: '选择性必修第三册', collapsed: true }
]

const sidebar = [
  {
    text: '初中物理',
    collapsed: false,
    items: books.map((book) => ({
      text: book.text,
      collapsed: book.collapsed,
      items: listChapters(book.dir)
    }))
  },
  {
    text: '高中物理',
    collapsed: false,
    items: highSchoolBooks.map((book) => ({
      text: book.text,
      collapsed: book.collapsed,
      items: listChapters(book.dir)
    }))
  }
]

export default defineConfig({
  lang: 'zh-CN',
  title: '物理知识点笔记',
  description: '初中与高中物理知识点整理，含核心概念、公式、典型应用与易错点',
  base: process.env.BASE_PATH || '/',
  outDir: '.vitepress/dist',
  srcExclude: ['README.md', '.obsidian/**', 'node_modules/**', '.vitepress/**'],
  ignoreDeadLinks: true,
  markdown: {
    math: true
  },
  themeConfig: {
    nav: [
      { text: '初中物理', link: '/八年级上册/第一章 机械运动' },
      { text: '高中物理', link: '/必修第一册/第一章 运动的描述' }
    ],
    sidebar,
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一节', next: '下一节' },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '主题',
    search: { provider: 'local' }
  }
})

import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const repoRoot = process.cwd()
const distDir = path.join(repoRoot, '.vitepress', 'dist')

function git(cwd, command) {
  execSync(`git ${command}`, { cwd, stdio: 'inherit' })
}

// 从 origin 推断仓库名，Gitee Pages 的访问路径是 /仓库名/
const remote = execSync('git remote get-url origin', { cwd: repoRoot }).toString().trim()
const repoName = remote.replace(/\.git$/, '').split('/').pop()

console.log(`[deploy] 构建站点，base = /${repoName}/`)
execSync('npm run docs:build', {
  cwd: repoRoot,
  stdio: 'inherit',
  env: { ...process.env, BASE_PATH: `/${repoName}/` }
})

if (!fs.existsSync(path.join(distDir, '.git'))) {
  git(distDir, 'init -b pages')
}

try {
  git(distDir, 'remote remove origin')
} catch {
  // 首次没有 origin，忽略
}
git(distDir, `remote add origin ${remote}`)

git(distDir, 'add -A')
git(distDir, 'commit -m "deploy: 更新站点" --allow-empty')
git(distDir, 'push -f origin pages')

console.log('[deploy] 已推送到 pages 分支，请到 Gitee 仓库的「服务 → Gitee Pages」点击更新')

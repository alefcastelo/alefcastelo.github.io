import { readFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import { parseFrontmatter } from '#/frontmatter'

const RAW_POST = /\/content\/posts\/[^/]+\.md\?raw$/

/**
 * Leaves posts dated after the build day (UTC) out of the build: their markdown
 * becomes an empty string, so neither the pages nor the client bundle carry them.
 * The daily deploy publishes each one on its date. The dev server shows them all.
 */
export function scheduledPosts(): Plugin {
  const today = new Date().toISOString().slice(0, 10)
  return {
    name: 'scheduled-posts',
    apply: 'build',
    transform(_code, id) {
      if (!RAW_POST.test(id)) return undefined
      const { date } = parseFrontmatter(readFileSync(id.replace(/\?raw$/, ''), 'utf8')).meta
      return date !== undefined && date > today ? 'export default ""' : undefined
    },
  }
}

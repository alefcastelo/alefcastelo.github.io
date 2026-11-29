import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { SITE_URL, canonicalUrl } from '../src/site.ts'

const CLIENT_DIR = 'dist/client'
const PAGE_FILE = 'index.html'
const TITLE = /<title>([^<]*)<\/title>/
const INTERNAL_HREF = /href="(\/[^"#?]*)/g

assertTitlesUnique(pageFiles())
assertPageLinksCanonical(pageFiles())
writeFileSync(`${CLIENT_DIR}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
writeFileSync(`${CLIENT_DIR}/sitemap.xml`, sitemapXml(pageUrls()))

function pageFiles(): Array<string> {
  return readdirSync(CLIENT_DIR, { recursive: true, encoding: 'utf8' }).filter(
    (file) => file === PAGE_FILE || file.endsWith(`/${PAGE_FILE}`),
  )
}

function pageUrls(): Array<string> {
  return pageFiles()
    .map((file) => canonicalUrl(pagePath(file)))
    .sort()
}

function pagePath(file: string): string {
  return `/${file.slice(0, -PAGE_FILE.length)}`
}

function assertTitlesUnique(files: Array<string>): void {
  const pathByTitle = new Map<string, string>()
  for (const file of files) {
    const title = pageTitle(file)
    const path = pagePath(file)
    const other = pathByTitle.get(title)
    if (other !== undefined) {
      throw new Error(`Title "${title}" is shared by ${other} and ${path}`)
    }
    pathByTitle.set(title, path)
  }
}

function assertPageLinksCanonical(files: Array<string>): void {
  for (const file of files) {
    const html = readFileSync(`${CLIENT_DIR}/${file}`, 'utf8')
    for (const [, href] of html.matchAll(INTERNAL_HREF)) {
      if (!href.endsWith('/') && isPage(href)) {
        throw new Error(`${pagePath(file)} links to ${href}, which redirects: write ${href}/`)
      }
    }
  }
}

function isPage(path: string): boolean {
  return existsSync(`${CLIENT_DIR}${path}/${PAGE_FILE}`)
}

function pageTitle(file: string): string {
  const html = readFileSync(`${CLIENT_DIR}/${file}`, 'utf8')
  const title = TITLE.exec(html)?.[1]
  if (title === undefined) throw new Error(`${pagePath(file)} has no <title>`)
  return title
}

function sitemapXml(urls: Array<string>): string {
  const entries = urls.map((url) => `  <url><loc>${url}</loc></url>\n`)
  return [
    '<?xml version="1.0" encoding="UTF-8"?>\n',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n',
    ...entries,
    '</urlset>\n',
  ].join('')
}

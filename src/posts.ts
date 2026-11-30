import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import gherkin from 'highlight.js/lib/languages/gherkin'
import go from 'highlight.js/lib/languages/go'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import php from 'highlight.js/lib/languages/php'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import yaml from 'highlight.js/lib/languages/yaml'
import { Marked } from 'marked'
import { markedHighlight } from 'marked-highlight'
import { parseFrontmatter } from '#/frontmatter'

export type PostSummary = {
  slug: string
  title: string
  description: string
  date: string
  image?: string
}

export type Post = PostSummary & { html: string }

const FILE_NAME = /([^/]+)\.md$/

const LANGUAGES = { bash, gherkin, go, javascript, json, php, sql, typescript, yaml }
for (const [name, language] of Object.entries(LANGUAGES)) hljs.registerLanguage(name, language)

const markdown = new Marked(
  markedHighlight({
    emptyLangClass: 'hljs',
    langPrefix: 'hljs language-',
    highlight: (code, lang) => (hljs.getLanguage(lang) ? hljs.highlight(code, { language: lang }).value : code),
  }),
)

const rawFiles = import.meta.glob<string>('../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const POSTS: Array<Post> = Object.entries(rawFiles)
  .filter(([, raw]) => raw !== '') // a scheduled post, left out until its date
  .map(([path, raw]) => postFromMarkdown(path, raw))
  .sort((left, right) => right.date.localeCompare(left.date))

export function listPosts(): Array<PostSummary> {
  return POSTS.map(({ html: _html, ...summary }) => summary)
}

export function findPost(slug: string): Post | null {
  return POSTS.find((post) => post.slug === slug) ?? null
}

function postFromMarkdown(path: string, raw: string): Post {
  const slug = FILE_NAME.exec(path)?.[1]
  const { meta, body } = parseFrontmatter(raw)
  const { title, description, date, image } = meta
  if (!slug || !title || !description || !date) {
    throw new Error(`${path}: frontmatter needs title, description and date`)
  }
  return {
    slug,
    title,
    description,
    date,
    image,
    html: markdown.parse(body, { async: false }),
  }
}

export const SITE_URL = 'https://alefcastelo.com'

const DEFAULT_OG_IMAGE = '/me.jpg'

type PageHeadMeta = { title: string } | { name: string; content: string } | { property: string; content: string }

type PageHeadLink = { rel: string; href: string }

export function canonicalUrl(path: string): string {
  return `${SITE_URL}${path.replace(/\/$/, '')}/`
}

export function pageHead(
  path: string,
  title: string,
  description: string,
  article?: { publishedTime: string },
  image: string = DEFAULT_OG_IMAGE,
): { meta: Array<PageHeadMeta>; links: Array<PageHeadLink> } {
  const url = canonicalUrl(path)
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: `${SITE_URL}${image}` },
      ...articleMeta(article),
      { name: 'twitter:card', content: image === DEFAULT_OG_IMAGE ? 'summary' : 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}

function articleMeta(article?: { publishedTime: string }): Array<PageHeadMeta> {
  if (article === undefined) return [{ property: 'og:type', content: 'website' }]
  return [
    { property: 'og:type', content: 'article' },
    { property: 'article:published_time', content: article.publishedTime },
  ]
}

export const SITE_URL = 'https://alefcastelo.com'

const OG_IMAGE_URL = `${SITE_URL}/me.jpg`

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
): { meta: Array<PageHeadMeta>; links: Array<PageHeadLink> } {
  const url = canonicalUrl(path)
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: OG_IMAGE_URL },
      ...articleMeta(article),
      { name: 'twitter:card', content: 'summary' },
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

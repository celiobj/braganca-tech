import { useEffect } from 'react'

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | BRAGANÇA TECH`

    const descriptionMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    descriptionMeta?.setAttribute('content', description)

    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
    ogTitle?.setAttribute('content', document.title)

    const ogDescription = document.querySelector<HTMLMetaElement>(
      'meta[property="og:description"]',
    )
    ogDescription?.setAttribute('content', description)
  }, [description, title])
}

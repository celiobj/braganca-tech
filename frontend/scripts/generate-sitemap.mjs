import { writeFile } from 'node:fs/promises'

const site = new URL(process.env.VITE_SITE_URL ?? 'http://localhost:8080')
if (site.protocol !== 'http:' && site.protocol !== 'https:') {
  throw new Error('VITE_SITE_URL must use HTTP or HTTPS')
}

const routes = ['/', '/sobre', '/servicos', '/tecnologias', '/projetos', '/contato']
const urls = routes
  .map((route) => `  <url><loc>${new URL(route, site.origin).href}</loc></url>`)
  .join('\n')

await writeFile(
  new URL('../dist/sitemap.xml', import.meta.url),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
)
await writeFile(
  new URL('../dist/robots.txt', import.meta.url),
  `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site.origin).href}\n`,
)

// Writes the finished page into dist/index.html, so visitors and search engines get real content before any script runs.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const page = resolve('dist/index.html')
const { render } = await import(pathToFileURL(resolve('.prerender/prerender.js')).href)
const html = await readFile(page, 'utf8')
const site = html.match(/rel="canonical" href="([^"]+)"/)[1]

await writeFile(page, html.replace('<!--app-->', () => render()))
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`)
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}</loc></url></urlset>\n`,
)
await rm('.prerender', { recursive: true })
console.log('Pre-rendered dist/index.html')

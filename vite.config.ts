import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import { content } from './src/content.ts'
import { renderBody, renderHead, renderNotFound } from './src/render.ts'

/**
 * GitHub Pages serves a user site (username.github.io) from "/" and a project
 * site from "/<repo>/". The deploy workflow passes the right one in BASE_PATH.
 */
function basePath(): string {
  const raw = process.env.BASE_PATH?.trim().replace(/^\/+|\/+$/g, '')
  return raw ? `/${raw}/` : '/'
}

/** The CV, the photo and every linked file that should be in the public folder but isn't. */
function missingFiles(publicDir: string): string[] {
  const links = [...content.contact.links, ...content.projects.flatMap((p) => p.links ?? [])].map((l) => l.url)
  return [content.cv, content.photo, ...links]
    .filter((path): path is string => !!path && !/^[a-z][a-z\d+.-]*:/i.test(path))
    .filter((path) => !existsSync(join(publicDir, path)))
}

/**
 * Fills index.html with the page generated from src/content.ts, and adds a
 * 404 page. The build stops if a file in content.ts is missing from the public folder.
 * When content.ts changes, the dev server restarts and the page reloads.
 */
function personalSite(): Plugin {
  let base = '/'
  let publicDir = 'public'
  return {
    name: 'personal-site',
    configResolved(config) {
      base = config.base
      publicDir = config.publicDir
    },
    transformIndexHtml(html) {
      return html.replace('<!--site:head-->', renderHead(content)).replace('<!--site:body-->', renderBody(content, base))
    },
    generateBundle() {
      const missing = missingFiles(publicDir)
      if (missing.length) this.error(`Not in the public folder: ${missing.join(', ')}`)
      this.emitFile({ type: 'asset', fileName: '404.html', source: renderNotFound(content, base) })
    },
  }
}

export default defineConfig({
  base: basePath(),
  // A single page, not an app: unknown addresses get the 404 page, not the home page.
  appType: 'mpa',
  plugins: [personalSite()],
})

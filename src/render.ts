/**
 * Turns content.ts into the page's HTML. This runs when the site is built
 * (see vite.config.ts), so visitors get plain HTML and CSS, no JavaScript.
 */
import type { Content, Project } from './types.ts'

/** Escapes text for HTML content and attribute values. */
export function esc(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const hasScheme = (url: string) => /^[a-z][a-z\d+.-]*:/i.test(url)
const isWeb = (url: string) => /^https?:\/\//i.test(url)

/** A file in the public folder ("cv.pdf") becomes a URL that works under any base path ("/repo/cv.pdf"). */
export function href(url: string, base: string): string {
  return hasScheme(url) || url.startsWith('#') ? url : base + url.replace(/^\/+/, '')
}

/** "https://www.example.com/me/" → "example.com/me" */
const shortUrl = (url: string) => url.replace(/^[a-z]+:(\/\/)?(www\.)?/i, '').replace(/\/+$/, '')

function link(url: string, text: string, base: string): string {
  const newTab = isWeb(url) ? ' target="_blank" rel="noopener"' : ''
  return `<a href="${esc(href(url, base))}"${newTab}>${text}</a>`
}

function icon(paths: string): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`
}

const icons = {
  download: icon('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>'),
  mail: icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  external: icon('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>'),
}

/** "Your Name" → "YN" */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words
  return picked.map((w) => [...(w ?? '')][0]?.toUpperCase() ?? '').join('')
}

/** The browser tab icon: your initials, generated so there is no image file to maintain. */
function favicon(name: string): string {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    '<rect width="64" height="64" rx="16" fill="#1c1917"/>' +
    '<text x="32" y="41.5" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" ' +
    `font-size="26" font-weight="600" fill="#fafaf9">${esc(initials(name))}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/** The name the CV gets when downloaded: "Your Name" → "Your-Name-CV.pdf". */
export function cvFileName(name: string, cvPath: string): string {
  const extension = /\.[a-z\d]+$/i.exec(cvPath.split(/[?#]/)[0] ?? '')?.[0] ?? '.pdf'
  const safeName = name.trim().replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '-')
  return safeName ? `${safeName}-CV${extension}` : `CV${extension}`
}

function description(c: Content): string {
  const who = [c.name, c.role].filter(Boolean).join(', ')
  return c.site.description ?? `${who}${c.location ? ` in ${c.location}` : ''}. Projects, CV and contact details.`
}

/** Tags for the <head>: title, search engines, link previews and the tab icon. */
export function renderHead(c: Content): string {
  const title = c.role ? `${c.name} · ${c.role}` : c.name
  const url = c.site.url.replace(/\/+$/, '') + '/'
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: c.name,
    ...(c.role ? { jobTitle: c.role } : {}),
    url,
    email: `mailto:${c.contact.email}`,
    sameAs: c.contact.links.map((l) => l.url).filter(isWeb),
  }
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description(c))}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<link rel="icon" href="${esc(favicon(c.name))}" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description(c))}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    // "<" is escaped so the JSON can never close the script tag early.
    `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

function renderProject(p: Project, base: string): string {
  const year = p.year ? `<span class="year">${esc(p.year)}</span>` : ''
  const links = p.links?.length
    ? `<p class="project-links">${p.links.map((l) => link(l.url, `${esc(l.label)}${icons.external}`, base)).join('')}</p>`
    : ''
  return `
          <li class="project">
            <div class="project-head"><h3>${esc(p.name)}</h3>${year}</div>
            <p>${esc(p.description)}</p>${links}
          </li>`
}

function renderContact(c: Content, base: string): string {
  const { email, phone, links } = c.contact
  const rows: [string, string][] = [['Email', link(`mailto:${email}`, esc(email), base)]]
  if (phone) rows.push(['Phone', link(`tel:${phone.replace(/[^\d+]/g, '')}`, esc(phone), base)])
  for (const l of links) rows.push([l.label, link(l.url, esc(l.handle ?? shortUrl(l.url)), base)])
  return rows.map(([label, value]) => `\n          <div><dt>${esc(label)}</dt><dd>${value}</dd></div>`).join('')
}

/** The visible page. */
export function renderBody(c: Content, base: string, year = new Date().getFullYear()): string {
  // A 4:5 portrait. width/height only reserve the space while it loads; the CSS sets the real size.
  const photo = c.photo ? `\n        <img class="photo" src="${esc(href(c.photo, base))}" alt="${esc(c.name)}" width="480" height="600" />` : ''
  const subtitle = [c.role, c.location].filter((part): part is string => !!part?.trim())
  const role = subtitle.length ? `\n          <p class="role">${subtitle.map(esc).join(' <span aria-hidden="true">·</span> ')}</p>` : ''
  const intro = c.intro ? `\n          <p class="intro">${esc(c.intro)}</p>` : ''
  const projects = c.projects.length
    ? `
      <section aria-labelledby="projects">
        <h2 id="projects">Projects</h2>
        <ul class="projects">${c.projects.map((p) => renderProject(p, base)).join('')}
        </ul>
      </section>`
    : ''

  return `<main>
      <header>
        <div class="header-text">
          <h1>${esc(c.name)}</h1>${role}${intro}
          <div class="actions">
            <a class="button button-primary" href="${esc(href(c.cv, base))}" download="${esc(cvFileName(c.name, c.cv))}">${icons.download}Download CV</a>
            <a class="button" href="mailto:${esc(c.contact.email)}">${icons.mail}Email me</a>
          </div>
        </div>${photo}
      </header>
${projects}
      <section aria-labelledby="contact">
        <h2 id="contact">Contact</h2>
        <dl class="contact">${renderContact(c, base)}
        </dl>
      </section>

      <footer>© ${year} ${esc(c.name)}</footer>
    </main>`
}

/** GitHub Pages shows 404.html for any address that doesn't exist. */
export function renderNotFound(c: Content, base: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<meta name="color-scheme" content="light dark" />
<title>Page not found · ${esc(c.name)}</title>
<link rel="icon" href="${esc(favicon(c.name))}" />
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-content: center; padding: 24px; text-align: center;
         font: 16px/1.6 ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; background: #fafaf9; color: #1c1917; }
  h1 { margin: 0; font-size: 28px; letter-spacing: -0.02em; }
  p { margin: 4px 0 24px; color: #78716c; }
  a { color: inherit; font-weight: 500; text-underline-offset: 4px; }
  @media (prefers-color-scheme: dark) { body { background: #121110; color: #f5f5f4; } p { color: #a8a29e; } }
</style>
</head>
<body>
  <main>
    <h1>Page not found</h1>
    <p>There is nothing at this address.</p>
    <a href="${esc(base)}">← Back to ${esc(c.name)}</a>
  </main>
</body>
</html>
`
}

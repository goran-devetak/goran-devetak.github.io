/**
 * The shape of the data in content.ts. You don't need to edit this file:
 * TypeScript checks content.ts against it, so your editor flags typos and
 * missing fields.
 */

export interface Link {
  /** Text shown on the link, e.g. "Source" or "Live demo". */
  label: string
  url: string
}

export interface ContactLink {
  /** Shown on the left, e.g. "GitHub" or "LinkedIn". */
  label: string
  url: string
  /** Shown as the link text, e.g. "@your-username". Defaults to the URL without "https://". */
  handle?: string
}

export interface Project {
  name: string
  /** One or two sentences: what it is, what you did, why it matters. */
  description: string
  /** e.g. "2026" or "2024–2025". */
  year?: string
  /** e.g. source code, a live demo or a paper. A file in the public folder works too, e.g. "papers/my-paper.pdf". */
  links?: Link[]
}

export interface Content {
  name: string
  /** Optional, shown under your name, e.g. "Software Engineer". */
  role?: string
  /** Optional, shown under your name, e.g. "Berlin, Germany". */
  location?: string
  /** Optional short intro under your name, one or two sentences. */
  intro?: string
  /** A photo in the public folder, e.g. "images/me.jpg". Leave it out for no photo. */
  photo?: string
  /** Your CV in the public folder, e.g. "cv.pdf". */
  cv: string

  contact: {
    email: string
    phone?: string
    /** GitHub, LinkedIn and any other profiles. */
    links: ContactLink[]
  }

  /** Shown in this order. */
  projects: Project[]

  site: {
    /** Public address of the site, e.g. "https://your-username.github.io". Used by search engines and link previews. */
    url: string
    /** Text shown by search engines and link previews. Defaults to your name and role. */
    description?: string
  }
}

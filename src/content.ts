/**
 * THIS IS THE ONLY FILE YOU NEED TO EDIT.
 *
 * The whole page is generated from it. Everything below is a placeholder:
 * replace it with your own details.
 *
 * Files such as your CV and photo go in the `public` folder and are written
 * here without "public/": the CV at public/cv.pdf is just 'cv.pdf'.
 */
import type { Content } from './types.ts'

export const content: Content = {
  name: 'Goran Devetak',
  photo: 'images/me.jpg',
  cv: 'cv.pdf',

  contact: {
    email: 'gorandevetak2004@gmail.com',
    // phone: '+00 000 000 000',
    links: [
      { label: 'GitHub', url: 'https://github.com/goran-devetak', handle: '@goran-devetak' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/goran-devetak-530060243', handle: 'in/goran-devetak-530060243' },
    ],
  },

  projects: [
    {
      name: 'TaskTrail',
      description: 'A Claude Code plugin where you write the code and Claude plans, hints, and reviews.',
      year: '2026',
      links: [
        { label: 'Source', url: 'https://github.com/goran-devetak/TaskTrail' },
      ],
    },
    {
      name: 'Aplenglow Validation Framework',
      description: "A framework written in Rust to emprically validate Alpenglow's 20+20 fault tolerance model",
      year: '2026',
      links: [{ label: 'Source', url: 'https://github.com/goran-devetak/alpenglow-validation-framework' },
              { label: 'Paper', url: 'Tesi.pdf'}
      ],
    },
  ],

  site: {
    url: 'https://goran-devetak.github.io',
    // description: 'Shown by search engines and link previews.',
  },
}

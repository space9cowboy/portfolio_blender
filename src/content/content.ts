import type { PortfolioContent } from './types'

/**
 * ✏️  CONTENU DU PORTFOLIO — le seul fichier à remplir.
 *
 * - Chaque texte traduit s'écrit { fr: '…', en: '…' } : TypeScript refuse de compiler
 *   s'il manque une langue.
 * - Toutes les valeurs marquées « TODO » sont des exemples à remplacer.
 *   Pour les retrouver : `grep -n TODO src/content/content.ts`
 * - Les images vont dans public/images/ et se référencent par /images/mon-image.webp.
 */
export const content: PortfolioContent = {
  meta: {
    siteTitle: {
      fr: 'TODO Prénom Nom — Portfolio',
      en: 'TODO First Last — Portfolio',
    },
    description: {
      fr: 'TODO Portfolio 3D interactif : projets, compétences et contact.',
      en: 'TODO Interactive 3D portfolio: projects, skills and contact.',
    },
  },

  ui: {
    back: { fr: 'Retour', en: 'Back' },
    close: { fr: 'Fermer', en: 'Close' },
    hint: {
      fr: 'Cliquez sur un objet pour explorer',
      en: 'Click an object to explore',
    },
    hintTouch: {
      fr: 'Touchez un objet pour explorer',
      en: 'Tap an object to explore',
    },
    loading: { fr: 'Chargement…', en: 'Loading…' },
    openSection: { fr: 'Ouvrir la section', en: 'Open section' },
    skipToContent: { fr: 'Accéder aux sections', en: 'Jump to sections' },
    theme: {
      toDay: { fr: 'Passer en mode jour', en: 'Switch to day mode' },
      toNight: { fr: 'Passer en mode nuit', en: 'Switch to night mode' },
    },
    language: { label: { fr: 'Langue', en: 'Language' } },
    projects: {
      stack: { fr: 'Stack', en: 'Stack' },
      links: { fr: 'Liens', en: 'Links' },
    },
    contact: {
      emailLabel: { fr: 'Écrivez-moi', en: 'Write to me' },
      socialsLabel: { fr: 'Ailleurs sur le web', en: 'Elsewhere online' },
    },
    webglError: {
      fr: 'Votre navigateur ne prend pas en charge WebGL : la scène 3D ne peut pas s’afficher.',
      en: 'Your browser does not support WebGL: the 3D scene cannot be displayed.',
    },
  },

  profile: {
    name: 'TODO Prénom Nom',
    title: {
      fr: 'TODO Développeur·se créatif·ve',
      en: 'TODO Creative developer',
    },
    bio: {
      fr: [
        'TODO Premier paragraphe de présentation : qui vous êtes, ce que vous faites.',
        'TODO Deuxième paragraphe : ce qui vous motive, ce que vous cherchez.',
      ],
      en: [
        'TODO First introduction paragraph: who you are, what you do.',
        'TODO Second paragraph: what drives you, what you are looking for.',
      ],
    },
    location: { fr: 'TODO Paris, France', en: 'TODO Paris, France' },
  },

  sections: {
    about: { title: { fr: 'À propos', en: 'About' } },
    skills: { title: { fr: 'Compétences', en: 'Skills' } },
    projects: { title: { fr: 'Projets', en: 'Projects' } },
    hobbies: { title: { fr: 'Passions', en: 'Hobbies' } },
    contact: { title: { fr: 'Contact', en: 'Contact' } },
  },

  objects: {
    room: { label: { fr: 'La pièce', en: 'The room' } },
    rug: { label: { fr: 'Tapis', en: 'Rug' } },
    desk: { label: { fr: 'Bureau — Projets', en: 'Desk — Projects' } },
    chair: { label: { fr: 'Chaise — À propos', en: 'Chair — About' } },
    shelf: { label: { fr: 'Bibliothèque — Compétences', en: 'Bookshelf — Skills' } },
    vinyl: { label: { fr: 'Vinyles — Musique', en: 'Records — Music' } },
    whiteboard: { label: { fr: 'Tableau blanc — Contact', en: 'Whiteboard — Contact' } },
    posters: { label: { fr: 'Affiches — À propos', en: 'Posters — About' } },
    guitar: { label: { fr: 'Guitare', en: 'Guitar' } },
    racket: { label: { fr: 'Raquette de tennis', en: 'Tennis racket' } },
    basketball: { label: { fr: 'Ballon de basket', en: 'Basketball' } },
  },

  skills: [
    {
      id: 'frontend',
      label: { fr: 'TODO Front-end', en: 'TODO Front-end' },
      items: ['TODO TypeScript', 'React', 'Three.js'],
    },
    {
      id: 'backend',
      label: { fr: 'TODO Back-end', en: 'TODO Back-end' },
      items: ['TODO Node.js', 'PostgreSQL'],
    },
    {
      id: '3d',
      label: { fr: 'TODO 3D & design', en: 'TODO 3D & design' },
      items: ['TODO Blender', 'Figma'],
    },
  ],

  projects: [
    {
      id: 'project-1',
      title: { fr: 'TODO Projet 1', en: 'TODO Project 1' },
      description: {
        fr: 'TODO Description courte du projet : problème, solution, votre rôle.',
        en: 'TODO Short project description: problem, solution, your role.',
      },
      stack: ['TODO React', 'Three.js'],
      year: 2026,
      links: [
        { label: { fr: 'Voir le site', en: 'Live site' }, url: 'https://example.com' },
        { label: { fr: 'Code source', en: 'Source code' }, url: 'https://github.com/TODO' },
      ],
      images: [],
    },
    {
      id: 'project-2',
      title: { fr: 'TODO Projet 2', en: 'TODO Project 2' },
      description: {
        fr: 'TODO Description courte du projet.',
        en: 'TODO Short project description.',
      },
      stack: ['TODO Node.js'],
      links: [],
      images: [],
    },
  ],

  hobbies: [
    {
      id: 'music',
      title: { fr: 'TODO Vinyles', en: 'TODO Records' },
      description: { fr: 'TODO Ce que vous écoutez.', en: 'TODO What you listen to.' },
    },
    {
      id: 'guitar',
      title: { fr: 'TODO Guitare', en: 'TODO Guitar' },
      description: { fr: 'TODO Depuis quand, quel style.', en: 'TODO Since when, which style.' },
    },
    {
      id: 'tennis',
      title: { fr: 'TODO Tennis', en: 'TODO Tennis' },
      description: { fr: 'TODO Votre pratique.', en: 'TODO How you play.' },
    },
    {
      id: 'basketball',
      title: { fr: 'TODO Basket', en: 'TODO Basketball' },
      description: { fr: 'TODO Votre pratique.', en: 'TODO How you play.' },
    },
  ],

  contact: {
    intro: {
      fr: 'TODO Une phrase d’invitation à vous contacter.',
      en: 'TODO A sentence inviting people to reach out.',
    },
    email: 'todo@example.com',
    socials: [
      { id: 'github', label: 'GitHub', url: 'https://github.com/TODO' },
      { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/TODO' },
    ],
  },
}

// Central site configuration: everything about the site's identity lives here.
export const site = {
  title: 'Privacy en cyberveiligheid',
  tagline: 'thuis, stap voor stap',
  description:
    'Praktische stappen om je privacy en cyberveiligheid thuis te verbeteren: van je telefoon en browser tot je wachtwoorden, backups en besturingssysteem.',
  footer: {
    text: `Copyright ${new Date().getFullYear()} Maarten-Jan van Gool. Alle rechten voorbehouden.`,
  },
  social: [
    { name: 'GitHub', url: 'https://github.com/maartenjanvangool' },
    { name: 'GitLab', url: 'https://gitlab.com/maartenjanvangool' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/maarten-jan-van-gool/' },
    { name: 'Devblog', url: 'https://maartenjan.dev' },
    { name: 'Broncode', url: 'https://github.com/maartenjanvangool/privacy-site' },
  ],
  // Header navigation; the topic menu itself lives in src/lib/menu.ts.
  nav: [{ name: 'Start', url: '/' }],
} as const;

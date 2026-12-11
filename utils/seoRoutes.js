const baseUrl = 'https://www.aivalanche.de'

export const seoRoutes = [
  {
    path: '/',
    title: 'Home',
    description: 'AI for electronic test and measurement.',
    changeFrequency: 'weekly',
    priority: 1.0,
  },
  {
    path: '/openclaw',
    title: 'OpenClaw',
    description: 'Connect lab workflows to team tools.',
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  {
    path: '/product',
    title: 'Product overview',
    description: 'How the Labflow desktop app works.',
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  {
    path: '/instruments',
    title: 'Instruments',
    description: 'Search the instrument catalog by model, brand or type.',
    changeFrequency: 'weekly',
    priority: 0.85,
  },
  {
    path: '/agents',
    title: 'AI agent',
    description: 'Examples of what to ask Labflow about your bench.',
    changeFrequency: 'weekly',
    priority: 0.85,
  },
  {
    path: '/protocols',
    title: 'Test protocols',
    description: 'Explore tests you can save and run again.',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/docs',
    title: 'Getting started',
    description: 'Plan your first measurement and set up your team.',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/pricing',
    title: 'Pricing',
    description: 'Compare the free one-week Trial and custom Enterprise plan.',
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: '/changelog',
    title: 'Changelog',
    description: 'Labflow release notes — drivers, agent upgrades, console refinements.',
    changeFrequency: 'weekly',
    priority: 0.6,
  },
  {
    path: '/request-demo',
    title: 'Book a demo',
    description: 'Arrange a walkthrough with a Labflow engineer.',
    changeFrequency: 'weekly',
    priority: 0.85,
  },
  {
    path: '/contact',
    title: 'Contact',
    description: 'Get in touch with the Labflow team.',
    changeFrequency: 'monthly',
    priority: 0.7,
  },
  {
    path: '/reddit-monitor',
    title: 'Reddit Monitor',
    description: 'Monitor Reddit, Hacker News and Lobsters.',
    changeFrequency: 'weekly',
    priority: 0.75,
  },
  {
    path: '/privacy',
    title: 'Privacy policy',
    description: 'How Labflow handles data.',
    changeFrequency: 'yearly',
    priority: 0.3,
  },
  {
    path: '/terms',
    title: 'Terms of service',
    description: 'Terms for using Labflow.',
    changeFrequency: 'yearly',
    priority: 0.3,
  },
  {
    path: '/impressum',
    title: 'Impressum',
    description: 'Legal information about the company.',
    changeFrequency: 'yearly',
    priority: 0.3,
  },
  {
    path: '/sitemap',
    title: 'Sitemap',
    description: 'Directory of public pages.',
    changeFrequency: 'monthly',
    priority: 0.4,
  },
]

export function getSitemapEntries(now = new Date()) {
  return seoRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))
}

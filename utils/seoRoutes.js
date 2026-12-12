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
    path: '/request-demo',
    title: 'Book a demo',
    description: 'Arrange a walkthrough with a Labflow engineer.',
    changeFrequency: 'weekly',
    priority: 0.85,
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
]

export function getSitemapEntries(now = new Date()) {
  return seoRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))
}

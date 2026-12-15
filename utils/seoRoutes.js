const baseUrl = 'https://www.tree-eqs.com'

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
    description: 'Arrange a walkthrough with a Tree-Eqs engineer.',
    changeFrequency: 'weekly',
    priority: 0.85,
  },
  {
    path: '/request-evaluation',
    title: 'Request an evaluation',
    description: 'Request a free two-week Tree-Eqs evaluation for your company.',
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: '/privacy',
    title: 'Privacy policy',
    description: 'How Tree-Eqs handles data.',
    changeFrequency: 'yearly',
    priority: 0.3,
  },
  {
    path: '/terms',
    title: 'Terms of service',
    description: 'Terms for using Tree-Eqs.',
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

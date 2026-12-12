import { pageMetadata } from '../seo'

export const metadata = pageMetadata({
  title: 'Book a demo',
  description: 'Book a 20-minute Labflow demo tailored to your lab and ask about a free 14-day trial.',
  path: '/request-demo',
})

export default function RequestDemoLayout({ children }) {
  return children
}

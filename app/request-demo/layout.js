import { pageMetadata } from '../seo'

export const metadata = pageMetadata({
  title: 'Book a demo',
  description:
    'Request a 20-minute Labflow demo for your electronics lab. Tell us what equipment you use and what you want to test.',
  path: '/request-demo',
})

export default function RequestDemoLayout({ children }) {
  return children
}

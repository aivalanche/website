import Link from 'next/link'
import { pageMetadata } from '../seo'
import FeaturePage from '@/components/labflow/FeaturePage'

export const metadata = pageMetadata({
  title: 'Product overview',
  description:
    'Connect electronic test equipment, build a test in plain English and inspect measurements with the Labflow desktop app.',
  path: '/product',
})

const features = [
  [
    'Instruments',
    'Find connected devices and keep their settings and commands together. For new equipment, import a programming guide in Datasheet Studio.',
    '/instruments',
    'Find your model',
  ],
  [
    'AI agent',
    'Ask which instruments to use, compare different setups or have Labflow write the test code for you.',
    '/agents',
    'See what to ask',
  ],
  [
    'Test Bench',
    'Open a saved test, change its settings and run it again. Keep the controls, live plots and results together in one window.',
    '/protocols',
    'Explore test examples',
  ],
]

export default function ProductPage() {
  return (
    <FeaturePage
      label="Product overview"
      path="/product"
      title="One app for your test bench."
      description="Labflow is a desktop app for electronics testing. Connect your equipment, describe a measurement and get a control panel you can use again on the next board."
      image="bench-69"
      alt="Labflow showing a converter test with controls, plots and pass or fail results">
      <section className="lf-page">
        <div className="container">
          <h2 className="lf-h2">Inside Labflow</h2>
          <div className="lf-row-list">
            {features.map(([heading, body, href, action]) => (
              <div key={heading}>
                <div>
                  <h3>{heading}</h3>
                  <p>{body}</p>
                </div>
                <Link href={href}>{action} →</Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </FeaturePage>
  )
}

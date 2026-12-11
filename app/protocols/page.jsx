import FeaturePage from '@/components/labflow/FeaturePage'
import { pageMetadata } from '../seo'

export const metadata = pageMetadata({
  title: 'Test protocols',
  description:
    'Explore examples of repeatable electronics tests you can describe in plain English and save in Labflow.',
  path: '/protocols',
})

const examples = [
  [
    'Transfer curve',
    'Plot drain current against gate voltage and flag points that exceed my limit.',
    'Source-measure unit',
  ],
  ['Output characteristics', 'Compare the output curves at each gate voltage on one chart.', 'Source-measure unit'],
  [
    'Power supply rejection',
    'Plot how much input ripple reaches the output across the frequency range.',
    'Signal generator and oscilloscope',
  ],
  ['Step response', 'Measure overshoot and settling time after each rising edge.', 'Signal generator and oscilloscope'],
  ['Long-term stability', 'Log the output voltage for a day and flag any drift.', 'Power supply and multimeter'],
  ['Timing jitter', 'Show how the period varies from cycle to cycle in a histogram.', 'Oscilloscope'],
  ['Four-wire resistance', 'Compare the contact resistance across these pads.', 'Digital multimeter'],
  [
    'Environmental testing',
    'Plot temperature and humidity over time and mark each chamber event.',
    'Data acquisition system',
  ],
]

export default function ProtocolsPage() {
  return (
    <FeaturePage
      label="Test protocols"
      path="/protocols"
      title="Save a test and run it again."
      description="A protocol describes what to measure, which instruments to use and when to stop. Give Labflow those details in chat, review the settings and save the test to your Test Bench."
      image="bench-54"
      alt="Labflow creating Python code for a test from a chat request">
      <section className="lf-page">
        <div className="container">
          <h2 className="lf-h2">Example tests</h2>
          <div className="lf-grid-2">
            {examples.map(([label, prompt, equipment]) => (
              <div className="lf-card" key={label}>
                <div className="lf-eyebrow">{equipment}</div>
                <h3>{label}</h3>
                <p>“{prompt}”</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </FeaturePage>
  )
}

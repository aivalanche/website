import FeaturePage from '@/components/labflow/FeaturePage'
import { pageMetadata } from '../seo'

export const metadata = pageMetadata({
  title: 'Labflow AI agent',
  description:
    'Ask Labflow to compare instruments, write test code, build a control panel and help interpret measurements.',
  path: '/agents',
})

const examples = [
  [
    'Choose equipment',
    'Which instruments on my bench can measure the ripple on this board?',
    'Labflow compares the available instruments and explains how each setup affects cost, accuracy and test time.',
  ],
  [
    'Build a test',
    'Plot converter efficiency against load and show me the output ripple.',
    'Labflow writes the Python code and builds controls and plots for the selected instruments. You can review the code and settings before starting.',
  ],
  [
    'Check the results',
    'Which readings fell outside the limits in the datasheet?',
    'Labflow can compare the measurements with the limits you provide and point out which results need a closer look.',
  ],
]

export default function AgentsPage() {
  return (
    <FeaturePage
      label="AI agent"
      path="/agents"
      title="Ask Labflow about your bench."
      description="Tag an instrument in chat to give Labflow its commands and specifications. You can also ask it to compare everything available in your lab."
      image="bench-87"
      alt="Labflow comparing three test setups by accuracy, cost and speed">
      <section className="lf-page">
        <div className="container">
          <h2 className="lf-h2">What can I ask?</h2>
          <div className="lf-grid-3">
            {examples.map(([label, prompt, answer]) => (
              <div className="lf-card" key={label}>
                <div className="lf-eyebrow">{label}</div>
                <h3>“{prompt}”</h3>
                <p>{answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </FeaturePage>
  )
}

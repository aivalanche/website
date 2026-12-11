'use client'

import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import BenchPreview from './BenchPreview'

const steps = [
  {
    title: 'Connect your instruments',
    body: 'Select the power supply, electronic load and oscilloscope on your bench. For a new instrument, upload its programming manual so Labflow can build a driver.',
    image: 'bench-22',
    alt: 'Datasheet Studio reading a Keysight power supply manual and extracting commands',
  },
  {
    title: 'Describe the test',
    body: 'Ask Labflow to “Plot efficiency as the load increases and measure output ripple.” It writes the test in Python and builds a control panel for all three instruments.',
    image: 'bench-54',
    alt: 'Labflow turning a chat request into Python for a converter test',
  },
  {
    title: 'Run it and review the results',
    body: 'Start the test and watch the plots update. Check the readings against your limits, export the results and save the test to run again from the Test Bench.',
    image: 'bench-69',
    alt: 'Converter test results with efficiency curves, ripple measurements and six passing checks',
  },
]

export default function Walkthrough() {
  const [index, setIndex] = useState(0)
  const [expanded, setExpanded] = useState(true)
  const selected = expanded ? index : null
  const preview = steps[index]

  function toggleStep(i) {
    setExpanded(i !== selected)
    setIndex(i)
  }

  return (
    <section className="lf-walkthrough" id="how-it-works">
      <div className="container">
        <div className="lf-eyebrow">How it works</div>
        <h2 className="lf-section-title">One test, three instruments.</h2>
        <p className="lf-lede">Here’s how you’d test the efficiency of a power converter with Labflow.</p>
        <div className="lf-tour">
          <div className="lf-steps">
            {steps.map(({ title, body }, i) => (
              <div key={title}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={selected === i}
                    aria-controls={`step-${i}`}
                    onClick={() => toggleStep(i)}>
                    <span>0{i + 1}</span> {title}
                    {selected === i ? <Minus size={20} aria-hidden /> : <Plus size={20} aria-hidden />}
                  </button>
                </h3>
                <p id={`step-${i}`} hidden={selected !== i}>
                  {body}
                </p>
              </div>
            ))}
          </div>
          <BenchPreview loading="lazy" image={preview.image} alt={preview.alt} />
        </div>
      </div>
    </section>
  )
}

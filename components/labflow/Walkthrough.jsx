'use client'

import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import BenchPreview from './BenchPreview'

const steps = [
  {
    title: 'Connect your instruments',
    body: 'Choose the power supply, electronic load and oscilloscope you want to use.',
    image: 'bench-22',
    alt: 'Tree-Eqs displaying the manual for a Keysight power supply',
  },
  {
    title: 'Describe the test',
    body: 'Ask Tree-Eqs to “Plot efficiency as the load increases and measure output ripple.”',
    image: 'bench-54',
    alt: 'Tree-Eqs preparing a converter test from a chat request',
  },
  {
    title: 'Run it and review the results',
    body: 'Watch the plots update as the test runs. Export the results and save the test for the next board.',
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
        <p className="lf-lede">Here’s how you’d test the efficiency of a power converter with Tree-Eqs.</p>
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

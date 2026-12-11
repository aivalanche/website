'use client'

import { useState } from 'react'
import { RefreshCw, Terminal } from 'lucide-react'

const examples = [
  { shape: 'sine', prompt: 'Show me a 1 kHz sine wave.' },
  { shape: 'square', prompt: 'Switch to a square wave.', trace: 'M0 50V22H20V78H40V22H60V78H80V22H100' },
  { shape: 'triangle', prompt: 'Capture a triangle wave.', trace: 'M0 50L10 22 30 78 50 22 70 78 90 22 100 50' },
]

export default function ScopeExample() {
  const [index, setIndex] = useState(0)
  const { shape, prompt, trace } = examples[index]

  return (
    <figure className="lf-example" aria-label="Example oscilloscope commands">
      <div className="lf-scope-art">
        <img
          src="/images/oscilloscope.webp"
          alt={`Oscilloscope displaying a ${shape} wave`}
          width="1536"
          height="1024"
          fetchPriority="high"
        />
        {trace && (
          <svg className="lf-trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <defs>
              <pattern id="grid" width="10" height="12.5" patternUnits="userSpaceOnUse">
                <path d="M10 0H0V12.5" stroke="#969696" strokeWidth=".45" fill="none" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />
            <path d="M0 50H100M50 0V100" stroke="#aaa" strokeWidth=".28" />
            <path
              key={shape}
              className="lf-signal"
              d={trace}
              stroke="var(--orange)"
              strokeWidth="1.6"
              fill="none"
              pathLength="1"
            />
          </svg>
        )}
      </div>
      <figcaption>
        <button
          type="button"
          className="lf-command"
          onClick={() => setIndex((index + 1) % examples.length)}
          aria-label="Show next example command"
          title="Next example">
          <Terminal size={20} strokeWidth={2.5} aria-hidden />
          <span aria-live="polite">{prompt}</span>
          <RefreshCw size={16} aria-hidden />
        </button>
      </figcaption>
    </figure>
  )
}

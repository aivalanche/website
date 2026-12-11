'use client'

import Link from 'next/link'
import { Search, X } from 'lucide-react'
import { useState } from 'react'

const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '')

export default function InstrumentFinder({ categories }) {
  const [query, setQuery] = useState('')
  const words = query.split(/\s+/).map(normalize).filter(Boolean)
  const results = categories
    .map(({ h, drivers }) => ({
      title: h,
      models: drivers.filter((model) => {
        const aliases = model.startsWith('NI ')
          ? 'National Instruments'
          : model.startsWith('R&S ')
            ? 'Rohde and Schwarz'
            : ''
        const searchText = normalize([h, model, aliases].join(' '))
        return words.every((word) => searchText.includes(word))
      }),
    }))
    .filter(({ models }) => models.length)
  const count = results.reduce((sum, group) => sum + group.models.length, 0)
  return (
    <div className="lf-finder">
      <div className="lf-search">
        <Search aria-hidden size={21} />
        <input
          aria-label="Search instruments"
          type="text"
          placeholder="Search by model, brand or type"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button aria-label="Clear search" onClick={() => setQuery('')}>
            <X size={20} />
          </button>
        )}
      </div>
      <p className="lf-result-count" role="status">
        {count} {count === 1 ? 'model' : 'models'} {query ? 'found' : 'listed'}
      </p>
      {count ? (
        results.map(({ title, models }) => (
          <div className="lf-instrument-group" key={title}>
            <h2>{title}</h2>
            <ul>
              {models.map((model) => (
                <li key={model}>{model}</li>
              ))}
            </ul>
          </div>
        ))
      ) : (
        <div className="lf-missing">
          <h2>We couldn’t find a match.</h2>
          <p>Try a shorter model name or ask us to check your equipment.</p>
          <Link className="btn solid" href="/contact">
            Check compatibility →
          </Link>
        </div>
      )}
    </div>
  )
}

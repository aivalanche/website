import { ZoomIn } from 'lucide-react'

export default function BenchPreview({ image, alt, loading = 'eager' }) {
  const src = `/images/${image}.webp`
  return (
    <a className="lf-preview" href={src} target="_blank" rel="noopener" title="Open full-size preview in a new tab">
      <img width="1536" height="864" loading={loading} src={src} alt={alt} />
      <span className="sr-only">Open full-size preview in a new tab</span>
      <ZoomIn size={36} aria-hidden />
    </a>
  )
}

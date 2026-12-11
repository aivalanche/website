import Link from 'next/link'

export default function Brand({ onClick }) {
  return (
    <Link href="/" onClick={onClick} className="lf-brand" aria-label="Labflow home">
      <img src="/images/labflow-mark.svg" width="36" height="36" alt="" />
      Labflow
    </Link>
  )
}

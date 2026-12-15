import Link from 'next/link'

export default function Brand() {
  return (
    <Link href="/" className="lf-brand" aria-label="Tree-Eqs home">
      <img src="/images/tree-eqs-logo.svg" width="165" height="43" alt="" />
    </Link>
  )
}

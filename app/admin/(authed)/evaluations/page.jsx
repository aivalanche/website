import { requireAdmin } from '@/lib/admin/auth'
import { convex, serverSecret } from '@/lib/convex'
import { api } from '@/convex/_generated/api'
import EvaluationList from './EvaluationList'

export const dynamic = 'force-dynamic'

export default async function EvaluationsPage() {
  await requireAdmin()
  let registrations = []
  let error = null
  try {
    registrations = await convex().query(api.evaluations.list, { secret: serverSecret() })
  } catch (e) {
    console.error('[evaluation] list failed:', e?.message)
    error = 'Check that EVALUATION_SECRET is set to the same value on this server and in Convex.'
  }

  return (
    <section className="lf-page">
      <div className="container">
        <h1 className="lf-h1 medium">{error ? 'Evaluations could not be loaded' : 'Evaluation requests'}</h1>
        {error ? <p className="lf-lede">{error}</p> : <EvaluationList registrations={registrations} />}
      </div>
    </section>
  )
}

import Footer from '@/components/footer/Footer'
import EvaluationForm from '@/components/labflow/EvaluationForm'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'
import { pageMetadata } from '../seo'

export const metadata = pageMetadata({
  title: 'Request an evaluation',
  description: 'Request a free two-week Tree-Eqs evaluation for your company, including a one-hour live demo.',
  path: '/request-evaluation',
})

export default function RequestEvaluationPage() {
  return (
    <div className="lf-root">
      <SecondaryNavbar />
      <section className="lf-page-hero">
        <div className="lf-feature lf-booking container">
          <div>
            <h1 className="lf-h1">
              Request a <span className="whitespace-nowrap">Tree-Eqs</span> Evaluation
            </h1>
            <p className="lf-lede">
              Request access to a two-week Tree-Eqs evaluation. Approved users receive a one-hour live demo session with
              the Tree-Eqs team to help get started.
            </p>
            <img src="/images/oscilloscope.webp" width="370" height="247" alt="" />
          </div>
          <EvaluationForm />
        </div>
      </section>
      <Footer />
    </div>
  )
}

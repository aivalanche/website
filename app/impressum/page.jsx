import Footer from '@/components/footer/Footer'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'

export const metadata = {
  title: 'Impressum',
  description: 'Legal notice and contact details for Tree-Eqs.',
  alternates: { canonical: '/impressum' },
}

export default function ImpressumPage() {
  return (
    <div className="lf-root">
      <SecondaryNavbar />

      <section className="lf-page-hero">
        <div className="container">
          <div className="lf-eyebrow">LEGAL / IMPRESSUM</div>
          <h1 className="lf-h1 medium">Impressum.</h1>
          <p className="lf-lede">Legal information and contact details for Tree-Eqs.</p>
        </div>
      </section>

      <section className="lf-page">
        <div className="container">
          <div className="lf-prose" lang="de">
            <h2>Angaben gemäß § 5 DDG</h2>
            <p>
              <strong>Tree-Eqs</strong>
              <br />
              Mitterhoferstr. 1
              <br />
              80687 München
              <br />
              Deutschland
            </p>
            <h2>Vertreten durch</h2>
            <p>Andon Bano</p>
            <h2>Kontakt</h2>
            <p>
              E-Mail: <a href="mailto:support@tree-eqs.com">support@tree-eqs.com</a>
            </p>
            <h2>Verantwortlich für den Inhalt</h2>
            <p>Andon Bano, Anschrift wie oben</p>
            <h2>Haftungsausschluss</h2>
            <p>
              Die Inhalte dieser Website werden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und
              Aktualität der Inhalte können wir jedoch keine Gewähr übernehmen.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

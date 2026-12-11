import InstrumentFinder from './InstrumentFinder'
import Link from 'next/link'
import Footer from '@/components/footer/Footer'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'
import { pageMetadata, breadcrumbSchema, SITE_URL } from '../seo'

export const metadata = pageMetadata({
  title: 'Instrument catalog',
  description:
    'Look up electronic test equipment in the Labflow catalog by manufacturer, model number or instrument type.',
  path: '/instruments',
  keywords: [
    'Keithley 2400 automation',
    'Keithley 2450 automation',
    'Tektronix MSO64 automation',
    'Keysight DSOX1204G automation',
    'Rigol DG1022Z automation',
    'Siglent SDG2042X automation',
    'R&S NGE103B automation',
    'Fluke 8846A automation',
    'NI USB-6363 streaming',
    'HP 34401A SCPI',
    'oscilloscope automation',
    'source-measure unit automation',
    'function generator automation',
    'power supply automation',
    'DAQ automation',
    'electronic load automation',
  ],
})

const breadcrumb = breadcrumbSchema([
  { name: 'Home', path: '/' },
  { name: 'Instruments', path: '/instruments' },
])

const categories = [
  {
    h: 'Source-measure units (SMU)',
    sub: '4-quadrant, sweep, source-V/measure-I',
    drivers: ['Keithley 2400', 'Keithley 2450', 'Keithley 2461', 'Keysight B2901A', 'Keysight B2912A'],
  },
  {
    h: 'Oscilloscopes',
    sub: 'Up to 8 GHz, 25 GS/s, 4-channel',
    drivers: ['Tektronix MSO64', 'Tektronix MDO34', 'Keysight DSOX1204G', 'Rigol DS1054Z', 'Siglent SDS1104X'],
  },
  {
    h: 'Function and signal generators',
    sub: 'DC to 80 MHz, true-arb, dual-channel',
    drivers: ['Rigol DG1022Z', 'Rigol DG4202', 'Siglent SDG2042X', 'Keysight 33500B', 'Tektronix AFG31000'],
  },
  {
    h: 'Programmable power supplies',
    sub: 'Single & multi-rail, LXI / SCPI',
    drivers: ['R&S NGE103B', 'R&S NGE100', 'Keysight E36312A', 'Rigol DP832', 'Tektronix PWS4000'],
  },
  {
    h: 'Digital multimeters (DMM)',
    sub: '6½-digit, TRMS, datalog',
    drivers: ['HP/Agilent 34401A', 'Keysight 34465A', 'Fluke 8846A', 'Keithley DMM6500', 'Rigol DM3068'],
  },
  {
    h: 'Data acquisition (DAQ) and loggers',
    sub: '32 AI, 2 MS/s, isolated',
    drivers: ['NI USB-6363', 'NI USB-6212', 'Keysight DAQ970A', 'Tektronix Keithley 2701', 'Pico DrDAQ'],
  },
  {
    h: 'Electronic loads',
    sub: 'CV/CC/CR/CP, dynamic, parallel',
    drivers: ['Rigol DL3021', 'B&K Precision 8500', 'Chroma 63600', 'Keysight EL30000', 'Itech IT8500'],
  },
  {
    h: 'Network and spectrum analyzers',
    sub: 'Up to 8.5 GHz, log-mag / Smith',
    drivers: ['Rigol RSA5000', 'Keysight N9320B', 'Siglent SSA3032X', 'Tektronix RSA306B', 'Anritsu MS2090A'],
  },
]

const instrumentItemList = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Lab instruments supported by Labflow',
  description:
    'Source-measure units, oscilloscopes, function generators, power supplies, digital multimeters, DAQs, electronic loads and network/spectrum analyzers — driven from a single AI agent.',
  numberOfItems: categories.reduce((sum, c) => sum + c.drivers.length, 0),
  itemListElement: categories
    .flatMap((c) =>
      c.drivers.map((d) => ({
        '@type': 'ListItem',
        item: {
          '@type': 'Product',
          name: d,
          category: c.h,
          description: `${c.h} — ${c.sub}. Driven natively by Labflow over SCPI / VISA.`,
          brand: { '@type': 'Brand', name: d.split(' ')[0] },
          url: `${SITE_URL}/instruments`,
        },
      })),
    )
    .map((item, index) => ({ ...item, position: index + 1 })),
}

export default function InstrumentsPage() {
  return (
    <div className="lf-root">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(instrumentItemList) }} />
      <SecondaryNavbar />

      <section className="lf-page-hero">
        <div className="container">
          <div className="lf-eyebrow">INSTRUMENTS</div>
          <h1 className="lf-h1">Find your instrument.</h1>
          <p className="lf-lede">
            Search the catalog for your equipment. You can also add a model in Labflow by importing its programming
            manual.
          </p>
          <InstrumentFinder categories={categories} />
        </div>
      </section>
      <section className="lf-page">
        <div className="container">
          <h2 className="lf-h2">Connecting your equipment</h2>
          <p className="lf-lede">
            You can connect devices over USB, Ethernet, GPIB or serial. Labflow can scan for connected instruments or
            use a device address you enter.
          </p>
          <Link className="btn solid" href="/contact">
            Ask about your setup →
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  )
}

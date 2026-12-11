export const productSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Labflow',
  applicationCategory: 'EngineeringApplication',
  applicationSubCategory: 'Laboratory instrument automation',
  operatingSystem: 'Linux, macOS, Windows',
  description: 'Control electronic test instruments, run measurements and review the results in one desktop app.',
  url: 'https://www.aivalanche.de',
  brand: { '@type': 'Brand', name: 'Labflow' },
  offers: [
    {
      '@type': 'Offer',
      name: 'Trial',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: 'https://www.aivalanche.de/contact',
      description:
        'One-week free guided trial. Single bench, up to 6 instruments, all drivers, engineer-led onboarding. No card required.',
      eligibleDuration: {
        '@type': 'QuantitativeValue',
        value: 7,
        unitCode: 'DAY',
      },
    },
    {
      '@type': 'Offer',
      name: 'Enterprise',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: 'https://www.aivalanche.de/contact',
      description: 'Custom — self-hosted or air-gapped, on-device agent, custom driver SLA, 24×7 support.',
    },
  ],
  featureList: [
    'Instrument discovery and manual import in Datasheet Studio',
    'Setup recommendations based on the equipment in your lab',
    'Python test generation from plain English',
    'Multi-instrument controls and live plots',
    'Reusable tests and result exports',
  ],
  keywords:
    'AI agent for lab instruments, AI for oscilloscope, AI for Keithley SMU, AI for function generator, natural language SCPI, LLM lab automation, agentic lab automation, electronics lab automation, PyVISA AI agent, SCPI automation, test and measurement automation, Labflow',
}

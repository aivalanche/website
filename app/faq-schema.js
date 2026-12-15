const questions = [
  [
    'Do I need to write code?',
    'No. Describe what you want to measure in plain English. You can review the test before you run it.',
  ],
  [
    'Can I use my existing instruments?',
    'Tree-Eqs works with oscilloscopes, power supplies, electronic loads, multimeters and more. Tell us which instruments you use when you book a demo and we’ll check compatibility.',
  ],
  [
    'Can I repeat a test?',
    'Yes. Save a test, run it again on another board and export the results to compare measurements.',
  ],
]

export const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: questions.map(([name, text]) => ({
    '@type': 'Question',
    name,
    acceptedAnswer: { '@type': 'Answer', text },
  })),
}

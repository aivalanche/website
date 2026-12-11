const questions = [
  [
    'Do I need to write code?',
    'You can describe the test in plain English. Labflow writes the Python code and builds a panel with controls and plots. You can inspect the code before running it.',
  ],
  [
    'Which instruments can I use?',
    'Labflow works with oscilloscopes, power supplies, electronic loads, multimeters, signal generators and more. If your model is missing from the catalog, you can import its programming manual in Datasheet Studio.',
  ],
  [
    'How do I connect my equipment?',
    'Connect your instruments to your computer or network. Open Instruments in Labflow to scan for devices or add one by its address. Connection options include USB, Ethernet, GPIB and serial, depending on the model.',
  ],
  [
    'Can I run the same test again?',
    'Yes. Save the test to your Test Bench, then open it again to repeat the measurement or change the settings. You can also export the data to compare runs.',
  ],
  [
    'How do I try Labflow?',
    'Join the early access list or book a demo. Tell us which instruments you have and what you want to measure so we can walk through a test that fits your bench.',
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

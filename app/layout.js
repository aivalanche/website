import { cn } from '@/utils/cn'
import Providers from '@/utils/providers'
import { Archivo, JetBrains_Mono } from 'next/font/google'
import Tracker from '@/components/labflow/Tracker'
import './globals.css'
import '@/scss/theme.scss'
import './labflow.css'
import './home.css'

const siteUrl = 'https://www.aivalanche.de'
const siteName = 'Labflow'
const defaultTitle = 'Labflow — AI for electronic test and measurement'
const defaultDescription =
  'Describe a test in plain English. Labflow controls your lab instruments, runs measurements, plots results and writes a report.'
const defaultOgImage = '/images/labflow-control-diagram-generated.webp'
const googleSiteVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION

const archivo = Archivo({
  weight: ['400', '500', '600', '700', '800', '900'],
  style: ['normal'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-archivo',
})
const jetbrainsMono = JetBrains_Mono({
  weight: ['400', '500', '600', '700'],
  style: ['normal'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
})

export const metadata = {
  title: {
    default: defaultTitle,
    template: '%s · Labflow',
  },
  description: defaultDescription,
  keywords: ['Labflow', 'electronic test and measurement', 'lab automation', 'instrument control software'],
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: '/',
    languages: {
      'en-US': '/',
      'x-default': '/',
    },
  },
  applicationName: siteName,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  category: 'Engineering software',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName,
    title: defaultTitle,
    description: defaultDescription,
    images: [
      {
        url: defaultOgImage,
        width: 1200,
        height: 630,
        alt: 'Labflow connects to multiple electronic test instruments',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
    images: [defaultOgImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/labflow-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icons/labflow-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/labflow-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/labflow-512.png', sizes: '512x512', type: 'image/png' },
      { url: '/images/labflow-icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
  verification: googleSiteVerification ? { google: googleSiteVerification } : undefined,
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light',
  themeColor: '#f9f9f6',
}

export default function RootLayout({ children }) {
  const organizationId = `${siteUrl}/#organization`
  const websiteId = `${siteUrl}/#website`
  const softwareId = `${siteUrl}/#software`

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: siteName,
        url: siteUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/icons/labflow-512.png`,
          width: 512,
          height: 512,
          caption: 'Labflow logo',
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'sales',
            email: 'support@aivalanche.de',
            availableLanguage: ['en-US'],
          },
        ],
        knowsAbout: ['Electronic test and measurement', 'Laboratory automation'],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: siteUrl,
        name: siteName,
        description: defaultDescription,
        publisher: {
          '@id': organizationId,
        },
        inLanguage: 'en-US',
      },
      {
        '@type': 'SoftwareApplication',
        '@id': softwareId,
        name: siteName,
        applicationCategory: 'EngineeringApplication',
        applicationSubCategory: 'Laboratory automation',
        operatingSystem: 'Linux, macOS, Windows',
        url: siteUrl,
        description: defaultDescription,
        provider: { '@id': organizationId },
        publisher: { '@id': organizationId },
        inLanguage: 'en-US',
        featureList: ['Describe tests in plain English', 'Run measurements', 'Plot results', 'Generate reports'],
      },
    ],
  }

  return (
    <html lang="en" className="light" style={{ colorScheme: 'light' }} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        {/* Clear leftover next-themes dark class from localStorage */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{localStorage.removeItem('theme');document.documentElement.classList.remove('dark');document.documentElement.classList.add('light')}catch(e){}`,
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <meta name="format-detection" content="telephone=no" />
        <meta property="og:site_name" content={siteName} />
        <meta name="application-name" content={siteName} />
        <meta name="apple-mobile-web-app-title" content={siteName} />
      </head>
      <body
        className={cn('relative overflow-x-hidden text-base antialiased', archivo.variable, jetbrainsMono.variable)}
        style={{
          backgroundColor: '#f9f9f6',
          color: '#141412',
          fontFamily: 'var(--font-archivo), system-ui, -apple-system, Segoe UI, sans-serif',
        }}>
        <Providers>
          <Tracker />
          <main className="flex-grow">{children}</main>
        </Providers>
      </body>
    </html>
  )
}

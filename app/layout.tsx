import type { Metadata } from 'next'
import './fonts.css'
import './globals.css'
import './responsive.css'

export const metadata: Metadata = {
  title: 'MegaBeton Buxoro — M300 va M350 tayyor beton',
  description: 'Buxoroda tayyor beton buyurtma qiling. Maydon va qalinlik bo‘yicha hajmni, yetkazib berish bilan jami narxni hisoblang. Zavod 24/7 ishlaydi.',
  icons: { icon: '/favicon.svg' },
  openGraph: { title: 'MegaBeton | Buxoroda tayyor beton', description: 'M300 va M350. Hajm va narx kalkulyatori.', images: ['/images/megabeton.webp'] },
}

export default function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang="uz"><head>
    <link rel="preload" href="/fonts/anton-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
    <link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
  </head><body>{children}</body></html>
}
import type { Metadata } from 'next'
import './fonts.css'
import './globals.css'
import './responsive.css'
import './catalog.css'

export const metadata: Metadata = {
  title: 'MegaBeton Buxoro — M100–M450 tayyor beton narxlari',
  description: 'Buxoroda tayyor beton buyurtma qiling. Hajm va naqd to‘lov uchun beton narxini hisoblang. Yetkazib berish alohida hisoblanadi. Zavod 24/7 ishlaydi.',
  icons: { icon: '/favicon.svg' },
  openGraph: { title: 'MegaBeton | Buxoroda tayyor beton', description: 'M100–M450. Naqd narxlar va beton hajmi kalkulyatori. Yetkazish alohida.', images: ['/images/megabeton.webp'] },
}

export default function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang="uz"><head>
    <link rel="preload" href="/fonts/anton-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
    <link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
  </head><body>{children}</body></html>
}
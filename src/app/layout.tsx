import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import YandexMetrika from '@/components/YandexMetrika'
import DitherBackground from '@/components/DitherBackground'
import AnchorHighlight from '@/components/AnchorHighlight'
import ScrollToTop from '@/components/ScrollToTop'
import { SITE_URL } from '@/data/site'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

// Шрифт сайта — «терминальный» JetBrains Mono, только жирные начертания.
// Next кладёт файлы шрифта на сам сайт, запросов к Google нет
const mono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  weight: ['700', '800'],
  variable: '--font-mono',
  display: 'swap',
})

// Имя в заголовке — и по-русски, и латиницей, как в LinkedIn: поисковик найдёт сайт по обоим
const title = 'Илья Якупов (Ilia Iakupov) — Product Manager'
const description =
  'Илья Якупов — продакт с 8 годами опыта в HotelTech и TravelTech, основатель LetoPlace. Сам собираю продукты с помощью ИИ.'

export const metadata: Metadata = {
  // Главный адрес — Яндекс: ссылки в карточках и «настоящий адрес» для поисковиков ведут туда
  metadataBase: new URL(SITE_URL),
  title,
  description,
  // Подтверждение прав на сайт в Яндекс Вебмастере (запасной способ к файлу public/yandex_*.html)
  verification: { yandex: '2b82f4b5983165ce' },
  // Карточка-превью, когда ссылку отправляют в Telegram, WhatsApp, LinkedIn
  openGraph: {
    title,
    description,
    url: '/',
    siteName: 'Илья Якупов',
    locale: 'ru_RU',
    type: 'website',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/og.jpg'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru" className={mono.variable}>
      <body className="relative bg-paper text-ink">
        {/* Фон всего сайта: пиксельный растр, стоит на месте, страница прокручивается поверх */}
        <DitherBackground />
        {/* Подсветка блока, к которому перешли по ссылке-якорю */}
        <AnchorHighlight />
        {/* Кнопка «наверх», когда страница прокручена вниз */}
        <ScrollToTop />
        <Header />
        {/* relative — чтобы содержимое лежало поверх растра */}
        <main className="relative min-h-screen">
          {children}
        </main>
        <Footer />
        <YandexMetrika />
      </body>
    </html>
  )
}

import type { Metadata } from 'next'
import Image from 'next/image'
import { SITE_URL, SAME_AS } from '@/data/site'
import homeData from '@/data/home.json'
import projectsData from '@/data/projects.json'
import ProjectCard from '@/components/ProjectCard'
import AddCaseBlock from '@/components/AddCaseBlock'
import AiProjects from '@/components/AiProjects'
import ToolCarousel from '@/components/ToolCarousel'

const RESUME_URL = 'https://drive.google.com/file/d/1JmYTcH-ahW07STMiF-yhSu6Ne8eLwcQn/view'

// «Мой путь»: по порядку; пункты с now — то, чем занимаюсь сейчас (зелёная точка и «— сейчас»)
// note — уточнение после запятой («Домклик, Сбер»): мельче названия, чтобы пункт оставался в одну строку
// href — куда ведёт пункт вместе с точкой; external — открыть в новой вкладке (про ЦУМ на сайте страницы нет, подробности — в резюме)
const path: { years: string; title: string; note?: string; text: string; href: string; external?: boolean; now?: boolean }[] = [
  {
    years: '2016 – 2018',
    title: 'ЦУМ',
    text: 'Продажи корпоративным клиентам в премиум-сегменте',
    href: RESUME_URL,
    external: true,
  },
  {
    years: '2018 – 2025',
    title: 'LetoPlace',
    text: 'Основал сервис аренды и вырастил до 5 млн ₽ выручки в месяц',
    href: '/projects/letoplace',
  },
  {
    years: '2026 — сейчас',
    title: 'ИИ-проекты',
    text: 'Задачник Mentask, приложение для Mac и карта поиска квартиры',
    href: '#ai',
    now: true,
  },
  {
    years: '2026 — сейчас',
    title: 'Домклик',
    note: 'Сбер',
    text: 'Product Manager в сервисе недвижимости Сбера',
    href: '#domclick',
    now: true,
  },
]

// Навыки: 12 главных, сначала работа с ИИ (градиентом)
const skills = [
  { name: 'AI Prototyping', ai: true },
  { name: 'Claude Code', ai: true },
  { name: 'Cursor', ai: true },
  { name: 'AI Agents', ai: true },
  { name: 'Prompt Engineering', ai: true },
  { name: 'Product Strategy & Roadmap', ai: false },
  { name: 'Customer Development', ai: false },
  { name: 'Unit Economics', ai: false },
  { name: 'A/B Testing', ai: false },
  { name: 'Funnel & Cohort Analysis', ai: false },
  { name: 'Go-To-Market', ai: false },
  { name: 'Team Leadership', ai: false },
]

// Контакты; цель для Метрики определяется по адресу ссылки
const contacts = [
  { label: 'Telegram', href: 'https://t.me/iak_ilia', text: 't.me/iak_ilia', hint: 'Открыть Telegram', external: true },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/ilia-iakupov', text: 'linkedin.com/in/ilia-iakupov', hint: 'Открыть LinkedIn', external: true },
  { label: 'Email', href: 'mailto:iak.ilia.main@gmail.com', text: 'iak.ilia.main@gmail.com', hint: 'Написать письмо', external: false },
]

// Настоящий адрес главной — для Google и Яндекса (копия на Vercel указывает сюда же)
export const metadata: Metadata = { alternates: { canonical: '/' } }

// Карточка «кто это» для поисковиков: имя в двух написаниях и профили того же человека.
// По ней Google и Яндекс связывают сайт с LinkedIn и показывают их вместе по запросу имени
const personJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: homeData.hero.name,
      alternateName: ['Ilia Iakupov', 'Ilya Yakupov'],
      jobTitle: 'Product Manager',
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/images/profile.jpg`,
      sameAs: SAME_AS,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: homeData.hero.name,
      alternateName: 'Ilia Iakupov',
      url: `${SITE_URL}/`,
      inLanguage: 'ru',
      about: { '@id': `${SITE_URL}/#person` },
    },
  ],
}

export default function Home() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      {/* Первый экран — один лист: текст, фото и «Мой путь» */}
      <section id="home" className="sheet">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-7 md:gap-12 items-center">
          <div>
            {/* Моноширинный шрифт шире — на телефоне плашка мельче, чтобы остаться в одну строку даже на экране 360px */}
            <span className="cli-badge inline-flex items-center gap-2 text-[10px] md:text-[13px] whitespace-nowrap text-ink px-3 md:px-3.5 py-[7px]">
              <span className="w-2 h-2 bg-green-500 shadow-[0_0_8px_#22c55e]" aria-hidden />
              Сейчас · Product Manager в Домклике, Сбер
            </span>
            {/* Имя — тем же начертанием, что основной текст: та же жирность, без сжатия букв и пробела */}
            <h1 className="text-[46px] md:text-[68px] leading-none font-normal [word-spacing:normal] my-5 text-ink">
              {homeData.hero.name}
            </h1>
            <p className="text-base md:text-lg leading-[1.55] text-ink">
              <strong className="text-ink font-semibold">Product Manager с предпринимательским бэкграундом</strong> с&nbsp;8&nbsp;годами опыта в HotelTech и TravelTech. С нуля создал{' '}
              {/* Сайт letoplace.ru больше не работает — ведём на кейс внутри портфолио */}
              <a
                href="/projects/letoplace"
                data-goal="open_project"
                className="relative group/leto whitespace-nowrap text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink transition-colors"
              >
                {/* Ссылка целиком в одну строку: дефис не рвётся, а подсказка встаёт ровно под ней */}
                digital-сервис аренды
                {/* Подсказка как у контактов: тёмная плашка «> Открыть кейс LetoPlace» под ссылкой */}
                <span className="cli-tip absolute left-0 top-full mt-1 px-2 py-1 bg-ink text-paper text-xs opacity-0 group-hover/leto:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                  Открыть кейс LetoPlace
                </span>
              </a>{' '}
              в&nbsp;3&nbsp;городах.
            </p>
            <p className="text-base md:text-lg leading-normal font-semibold mt-3 text-ink">
              Активно применяю LLM и AI-агентов. Этот сайт собран с помощью&nbsp;Claude&nbsp;Code.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <a href="#projects" className="btn btn-primary flex-1 sm:flex-none">
                Смотреть проекты
              </a>
              <a
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary flex-1 sm:flex-none"
              >
                Открыть резюме
              </a>
            </div>
          </div>

          <div className="photo-ring order-first md:order-none justify-self-start md:justify-self-center w-[180px] h-[180px] md:w-[290px] md:h-[290px]">
            <Image
              src="/images/profile.jpg"
              alt="Илья Якупов"
              width={290}
              height={290}
              className="w-full h-full object-cover rounded-full border-[5px] border-paper-card"
              priority
            />
          </div>
        </div>

        {/* Мой путь — в том же листе, под текстом и фото */}
        <div className="mt-12 md:mt-16">
          <p className="text-[15px] uppercase tracking-[0.1em] text-ink mb-4">Мой путь</p>
          <ol className="path">
            {path.map((step) => (
              <li key={step.title} className={`path-step ${step.now ? 'is-now' : ''}`}>
                {/* Ссылка — весь пункт вместе с точкой на линии: точка лежит внутри ссылки, поэтому клик по ней тоже ведёт */}
                <a
                  href={step.href}
                  className="group block"
                  {...(step.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <span className="path-dot" aria-hidden />
                  <p className={`text-[15px] ${step.now ? 'text-green-700 font-semibold' : 'text-ink'}`}>
                    {step.years}
                  </p>
                  <p className="text-[24px] font-bold tracking-[-0.01em] mt-1.5 text-ink">
                    {step.title}
                    {step.note && <span className="text-lg text-ink">, {step.note}</span>}
                    <span className="inline-block ml-1.5 text-lg text-ink/40 group-hover:text-electric group-hover:translate-x-0.5 transition" aria-hidden>
                      {step.external ? '↗' : '→'}
                    </span>
                  </p>
                  <p className="text-base text-ink mt-2 leading-[1.45]">{step.text}</p>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Опыт: «+» под следующую работу, ниже Домклик и LetoPlace */}
      <section id="projects" className="sheet scroll-mt-20">
        <h2 className="section-title">{projectsData.pageTitle}</h2>
        <p className="section-lead">Где вёл продукт как Product Manager и Growth PM — и что собрал сам с помощью ИИ</p>

        {/* «+» — место под следующую работу: первым, над Домкликом — следующая работа будет самой свежей (Илья 06.11.2026) */}
        <AddCaseBlock />

        {/* Работа — сразу под «+», без своего заголовка. На телефоне — лентой, листают свайпом
            (Илья 10.11.2026, чтобы страница была короче), на компьютере — столбиком, как раньше */}
        <ToolCarousel mobileOnly name="Опыт" label="Опыт работы" labels={['Домклик, Сбер', 'LetoPlace']}>
          {/* Текущая работа — первой; якорь #domclick — сюда ведёт пункт «Домклик» в «Моём пути».
              grid — чтобы карточка растягивалась на высоту соседней в ленте */}
          <div id="domclick" className="scroll-mt-20 grid">
            <ProjectCard
              id={2}
              title="Домклик, Сбер"
              logo="/logos/domclick-logo.svg"
              role="Product Manager | 04.2026 — По наст. время"
              description="В Домклике, сервисе недвижимости Сбера, развиваю отельное направление и новые продукты в аренде. Ищу, за что люди готовы платить, и проверяю это на живых клиентах до того, как тратить время разработки: кастдевы, тесты в продажах, прототипы. Для нового направления с нуля собрал основу отдела продаж."
              place="Москва, гибридный формат, полный день"
            />
          </div>
          {/* LetoPlace — широкой карточкой: текст слева, превью видео справа */}
          <ProjectCard
            id={0}
            wide
            href="/projects/letoplace"
            title="LetoPlace"
            role="Founder / Product Owner | 02.2018 – 11.2025"
            emoji=""
            logo="/logos/letoplace-logo.png"
            videoPoster="/videos/letoplace-poster.webp"
            place="Санкт-Петербург, Новосибирск, Томск"
            description="С нуля создал digital-сервис для аренды имущества. Разработал двустороннюю платформу (B2C для путешественников и B2B для собственников недвижимости с управлением «под ключ»). В портфеле 50+ объектов в Санкт-Петербурге, 5M RUB revenue в месяц, 31% маржинальность."
          />
        </ToolCarousel>
      </section>

      {/* Собрал сам с ИИ — два своих листа: «в паблике» и «для себя» */}
      <AiProjects />

      {/* Образование и Навыки — два листа в ряд */}
      <div className="sheet-row">
      <section id="education" className="sheet scroll-mt-20">
        <h2 className="section-title">Образование</h2>
        <p className="section-lead">Учебные заведения и курсы</p>
        <ul className="space-y-4 text-ink">
          <li className="flex gap-3 items-start">
            <span className="text-electric shrink-0">•</span>
            <span>
              <a
                href="https://gopractice.ru/course/pm/certificate/rryphyzv"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink relative group/link"
              >
                GoPractice
                <span className="absolute left-0 top-full mt-1 px-2.5 py-1.5 cli-tip bg-ink text-paper text-sm opacity-0 pointer-events-none transition-opacity duration-150 group-hover/link:opacity-100 whitespace-nowrap z-10">
                  Открыть сертификат
                </span>
              </a>{' '}
              — Симулятор управления продуктом на основе данных, 2025
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="text-electric shrink-0">•</span>
            <span><strong className="text-ink">Томский государственный университет</strong> — Высшая школа бизнеса, 2015–2016</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="text-electric shrink-0">•</span>
            <span><strong className="text-ink">Томский государственный архитектурно-строительный университет</strong> — Архитектура, 2011–2015</span>
          </li>
        </ul>
      </section>

      {/* Навыки: видны и на телефоне */}
      <section id="skills" className="sheet scroll-mt-20">
        <h2 className="section-title">Навыки</h2>
        <p className="section-lead">Tech Stack & Tools</p>
        <div className="flex flex-wrap gap-3">
          {skills.map((skill) => (
            <span
              key={skill.name}
              className="tag px-4 py-2 text-sm font-medium"
            >
              <span className={skill.ai ? 'text-gradient-hero' : 'text-ink'}>{skill.name}</span>
            </span>
          ))}
        </div>
      </section>
      </div>

      {/* Контакты */}
      <section id="contact" className="sheet scroll-mt-20">
        <h2 className="section-title">Связаться<br className="md:hidden" /> со мной</h2>
        <p className="section-lead">Пишите в Telegram.</p>

        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <h3 className="text-2xl font-bold mb-6 text-ink">Контактная информация</h3>
            <div className="space-y-6">
              {contacts.map((c) => (
                <div key={c.label}>
                  <h4 className="font-bold text-lg mb-2 text-ink">{c.label}</h4>
                  <div className="relative inline-block group">
                    <a
                      href={c.href}
                      {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink hover:text-electric text-lg transition-colors"
                    >
                      {c.text}
                    </a>
                    <span className="absolute left-0 top-full mt-1 px-2 py-1 cli-tip bg-ink text-paper text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      {c.hint}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col md:h-full">
            <h3 className="text-2xl font-bold mb-6 text-ink">Чем я могу помочь</h3>
            <div className="space-y-4">
              {/* Без рамки и подложки — текст прямо на листе (Илья 06.11.2026) */}
              <div>
                <h4 className="font-bold mb-2 text-ink">Нетворкинг</h4>
                <p className="text-ink text-base">
                  Открыт к общению. Пишите — обсудим идеи, обменяемся опытом или просто познакомимся
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

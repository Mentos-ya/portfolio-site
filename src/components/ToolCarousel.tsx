'use client'

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createWheelSwipe } from './wheelSwipe'

// Лента карточек «Сделал для себя» (вариант «Лента», выбрал Илья 08.11.2026): карточки в один ряд
// с прилипанием, листают стрелками, точками, пальцем или колесом; справа выглядывает край следующей.
// Один жест — ровно одна карточка (Илья 09.11.2026): сильный свайп или рывок тачпада раньше
// пролетал сразу несколько. CSS snap-always этого не гарантирует — Safari на рывке тачпада его
// не слушает (проверено: улетало на 6-ю и 9-ю), поэтому жесты тачпада и колеса ведёт скрипт:
// что считать одним жестом, решает wheelSwipe.ts (там же — почему лента раньше застревала).
// Карточки рисует сервер (AiProjects, page.tsx), здесь — только прокрутка, счётчик и кнопки.
// Подписи кнопок (aria-label) уходят в Метрику как название нажатой кнопки: «<name>: дальше».
// mobileOnly — лента только на телефоне, на компьютере карточки стоят столбиком, как раньше
// (Илья 10.11.2026: «Опыт» и «в паблике» на телефоне листаются свайпом, чтобы страница была короче).
export default function ToolCarousel({
  labels,
  children,
  name = 'Лента',
  label = 'Инструменты, которые я сделал для себя',
  mobileOnly = false,
}: {
  labels: string[]
  children: ReactNode
  name?: string
  label?: string
  mobileOnly?: boolean
}) {
  const track = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  // Та же карточка, но для обработчиков жестов: им нужно свежее значение без пересоздания
  const currentRef = useRef(0)
  // Карточка, к которой лента сейчас едет. Следующий шаг считаем от неё: пока лента плавно
  // проезжает мимо карточек, «текущая» ещё старая, и быстрый второй свайп вёл туда же, куда первый
  const targetRef = useRef(0)
  // Таймер «лента остановилась»; go() его сбрасывает, чтобы он не затёр только что заданную цель
  const idle = useRef<number | undefined>(undefined)
  const count = Children.count(children)

  // Шаг ленты — ширина карточки плюс зазор между карточками
  const step = useCallback(() => {
    const el = track.current
    const first = el?.firstElementChild as HTMLElement | null
    if (!el || !first) return 1
    return first.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0)
  }, [])

  // Какая карточка сейчас первая. Последние карточки не могут встать к левому краю —
  // поэтому в самом конце ленты считаем, что показана последняя
  const sync = useCallback(() => {
    const el = track.current
    if (!el) return
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4
    const index = atEnd ? count - 1 : Math.min(count - 1, Math.round(el.scrollLeft / step()))
    currentRef.current = index
    setCurrent(index)
  }, [count, step])

  // Лента едет к карточке своей анимацией, а не scrollTo({ behavior: 'smooth' }): Safari обрывает плавную
  // прокрутку из кода следующим толчком тачпада (даже погашенным), и прилипание к карточкам откатывает ленту
  // назад. Запись тачпада Ильи 09.11.2026: лента проезжала 25–110 точек из 680 и возвращалась на старую карточку
  // (известная беда WebKit со smooth-прокруткой и scroll-snap). Поэтому двигаем scrollLeft сами каждый кадр,
  // а прилипание на время движения выключаем — обрывать нечего; доехали — прилипание обратно.
  const anim = useRef(0)
  const stopGlide = useCallback(() => {
    if (!anim.current) return
    cancelAnimationFrame(anim.current)
    anim.current = 0
    if (track.current) track.current.style.scrollSnapType = ''
  }, [])
  const glide = useCallback(
    (el: HTMLDivElement, left: number) => {
      stopGlide()
      const from = el.scrollLeft
      const to = Math.max(0, Math.min(left, el.scrollWidth - el.clientWidth))
      if (Math.abs(to - from) < 1) return
      // Одна карточка (680 точек) — около 0,34 с, через всю ленту — не дольше 0,52 с
      const duration = Math.min(520, 260 + Math.abs(to - from) * 0.12)
      const start = performance.now()
      el.style.scrollSnapType = 'none'
      const frame = (now: number) => {
        const k = Math.min(1, (now - start) / duration)
        el.scrollLeft = k < 1 ? from + (to - from) * (1 - (1 - k) ** 3) : to
        if (k < 1) anim.current = requestAnimationFrame(frame)
        else {
          anim.current = 0
          el.style.scrollSnapType = ''
        }
      }
      anim.current = requestAnimationFrame(frame)
    },
    [stopGlide],
  )

  const go = useCallback(
    (i: number) => {
      const el = track.current
      if (!el) return
      const target = Math.max(0, Math.min(count - 1, i))
      targetRef.current = target
      window.clearTimeout(idle.current)
      glide(el, target === count - 1 ? el.scrollWidth : target * step())
    },
    [count, step, glide],
  )

  useEffect(() => {
    const el = track.current
    if (!el) return

    // Тачпад и колесо: один жест — одна карточка. Что считать одним жестом (инерция после пальца
    // или уже новый свайп поверх неё), решает wheelSwipe. Все толчки горизонтального жеста гасим —
    // иначе браузер сам сдвигает ленту на пару пикселей и сбивает её плавный ход к карточке
    const swipe = createWheelSwipe()
    const onWheel = (e: WheelEvent) => {
      // Листать нечего (лента mobileOnly на компьютере стоит столбиком) — жест не трогаем
      if (el.scrollWidth <= el.clientWidth + 1) return
      // Колесо мыши в Firefox считает строками или страницами — переводим в пиксели
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1
      const { prevent, step } = swipe(e.deltaX * unit, e.deltaY * unit, e.timeStamp)
      if (prevent) e.preventDefault()
      if (step) go(targetRef.current + step)
    }

    // Палец: прокрутку ведёт сам браузер (с прилипанием и snap-always), а если он всё же
    // пролетел дальше соседней карточки — когда лента остановилась, возвращаем на соседнюю
    let fromIndex: number | null = null
    let touching = false
    const onTouchStart = () => {
      stopGlide() // палец лёг на ленту посреди её хода — ведёт палец
      touching = true
      fromIndex = currentRef.current
    }
    // Лента остановилась на 140 мс: если палец пролетел дальше соседней — возвращаем на соседнюю,
    // иначе запоминаем, что цель там, где лента стоит (её мог сдвинуть палец, клавиши или прилипание)
    const settle = () => {
      window.clearTimeout(idle.current)
      idle.current = window.setTimeout(() => {
        if (touching) return
        const from = fromIndex
        fromIndex = null
        const moved = from === null ? 0 : currentRef.current - from
        if (from !== null && Math.abs(moved) > 1) go(from + Math.sign(moved))
        else targetRef.current = currentRef.current
      }, 140)
    }
    const onTouchEnd = () => {
      touching = false
      settle()
    }
    const onScroll = () => {
      sync()
      settle()
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    el.addEventListener('touchcancel', onTouchEnd, { passive: true })
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.clearTimeout(idle.current)
      stopGlide()
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchEnd)
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', sync)
    }
  }, [sync, go, stopGlide])

  // Одна карточка — листать нечего, показываем как есть
  if (count < 2) return <div className="grid gap-5">{children}</div>

  const pad = (n: number) => String(n).padStart(2, '0')
  // У ленты только для телефона счётчик, стрелки и точки на компьютере прячем
  const phoneOnly = mobileOnly ? 'md:hidden' : ''
  const trackClass = mobileOnly
    ? 'grid grid-flow-col auto-cols-[86%] gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory -mr-[22px] pr-[22px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:snap-start [&>*]:snap-always md:grid-flow-row md:auto-cols-auto md:gap-5 md:overflow-visible md:snap-none md:mr-0 md:pr-0'
    : 'grid grid-flow-col auto-cols-[86%] gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory -mr-[22px] pr-[22px] md:auto-cols-[min(72%,660px)] md:gap-5 md:-mr-[38px] md:pr-[38px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:snap-start [&>*]:snap-always focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric'
  const arrow =
    'grid h-11 w-11 place-items-center border-2 border-ink text-lg text-ink transition-colors hover:bg-ink hover:text-paper active:scale-95 disabled:pointer-events-none disabled:opacity-30'

  return (
    // min-w-0: лента лежит в сетке, и без него ячейка растягивается на всю длину ленты — страница становится шире экрана
    <div className="min-w-0">
      <div className={`mb-3.5 flex items-center justify-between ${phoneOnly}`}>
        <span className="text-sm tracking-[0.04em] text-ink" aria-live="polite">
          <span className="text-electric">{pad(current + 1)}</span> / {pad(count)}
        </span>
        <div className="flex gap-2">
          <button type="button" className={arrow} aria-label={`${name}: назад`} disabled={current === 0} onClick={() => go(targetRef.current - 1)}>
            ←
          </button>
          <button type="button" className={arrow} aria-label={`${name}: дальше`} disabled={current === count - 1} onClick={() => go(targetRef.current + 1)}>
            →
          </button>
        </div>
      </div>

      {/* Лента доходит до правого края листа (за его внутренний отступ, но не на рамку), чтобы следующая
          карточка выглядывала из-под края. Полоса прокрутки скрыта: листают стрелками, точками и пальцем */}
      <div ref={track} tabIndex={mobileOnly ? undefined : 0} aria-label={label} className={trackClass}>
        {children}
      </div>

      <div className={`mt-4 flex flex-wrap gap-1.5 ${phoneOnly}`}>
        {labels.map((title, i) => (
          <button
            key={title}
            type="button"
            aria-label={`${name}: ${title}`}
            aria-current={i === current ? 'true' : undefined}
            onClick={() => go(i)}
            // Полоска 6 px, а сама кнопка — 44 px в высоту, по мерке пальца (last-mile, 07.12.2026): прозрачные
            // поля 16 px сверху (весь зазор до ленты) и 22 px снизу, цвет только у середины (bg-clip-content).
            // Отрицательные отступы гасят поля в вёрстке — полоски стоят там же, где были. По бокам поля по 3 px —
            // половина зазора, так зоны соседних точек смыкаются, но не налезают друг на друга.
            // Плавно меняются только ширина и цвет — не всё подряд
            className={`relative box-content h-1.5 pt-4 pb-[22px] px-[3px] -mt-4 -mb-[22px] -mx-[3px] bg-clip-content transition-[width,background-color] duration-300 ${i === current ? 'w-[38px] bg-electric' : 'w-[22px] bg-ink/20 hover:bg-ink/40'}`}
          />
        ))}
      </div>
    </div>
  )
}

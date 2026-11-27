import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Check, Drop, Fish, Moon, Sun, Waves } from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type ZoneId = 'sunlight' | 'twilight' | 'midnight'

const ZONE_CREATURES: Record<ZoneId, string[]> = {
  sunlight: ['clownfish', 'turtle', 'bluetang'],
  twilight: ['jellyfish', 'lanternfish', 'vampiresquid'],
  midnight: ['anglerfish', 'gulpereel', 'hatchetfish'],
}
const ALL_CREATURES = Object.values(ZONE_CREATURES).flat()
const MAX_DEPTH = 50

const BUBBLES = [
  { left: 6, size: 14, dur: 11, delay: 0 },
  { left: 14, size: 9, dur: 9, delay: 2 },
  { left: 22, size: 18, dur: 13, delay: 1 },
  { left: 31, size: 8, dur: 8, delay: 3 },
  { left: 42, size: 12, dur: 10, delay: 0.5 },
  { left: 52, size: 20, dur: 14, delay: 2.5 },
  { left: 61, size: 10, dur: 9, delay: 1.5 },
  { left: 68, size: 15, dur: 12, delay: 4 },
  { left: 76, size: 8, dur: 8, delay: 0.8 },
  { left: 83, size: 17, dur: 13, delay: 2.2 },
  { left: 90, size: 11, dur: 10, delay: 3.5 },
  { left: 95, size: 7, dur: 7, delay: 1 },
]

function loadSpotted(): Set<string> {
  try {
    const raw = localStorage.getItem('ocean-dive-spotted')
    if (raw) return new Set(JSON.parse(raw) as string[])
  } catch {
    // ignore
  }
  return new Set()
}

function loadMaxDepth(): number {
  try {
    return Number(localStorage.getItem('ocean-dive-max-depth') ?? 0) || 0
  } catch {
    return 0
  }
}

function loadDiveStart(): number {
  try {
    const v = Number(localStorage.getItem('ocean-dive-start') ?? 0)
    if (v > 0) return v
    const now = Date.now()
    localStorage.setItem('ocean-dive-start', String(now))
    return now
  } catch {
    return Date.now()
  }
}

function fmtTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t)
}

/* ---------- SVG creature scenes (original shapes) ---------- */

function SunlightScene() {
  return (
    <svg viewBox="0 0 400 220" className="w-full max-w-md" role="img" aria-label="Coral reef with clownfish and turtle">
      {/* coral */}
      <g className="sway">
        <path d="M40 220 C40 160 30 140 45 110 C55 130 55 150 60 170 C65 140 75 120 70 95 C85 120 80 160 85 220 Z" fill="#ff7f6b" />
        <path d="M100 220 C100 170 90 150 105 125 C115 145 115 165 120 185 C128 160 135 145 130 120 C145 145 140 180 145 220 Z" fill="#ffb347" />
        <path d="M330 220 C330 165 320 145 335 115 C348 140 348 165 352 185 C360 160 368 145 362 118 C378 145 372 185 378 220 Z" fill="#e26d9c" />
      </g>
      {/* clownfish */}
      <g className="drift">
        <ellipse cx="180" cy="90" rx="42" ry="24" fill="#ff8c1a" />
        <path d="M222 90 L248 70 L248 110 Z" fill="#ff8c1a" />
        <path d="M168 68 L178 112" stroke="#fff" strokeWidth="7" />
        <path d="M196 68 L206 112" stroke="#fff" strokeWidth="7" />
        <circle cx="152" cy="84" r="4" fill="#1a1a2e" />
      </g>
      {/* turtle */}
      <g className="bob">
        <ellipse cx="300" cy="70" rx="38" ry="22" fill="#3d9970" />
        <ellipse cx="300" cy="66" rx="28" ry="15" fill="#2e7d5b" />
        <circle cx="338" cy="66" r="11" fill="#3d9970" />
        <circle cx="342" cy="63" r="2.5" fill="#1a1a2e" />
        <ellipse cx="272" cy="88" rx="14" ry="6" fill="#3d9970" transform="rotate(-25 272 88)" />
        <ellipse cx="272" cy="52" rx="14" ry="6" fill="#3d9970" transform="rotate(25 272 52)" />
        <ellipse cx="322" cy="88" rx="12" ry="5" fill="#3d9970" transform="rotate(20 322 88)" />
      </g>
      {/* small fish */}
      <g className="drift">
        <ellipse cx="90" cy="60" rx="16" ry="9" fill="#4cc9f0" />
        <path d="M106 60 L118 52 L118 68 Z" fill="#4cc9f0" />
      </g>
    </svg>
  )
}

function TwilightScene() {
  return (
    <svg viewBox="0 0 400 220" className="w-full max-w-md" role="img" aria-label="Jellyfish and lanternfish in the twilight zone">
      {/* jellyfish 1 */}
      <g className="bob">
        <path d="M120 80 C120 45 170 45 170 80 C170 92 155 92 145 84 C138 90 128 90 120 80 Z" fill="#b5179e" opacity="0.9" />
        <path d="M132 88 C130 110 134 130 130 150" stroke="#f72585" strokeWidth="3" fill="none" />
        <path d="M145 90 C143 112 148 130 144 152" stroke="#f72585" strokeWidth="3" fill="none" />
        <path d="M158 88 C160 108 155 128 159 148" stroke="#f72585" strokeWidth="3" fill="none" />
        <circle cx="145" cy="66" r="5" fill="#ff5d8f" className="glow-pulse" />
      </g>
      {/* jellyfish 2 */}
      <g className="sway">
        <path d="M270 110 C270 82 308 82 308 110 C308 120 296 120 288 114 C282 119 276 119 270 110 Z" fill="#4361ee" opacity="0.85" />
        <path d="M280 116 C278 134 282 150 278 166" stroke="#4cc9f0" strokeWidth="3" fill="none" />
        <path d="M292 118 C290 136 295 152 291 168" stroke="#4cc9f0" strokeWidth="3" fill="none" />
        <circle cx="289" cy="98" r="5" fill="#4cc9f0" className="glow-pulse" />
      </g>
      {/* lanternfish */}
      <g className="drift">
        <ellipse cx="90" cy="170" rx="34" ry="16" fill="#1d3557" />
        <path d="M124 170 L146 156 L146 184 Z" fill="#1d3557" />
        <circle cx="66" cy="166" r="3" fill="#1d3557" />
        <circle cx="100" cy="182" r="4" fill="#ffd60a" className="glow-pulse" />
        <circle cx="118" cy="176" r="3" fill="#ffd60a" className="glow-pulse" />
      </g>
      {/* glow dots */}
      <circle cx="60" cy="40" r="3" fill="#4cc9f0" className="glow-pulse" />
      <circle cx="340" cy="40" r="2.5" fill="#b5179e" className="glow-pulse" />
      <circle cx="220" cy="30" r="2" fill="#4cc9f0" className="glow-pulse" />
    </svg>
  )
}

function MidnightScene() {
  return (
    <svg viewBox="0 0 400 220" className="w-full max-w-md" role="img" aria-label="Anglerfish with a glowing lure in the midnight zone">
      {/* anglerfish */}
      <g className="bob">
        <ellipse cx="190" cy="120" rx="70" ry="48" fill="#14213d" />
        <path d="M250 120 L300 95 L300 145 Z" fill="#14213d" />
        <path d="M150 150 C170 175 210 178 235 158" stroke="#f8f9fa" strokeWidth="4" fill="none" />
        <path d="M168 158 L164 172 M188 164 L186 178 M208 164 L208 178" stroke="#f8f9fa" strokeWidth="3" />
        <circle cx="150" cy="105" r="8" fill="#f8f9fa" />
        <circle cx="150" cy="105" r="4" fill="#14213d" />
        {/* lure */}
        <path d="M130 90 C110 60 100 45 92 38" stroke="#14213d" strokeWidth="4" fill="none" />
        <circle cx="90" cy="36" r="10" fill="#ffd60a" className="glow-pulse" />
        <circle cx="90" cy="36" r="18" fill="#ffd60a" opacity="0.25" className="glow-pulse" />
      </g>
      {/* gulper eel silhouette */}
      <g className="drift">
        <path d="M40 200 C80 185 110 205 150 195 C160 192 165 200 155 205 C110 218 70 210 40 208 Z" fill="#0b1526" />
        <circle cx="148" cy="198" r="3" fill="#4cc9f0" className="glow-pulse" />
      </g>
      {/* bioluminescent dots */}
      <circle cx="330" cy="50" r="3" fill="#4cc9f0" className="glow-pulse" />
      <circle cx="360" cy="120" r="2.5" fill="#b5179e" className="glow-pulse" />
      <circle cx="60" cy="60" r="2" fill="#ffd60a" className="glow-pulse" />
      <circle cx="320" cy="180" r="2.5" fill="#4cc9f0" className="glow-pulse" />
      <circle cx="30" cy="130" r="2" fill="#f72585" className="glow-pulse" />
    </svg>
  )
}

function Submersible() {
  return (
    <svg viewBox="0 0 120 80" className="w-20 sm:w-28" role="img" aria-label="Diving submersible">
      <ellipse cx="60" cy="42" rx="46" ry="26" fill="#f4a259" />
      <ellipse cx="60" cy="38" rx="46" ry="18" fill="#f7b267" />
      <circle cx="78" cy="38" r="13" fill="#bde0fe" />
      <circle cx="78" cy="38" r="9" fill="#023e8a" />
      <circle cx="30" cy="42" r="5" fill="#bc6c25" />
      <rect x="52" y="12" width="16" height="10" rx="3" fill="#bc6c25" />
      <path d="M14 42 L4 34 L4 50 Z" fill="#bc6c25" />
      <path d="M100 50 L112 62" stroke="#ffd60a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="114" cy="64" r="5" fill="#ffd60a" className="glow-pulse" />
    </svg>
  )
}

const NAV_ITEMS = [
  { id: 'hero', labelKey: 'nav.surface' },
  { id: 'sunlight', labelKey: 'nav.sunlight' },
  { id: 'twilight', labelKey: 'nav.twilight' },
  { id: 'midnight', labelKey: 'nav.midnight' },
  { id: 'deep', labelKey: 'nav.bottom' },
] as const

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState('hero')
  const [spotted, setSpotted] = useState<Set<string>>(() => loadSpotted())
  const [maxDepth, setMaxDepth] = useState<number>(() => loadMaxDepth())
  const [elapsed, setElapsed] = useState(0)
  const [resetMsg, setResetMsg] = useState(false)
  const diveStartRef = useRef<number>(loadDiveStart())
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({})

  const depth = Math.round(progress * MAX_DEPTH)
  const spottedCount = ALL_CREATURES.filter((c) => spotted.has(c)).length

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('ocean-dive-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const max = el.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      setProgress(p)
      const d = Math.round(p * MAX_DEPTH)
      setMaxDepth((prev) => {
        if (d > prev) {
          try {
            localStorage.setItem('ocean-dive-max-depth', String(d))
          } catch {
            // ignore
          }
          return d
        }
        return prev
      })
      const mid = window.scrollY + window.innerHeight / 2
      let current = 'hero'
      for (const item of NAV_ITEMS) {
        const node = sectionRefs.current[item.id]
        if (node && node.offsetTop <= mid) current = item.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    const tick = () => setElapsed(Math.floor((Date.now() - diveStartRef.current) / 1000))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right')
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            obs.unobserve(e.target)
          }
        }
      },
      { threshold: 0.15 },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  const toggleCreature = (id: string) => {
    setSpotted((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      try {
        localStorage.setItem('ocean-dive-spotted', JSON.stringify([...next]))
      } catch {
        // ignore
      }
      return next
    })
  }

  const scrollTo = (id: string) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const resetLog = () => {
    try {
      localStorage.removeItem('ocean-dive-spotted')
      localStorage.removeItem('ocean-dive-max-depth')
      const now = Date.now()
      localStorage.setItem('ocean-dive-start', String(now))
      diveStartRef.current = now
    } catch {
      // ignore
    }
    setSpotted(new Set())
    setMaxDepth(0)
    setElapsed(0)
    setResetMsg(true)
    window.setTimeout(() => setResetMsg(false), 2500)
  }

  // Background deepens progressively with scroll: surface blue -> near black
  const bgStyle = useMemo(() => {
    const top: [number, number, number] = [11, 94, 158]
    const bottom: [number, number, number] = [3, 20, 48]
    const top2: [number, number, number] = [1, 4, 12]
    const bottom2: [number, number, number] = [0, 1, 4]
    const c1 = `rgb(${lerp(top[0], top2[0], progress)}, ${lerp(top[1], top2[1], progress)}, ${lerp(top[2], top2[2], progress)})`
    const c2 = `rgb(${lerp(bottom[0], bottom2[0], progress)}, ${lerp(bottom[1], bottom2[1], progress)}, ${lerp(bottom[2], bottom2[2], progress)})`
    return { background: `linear-gradient(180deg, ${c1} 0%, ${c2} 100%)` }
  }, [progress])

  const zoneCard = (zone: ZoneId, scene: React.ReactNode, icon: React.ReactNode) => (
    <section
      id={zone}
      ref={(el) => {
        sectionRefs.current[zone] = el
      }}
      className="relative flex min-h-screen items-center px-5 py-24 sm:px-10"
    >
      <div className="mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-2 lg:items-center">
        <div className="reveal-left">
          <div className="flex items-center gap-3 text-cyan-200">
            {icon}
            <span className="text-sm font-bold tracking-[0.25em] uppercase">{t(`zones.${zone}.range`)}</span>
          </div>
          <h2 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl">{t(`zones.${zone}.name`)}</h2>
          <p className="mt-4 text-lg leading-relaxed text-blue-100">{t(`zones.${zone}.intro`)}</p>
          <dl className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
              <dt className="text-xs font-semibold tracking-wider text-cyan-200 uppercase">Temp</dt>
              <dd className="text-lg font-bold text-white">{t(`zones.${zone}.temp`)}</dd>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
              <dt className="text-xs font-semibold tracking-wider text-cyan-200 uppercase">Light</dt>
              <dd className="text-lg font-bold text-white">{t(`zones.${zone}.light`)}</dd>
            </div>
          </dl>
          <ul className="mt-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <li key={n} className="flex items-start gap-3 text-blue-50">
                <Drop size={18} weight="fill" className="mt-1 shrink-0 text-cyan-300" />
                <span>{t(`zones.${zone}.fact${n}`)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="reveal-right">
          <div className="rounded-3xl bg-white/5 p-6 backdrop-blur">{scene}</div>
          <div className="mt-6 rounded-3xl bg-white/5 p-5 backdrop-blur">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-bold text-white">
                <Fish size={20} className="text-cyan-300" />
                {t('creatures.title')}
              </h3>
              <span className="text-sm font-semibold text-cyan-200">
                {ZONE_CREATURES[zone].filter((c) => spotted.has(c)).length}/{ZONE_CREATURES[zone].length}
              </span>
            </div>
            <p className="mt-1 text-sm text-blue-200">{t('creatures.tapHint')}</p>
            <ul className="mt-4 space-y-2">
              {ZONE_CREATURES[zone].map((c) => {
                const done = spotted.has(c)
                return (
                  <li key={c}>
                    <button
                      type="button"
                      onClick={() => toggleCreature(c)}
                      aria-pressed={done}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-start font-semibold transition-colors ${
                        done ? 'bg-emerald-400/20 text-emerald-100' : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full ${
                            done ? 'bg-emerald-400 text-emerald-950' : 'bg-white/15 text-white'
                          }`}
                        >
                          {done ? <Check size={16} weight="bold" /> : <Fish size={16} />}
                        </span>
                        {t(`creatures.names.${c}`)}
                      </span>
                      <span className="text-xs font-bold tracking-wider uppercase opacity-80">
                        {done ? t('creatures.spotted') : ''}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="relative min-h-screen text-white">
      {/* deepening background */}
      <div aria-hidden className="fixed inset-0 -z-10 transition-none" style={bgStyle} />

      {/* header */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-gradient-to-b from-black/40 to-transparent px-4 py-4 sm:px-8">
        <a href="#hero" onClick={(e) => { e.preventDefault(); scrollTo('hero') }} className="flex items-center gap-2 font-extrabold tracking-wide">
          <Waves size={26} weight="fill" className="text-cyan-300" />
          {t('app.name')}
        </a>
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100 backdrop-blur sm:inline">
            {t('app.demoNote')}
          </span>
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur transition-colors hover:bg-white/25"
          >
            {t('app.langToggle')}
          </button>
        </div>
      </header>

      {/* zone nav dots */}
      <nav aria-label="Depth zones" className="fixed start-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-4 sm:flex">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollTo(item.id)}
            title={t(item.labelKey)}
            aria-label={t(item.labelKey)}
            aria-current={active === item.id ? 'true' : undefined}
            className={`group flex items-center gap-2 rounded-full transition-all ${
              active === item.id ? 'bg-white/20 px-3 py-2' : 'px-1 py-2 hover:bg-white/10'
            }`}
          >
            <span
              className={`block h-3 w-3 rounded-full transition-all ${
                active === item.id ? 'scale-125 bg-cyan-300' : 'bg-white/50 group-hover:bg-white'
              }`}
            />
            <span className={`text-xs font-bold whitespace-nowrap ${active === item.id ? 'text-white' : 'text-white/0 group-hover:text-white/80'}`}>
              {t(item.labelKey)}
            </span>
          </button>
        ))}
      </nav>

      {/* depth gauge */}
      <aside aria-label={t('gauge.label')} className="fixed end-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 rounded-3xl bg-black/30 px-3 py-4 backdrop-blur sm:flex">
        <span className="text-[11px] font-bold tracking-[0.2em] text-cyan-200 uppercase">{t('gauge.label')}</span>
        <span className="text-lg font-extrabold tabular-nums">{depth} M</span>
        <span className="text-xs text-blue-200">/ {MAX_DEPTH} M</span>
        <div className="relative h-44 w-2 rounded-full bg-white/20">
          <div
            className="absolute inset-x-0 top-0 rounded-full bg-gradient-to-b from-cyan-300 to-blue-500"
            style={{ height: `${progress * 100}%` }}
          />
          <span
            className="absolute -start-[7px] block h-4 w-4 rounded-full border-2 border-white bg-cyan-400 shadow-lg shadow-cyan-400/50"
            style={{ top: `calc(${progress * 100}% - 8px)` }}
          />
        </div>
        <span className="text-xs font-semibold text-blue-200">{t('gauge.maxDepth')}: {maxDepth} M</span>
        <span className="max-w-[110px] text-center text-xs font-semibold text-emerald-200">
          {t('gauge.creaturesSpotted')}: {spottedCount}/9
        </span>
      </aside>

      {/* descending submersible */}
      <div
        aria-hidden
        className="pointer-events-none fixed start-[12%] z-30 hidden md:block"
        style={{ top: `${6 + progress * 78}vh` }}
      >
        <Submersible />
      </div>

      {/* hero */}
      <section
        id="hero"
        ref={(el) => {
          sectionRefs.current['hero'] = el
        }}
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 text-center"
      >
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            aria-hidden
            className="bubble"
            style={{
              left: `${b.left}%`,
              width: b.size,
              height: b.size,
              animationDuration: `${b.dur}s`,
              animationDelay: `${b.delay}s`,
            }}
          />
        ))}
        <div className="reveal relative z-10">
          <p className="text-sm font-bold tracking-[0.3em] text-cyan-200 uppercase">{t('hero.eyebrow')}</p>
          <h1 className="mt-4 text-6xl font-extrabold tracking-tight drop-shadow-lg sm:text-8xl">{t('hero.title')}</h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-blue-100">{t('hero.subtitle')}</p>
          <button
            type="button"
            onClick={() => scrollTo('sunlight')}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-cyan-400 px-8 py-4 text-lg font-extrabold text-cyan-950 shadow-lg shadow-cyan-400/40 transition-transform hover:scale-105"
          >
            {t('hero.cta')}
            <ArrowDown size={22} weight="bold" />
          </button>
          <p className="mt-10 flex items-center justify-center gap-2 text-sm font-semibold text-blue-200">
            <ArrowDown size={16} className="bounce-down" />
            {t('hero.hint')}
          </p>
        </div>
      </section>

      {/* zones */}
      {zoneCard('sunlight', <SunlightScene />, <Sun size={24} weight="fill" className="text-amber-300" />)}
      {zoneCard('twilight', <TwilightScene />, <Moon size={24} weight="fill" className="text-indigo-300" />)}
      {zoneCard('midnight', <MidnightScene />, <Drop size={24} weight="fill" className="text-cyan-300" />)}

      {/* final: the deep */}
      <section
        id="deep"
        ref={(el) => {
          sectionRefs.current['deep'] = el
        }}
        className="relative flex min-h-screen flex-col items-center justify-center bg-black/40 px-5 py-24 text-center"
      >
        <div className="reveal mx-auto max-w-2xl">
          <Fish size={56} weight="fill" className="mx-auto text-cyan-300" />
          <h2 className="mt-4 text-4xl font-extrabold sm:text-5xl">{t('final.title')}</h2>
          <p className="mt-4 text-lg leading-relaxed text-blue-100">{t('final.subtitle')}</p>

          <div className="mt-8 rounded-3xl bg-white/10 p-6 text-start backdrop-blur">
            <h3 className="text-xl font-extrabold">{t('final.logTitle')}</h3>
            <dl className="mt-4 space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <dt className="font-semibold text-blue-100">{t('final.maxDepth')}</dt>
                <dd className="text-xl font-extrabold tabular-nums">{maxDepth} M</dd>
              </div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <dt className="font-semibold text-blue-100">{t('final.creatures')}</dt>
                <dd className="text-xl font-extrabold tabular-nums">{spottedCount} / 9</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-semibold text-blue-100">{t('final.time')}</dt>
                <dd className="text-xl font-extrabold tabular-nums">{fmtTime(elapsed)}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={resetLog}
              className="mt-5 rounded-full bg-white/15 px-5 py-2 text-sm font-bold transition-colors hover:bg-white/25"
            >
              {t('final.reset')}
            </button>
            {resetMsg && <p className="mt-3 text-sm font-semibold text-emerald-300">{t('final.resetDone')}</p>}
          </div>

          <button
            type="button"
            onClick={() => scrollTo('hero')}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-lg font-extrabold text-cyan-950 shadow-lg transition-transform hover:scale-105"
          >
            <ArrowUp size={22} weight="bold" />
            {t('final.resurface')}
          </button>
        </div>
      </section>

      <footer className="bg-black/50 px-5 py-6 text-center text-sm text-blue-200">
        {t('footer.note')}
      </footer>
    </div>
  )
}

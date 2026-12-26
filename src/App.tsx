import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { EXTERNAL_REL, isExternalHref, safeHref } from './lib/security'
import {
  applyTheme,
  resolveInitialTheme,
  type Theme,
} from './lib/theme'

function isHomePath(pathname: string) {
  const p = pathname.replace(/\/+$/, '') || '/'
  return p === '/' || p === '/index.html'
}

const PAGE_TITLE =
  'Gabe Mariscal — Technical Support Engineer & Systems Builder'

/* ═══════════════════════════════════════════
   Data
   ═══════════════════════════════════════════ */

type System = {
  name: string
  role: string
  desc: string
  url?: string
  image?: string
  imageAlt?: string
  tags: string[]
}

const systems: System[] = [
  {
    name: 'vox.chat',
    role: 'AI voice-agent platform',
    desc: 'AI voice-agent platform for service businesses. I handle interactive demos, customer onboarding, call and integration troubleshooting, and post-launch support.',
    url: 'https://vox.chat',
    image: '/projects/vox-chat.png',
    imageAlt: 'vox.chat homepage showing AI phone, receptionist, and review agents',
    tags: ['Voice AI', 'Onboarding', 'Support'],
  },
  {
    name: 'deposit.now',
    role: 'HTTP 402 funding rail',
    desc: 'HTTP 402 (x402) USDC agent funding rail on Base and Solana. Wallet funding, child provisioning, async forwarding receipts, and status tracking.',
    url: 'https://deposit.now',
    image: '/projects/deposit.png',
    imageAlt: 'deposit.now homepage for the x402 USDC funding rail',
    tags: ['API', 'x402', 'Payments'],
  },
  {
    name: 'x402dir.com',
    role: 'Full-stack directory',
    desc: 'x402 Facilitator Directory — a full-stack web app with real-time protocol data for comparing facilitators, fees, and chains.',
    url: 'https://x402dir.com',
    image: '/projects/x402dir.png',
    imageAlt: 'x402dir.com facilitator directory homepage',
    tags: ['Full stack', 'Real-time data', 'Web app'],
  },
  {
    name: 'Multi-Agent AI Operations & Media Automation',
    role: 'Internal operations system',
    desc: 'Coordinated multi-agent AI workflow routing and an automated xAI API plus ffmpeg media pipeline for operations and media production.',
    tags: ['Multi-agent', 'xAI API', 'ffmpeg'],
  },
]

const strengths = [
  {
    title: 'Root-cause troubleshooting',
    desc: 'Isolate the failing layer, reproduce the issue, and document the fix so the same ticket does not bounce back.',
  },
  {
    title: 'API and connectivity diagnostics',
    desc: 'Trace REST calls, auth, webhooks, and network paths until the break is identified and the customer is unblocked.',
  },
  {
    title: 'Onboarding and technical documentation',
    desc: 'Walk customers through setup, write clear runbooks, and leave support notes that the next engineer can use.',
  },
  {
    title: 'VoIP and MSP ticket resolution',
    desc: 'Commercial Allworx and Avaya voice work, plus ConnectWise ticket lifecycle from intake through close.',
  },
  {
    title: 'ERP and floor operations',
    desc: 'Daily Oracle JD Edwards use for workflows, inventory and order records, and bottleneck resolution on a production floor.',
  },
  {
    title: 'Full-stack AI and web systems',
    desc: 'Build, deploy, and support live TypeScript, React, Next.js, Node.js, and Cloudflare Worker applications.',
  },
]

const experience = [
  {
    title: 'Sterilizer Lead Operator',
    org: 'Sensient',
    dates: 'April 2023 – Present',
    location: 'Production floor',
    points: [
      'Lead production and warehouse floor workflows using Oracle JD Edwards (JDE) ERP every day.',
      'Maintain inventory and order records, and resolve bottlenecks that stall throughput.',
    ],
  },
  {
    title: 'Technical Support Engineer & Full-Stack Developer',
    org: 'Independent',
    dates: '2023 – Present',
    location: 'Remote',
    points: [
      'Build, deploy, and support live web, API, and voice applications.',
      'Stack includes TypeScript, React, Next.js, Node.js, REST APIs, Cloudflare Workers, Vercel, Git/GitHub, and CI/CD.',
    ],
  },
  {
    title: 'VoIP & Technical Support Technician',
    org: 'Wilson Technologies',
    dates: '2020 – 2021',
    location: 'Modesto, CA',
    points: [
      'Installed commercial Allworx and Avaya VoIP systems and diagnosed voice and network issues.',
      'Completed structured cabling and wrote customer documentation for handoff and support.',
    ],
  },
  {
    title: 'IT Support Technician',
    org: 'Adtech IT Solutions',
    dates: '2016 – 2017',
    location: 'Ceres, CA',
    points: [
      'Worked the ConnectWise ticket lifecycle for network, VoIP, workstation, and website issues.',
      'Supported hardware rollouts and day-to-day customer troubleshooting.',
    ],
  },
]

const stack = [
  'TypeScript',
  'React',
  'Next.js',
  'Node.js',
  'REST APIs',
  'Cloudflare Workers',
  'Vercel',
  'Git / GitHub',
  'CI/CD',
  'Oracle JD Edwards',
  'Allworx',
  'Avaya',
  'ConnectWise',
]

/* ═══════════════════════════════════════════
   Hooks
   ═══════════════════════════════════════════ */

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible')
          io.unobserve(el)
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )

    io.observe(el)
    return () => io.disconnect()
  }, [])

  return ref
}

function Reveal({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: 0 | 1 | 2 | 3 | 4
  as?: 'div' | 'section' | 'article' | 'li' | 'h2' | 'p' | 'span'
}) {
  const ref = useReveal<HTMLDivElement>()
  const delayClass = delay ? `reveal-delay-${delay}` : ''

  return (
    // @ts-expect-error polymorphic tag
    <Tag ref={ref} className={`reveal ${delayClass} ${className}`}>
      {children}
    </Tag>
  )
}

function useScrollProgress() {
  const [p, setP] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setP(h > 0 ? window.scrollY / h : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return p
}

/* ═══════════════════════════════════════════
   Icons
   ═══════════════════════════════════════════ */

function ArrowUpRight({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H7M17 7v10" />
    </svg>
  )
}

function SunIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3v1.5M12 19.5V21M4.22 4.22l1.06 1.06M18.72 18.72l1.06 1.06M3 12h1.5M19.5 12H21M4.22 19.78l1.06-1.06M18.72 5.28l1.06-1.06M16.5 12a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
      />
    </svg>
  )
}

function MoonIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 14.25A8.25 8.25 0 1110.5 3.75 6.75 6.75 0 0021 14.25z"
      />
    </svg>
  )
}

function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof document === 'undefined') return 'dark'
    return document.documentElement.classList.contains('light') ? 'light' : 'dark'
  })

  useEffect(() => {
    const initial = resolveInitialTheme()
    applyTheme(initial)
    setTheme(initial)

    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', initial === 'dark' ? '#08080a' : '#f6f4ef')
  }, [])

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark'
      applyTheme(next)
      const meta = document.querySelector('meta[name="theme-color"]')
      if (meta) meta.setAttribute('content', next === 'dark' ? '#08080a' : '#f6f4ef')
      return next
    })
  }, [])

  return { theme, toggle }
}

function ThemeToggle({
  theme,
  onToggle,
  className = '',
}: {
  theme: Theme
  onToggle: () => void
  className?: string
}) {
  const isDark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`theme-toggle ${className}`}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}

function SafeLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  const safe = safeHref(href)
  const external = isExternalHref(safe)

  return (
    <a
      href={safe}
      target={external ? '_blank' : undefined}
      rel={external ? EXTERNAL_REL : undefined}
      className={className}
    >
      {children}
    </a>
  )
}

/* ═══════════════════════════════════════════
   Nav
   ═══════════════════════════════════════════ */

const navLinks = [
  { href: '/#strengths', label: 'Strengths' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#systems', label: 'Systems' },
  { href: '/#contact', label: 'Contact' },
]

function Nav({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || open
            ? 'bg-background/90 backdrop-blur-xl border-b border-border'
            : 'bg-background/70 backdrop-blur-md border-b border-transparent'
        }`}
      >
        <div className="site-wrap h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            className="font-semibold text-sm tracking-tight text-foreground"
            onClick={() => setOpen(false)}
          >
            Gabe Mariscal
          </a>

          <nav className="hidden md:flex items-center gap-7 text-[13px] text-muted-foreground" aria-label="Primary">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="hover:text-foreground transition-colors duration-200"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <span className="inline-flex items-center gap-2 text-[12px] font-mono text-muted-foreground border border-border rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary pulse-dot" />
              Open to full-time roles
            </span>
            <a
              href="/#contact"
              className="text-[13px] font-medium bg-primary text-primary-foreground rounded-full px-4 py-2 hover:brightness-110 transition-all duration-200"
            >
              Contact
            </a>
          </div>

          <div className="flex md:hidden items-center gap-1">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="p-2 -mr-2 text-foreground"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
                {open ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-40 md:hidden bg-background transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex flex-col justify-center h-full px-8 pt-20 pb-12">
          <nav className="space-y-3" aria-label="Mobile">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block text-3xl font-semibold tracking-tight text-foreground hover:text-primary transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <p className="mt-10 inline-flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-primary pulse-dot" />
            Open to full-time remote U.S. roles
          </p>
        </div>
      </div>
    </>
  )
}

/* ═══════════════════════════════════════════
   Hero
   ═══════════════════════════════════════════ */

function Hero() {
  return (
    <section className="relative overflow-x-clip border-b border-border">
      <div className="hero-grid absolute inset-0" aria-hidden />
      <div className="relative z-10 site-wrap pt-28 sm:pt-32 pb-12 sm:pb-16">
        <p className="hero-rise hero-rise-1 font-mono text-[11px] sm:text-xs tracking-[0.18em] uppercase text-primary mb-5">
          Technical Support Engineer & Systems Builder
        </p>

        <h1 className="hero-rise hero-rise-2 hero-name text-foreground">
          Gabe Mariscal
        </h1>

        <p className="hero-rise hero-rise-2 mt-4 text-sm sm:text-base text-muted-foreground">
          Turlock, CA · Remote · Pacific Time
        </p>

        <p className="hero-rise hero-rise-3 mt-6 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
          I troubleshoot production issues to root cause, support customers through
          onboarding and documentation, and build the web, API, and voice systems I
          operate. Seeking full-time remote U.S. Technical Support Engineer and ERP,
          logistics, or operations software support roles.
        </p>

        <div className="hero-rise hero-rise-4 mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
          <a
            href="#experience"
            className="inline-flex items-center gap-2 bg-foreground text-background font-medium text-sm rounded-full px-5 py-3 hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
          >
            View experience
          </a>
          <a
            href="#systems"
            className="inline-flex items-center gap-2 border border-border text-foreground font-medium text-sm rounded-full px-5 py-3 hover:border-primary/50 transition-colors duration-200"
          >
            Live systems
          </a>
          <a
            href={safeHref('mailto:contact@gabemariscal.com')}
            className="link-underline text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 py-1"
          >
            contact@gabemariscal.com
          </a>
        </div>

        <dl className="hero-rise hero-rise-4 mt-10 grid sm:grid-cols-3 gap-4">
          {[
            { k: 'Support', v: 'VoIP, MSP tickets, customer onboarding' },
            { k: 'Operations', v: 'Oracle JD Edwards on the production floor' },
            { k: 'Systems', v: 'Live web, API, and voice applications' },
          ].map((item) => (
            <div key={item.k} className="rounded-2xl border border-border bg-card/70 px-4 py-4">
              <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                {item.k}
              </dt>
              <dd className="mt-2 text-sm text-foreground/90 leading-relaxed">{item.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   Strengths
   ═══════════════════════════════════════════ */

function Strengths() {
  return (
    <section id="strengths" className="py-20 sm:py-24">
      <div className="site-wrap">
        <Reveal>
          <p className="section-kicker">Strengths</p>
        </Reveal>
        <Reveal delay={1}>
          <h2 className="section-title">What I bring to a support team</h2>
        </Reveal>
        <Reveal delay={2}>
          <p className="section-lead">
            Hands-on troubleshooting, customer communication, and the systems knowledge
            to support ERP, logistics, and operations software.
          </p>
        </Reveal>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {strengths.map((item, i) => (
            <Reveal
              key={item.title}
              delay={(i % 3) as 0 | 1 | 2}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <h3 className="text-lg font-semibold tracking-tight mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   Experience
   ═══════════════════════════════════════════ */

function Experience() {
  return (
    <section id="experience" className="py-20 sm:py-24 border-t border-border">
      <div className="site-wrap">
        <Reveal>
          <p className="section-kicker">Experience</p>
        </Reveal>
        <Reveal delay={1}>
          <h2 className="section-title">A scannable record of support and operations work</h2>
        </Reveal>
        <Reveal delay={2}>
          <p className="section-lead">
            Current floor leadership with Oracle JD Edwards, independent technical
            support and full-stack delivery, and earlier VoIP and MSP ticket work.
          </p>
        </Reveal>

        <ol className="mt-12 space-y-0">
          {experience.map((job, i) => (
            <Reveal
              as="li"
              key={`${job.org}-${job.title}`}
              delay={(Math.min(i, 3) as 0 | 1 | 2 | 3)}
              className="timeline-item"
            >
              <div className="timeline-marker" aria-hidden />
              <div className="timeline-card">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <h3 className="text-lg sm:text-xl font-semibold tracking-tight">
                    {job.title}
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground shrink-0">
                    {job.dates}
                  </p>
                </div>
                <p className="mt-1 text-sm text-primary">
                  {job.org}
                  <span className="text-muted-foreground"> · {job.location}</span>
                </p>
                <ul className="mt-4 space-y-2">
                  {job.points.map((point) => (
                    <li key={point} className="text-sm text-muted-foreground leading-relaxed pl-4 relative before:absolute before:left-0 before:top-[0.55em] before:w-1.5 before:h-1.5 before:rounded-full before:bg-primary/70">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={2} className="mt-8 rounded-2xl border border-border bg-card px-5 py-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary mb-2">
            Background
          </p>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            U.S. Army leadership experience: clear communication, accountability, and
            follow-through under pressure.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   Systems
   ═══════════════════════════════════════════ */

function SystemCard({ system }: { system: System }) {
  const media = system.image ? (
    <img
      src={system.image}
      alt={system.imageAlt ?? `${system.name} preview`}
      className="w-full h-full object-cover object-top"
      width={1024}
      height={537}
      loading="lazy"
    />
  ) : (
    <div className="system-fallback">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
        Internal system
      </p>
      <p className="mt-3 text-lg font-semibold tracking-tight">Workflow routing and media pipeline</p>
    </div>
  )

  const body = (
    <>
      <div className="system-media">{media}</div>
      <div className="p-5 sm:p-6 flex flex-col flex-1">
        <div className="flex flex-wrap gap-2 mb-3">
          {system.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono text-[10px] uppercase tracking-wider rounded-full border border-border px-2.5 py-1 text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
        <h3 className="text-xl font-semibold tracking-tight">{system.name}</h3>
        <p className="mt-1 text-sm text-primary">{system.role}</p>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed flex-1">
          {system.desc}
        </p>
        {system.url ? (
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-foreground">
            Visit {system.name}
            <ArrowUpRight className="w-4 h-4" />
          </span>
        ) : (
          <span className="mt-5 text-sm text-muted-foreground">
            Built and operated as an internal workflow
          </span>
        )}
      </div>
    </>
  )

  if (system.url) {
    return (
      <SafeLink
        href={system.url}
        className="system-card group"
      >
        {body}
      </SafeLink>
    )
  }

  return <article className="system-card">{body}</article>
}

function Systems() {
  return (
    <section id="systems" className="py-20 sm:py-24 border-t border-border">
      <div className="site-wrap">
        <Reveal>
          <p className="section-kicker">Live systems</p>
        </Reveal>
        <Reveal delay={1}>
          <h2 className="section-title">Technical systems I build and support</h2>
        </Reveal>
        <Reveal delay={2}>
          <p className="section-lead">
            Active products and internal workflows. Each one involves deployment,
            customer or operator support, and ongoing troubleshooting.
          </p>
        </Reveal>

        <div className="mt-10 grid md:grid-cols-2 gap-5">
          {systems.map((system, i) => (
            <Reveal key={system.name} delay={(i % 2) as 0 | 1}>
              <SystemCard system={system} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   About
   ═══════════════════════════════════════════ */

function About() {
  return (
    <section id="about" className="py-20 sm:py-24 border-t border-border">
      <div className="site-wrap">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="section-kicker">About</p>
            </Reveal>
            <Reveal delay={1}>
              <h2 className="section-title">Support engineer who can also build the system</h2>
            </Reveal>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <Reveal delay={1}>
              <p className="text-base sm:text-lg text-foreground/90 leading-relaxed">
                Gabe Mariscal is a Technical Support Engineer and systems builder in
                Turlock, California, available for remote work on Pacific Time.
              </p>
            </Reveal>
            <Reveal delay={2}>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Day to day, that means diagnosing issues, explaining the fix in plain
                language, and keeping records accurate in systems such as Oracle JD
                Edwards. Independently, he builds and supports live web, API, and voice
                applications used by real customers.
              </p>
            </Reveal>
            <Reveal delay={3}>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                The combination is useful on support teams that need someone who can
                reproduce a bug, read an API response, write the ticket notes, and stay
                with the customer until the issue is closed.
              </p>
            </Reveal>

            <Reveal delay={4}>
              <div className="pt-4">
                <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-muted-foreground mb-3">
                  Tools and platforms
                </p>
                <div className="flex flex-wrap gap-2">
                  {stack.map((item) => (
                    <span
                      key={item}
                      className="px-3 py-1.5 rounded-full text-xs sm:text-sm border border-border text-muted-foreground"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   Contact
   ═══════════════════════════════════════════ */

function Contact() {
  return (
    <section id="contact" className="py-20 sm:py-24 border-t border-border">
      <div className="site-wrap">
        <p className="section-kicker">Contact</p>
        <h2 className="section-title max-w-3xl">
          Hiring for technical support or operations software?
        </h2>
        <p className="section-lead">
          I am seeking full-time remote U.S. Technical Support Engineer and ERP,
          logistics, or operations software support roles. Email is the fastest way
          to reach me.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
          <a
            href={safeHref('mailto:contact@gabemariscal.com')}
            className="group inline-flex items-center gap-3 bg-primary text-primary-foreground font-semibold text-sm sm:text-base rounded-full pl-6 pr-5 py-3.5 hover:brightness-110 transition-all duration-200"
          >
            contact@gabemariscal.com
            <span className="w-8 h-8 rounded-full bg-primary-foreground/15 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </a>
          <div className="flex flex-wrap items-center gap-5 text-sm">
            <SafeLink
              href="https://github.com/betrnames"
              className="link-underline inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              GitHub
              <ArrowUpRight className="w-4 h-4" />
            </SafeLink>
            <SafeLink
              href="https://www.linkedin.com/in/gabe-mariscal"
              className="link-underline inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              LinkedIn
              <ArrowUpRight className="w-4 h-4" />
            </SafeLink>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   Footer
   ═══════════════════════════════════════════ */

function Footer() {
  const year = new Date().getFullYear()

  const scrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <footer className="border-t border-border py-8">
      <div className="site-wrap flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-semibold text-sm tracking-tight">Gabe Mariscal</p>
          <p className="text-xs font-mono text-muted-foreground mt-1">
            &copy; {year} · Turlock, CA · Remote, Pacific Time
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-mono text-muted-foreground">
          <a href="/" className="hover:text-foreground transition-colors">
            Home
          </a>
          <a href="/#experience" className="hover:text-foreground transition-colors">
            Experience
          </a>
          <a href="/#systems" className="hover:text-foreground transition-colors">
            Systems
          </a>
          <a href="/llms.txt" className="hover:text-foreground transition-colors">
            llms.txt
          </a>
          <SafeLink
            href="https://www.linkedin.com/in/gabe-mariscal"
            className="hover:text-foreground transition-colors"
          >
            LinkedIn
          </SafeLink>
          <a
            href={safeHref('mailto:contact@gabemariscal.com')}
            className="hover:text-foreground transition-colors"
          >
            Email
          </a>
          <button
            type="button"
            onClick={scrollTop}
            className="hover:text-primary transition-colors inline-flex items-center gap-1.5"
          >
            Top
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  )
}

/* ═══════════════════════════════════════════
   404
   ═══════════════════════════════════════════ */

function NotFound({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  useEffect(() => {
    document.title = '404 — Page not found | Gabe Mariscal'
  }, [])

  return (
    <div className="min-h-screen transition-colors duration-300 flex flex-col">
      <Nav theme={theme} onToggleTheme={onToggleTheme} />
      <main id="main" className="relative flex-1 flex flex-col justify-center overflow-x-clip">
        <div className="hero-grid absolute inset-0" aria-hidden />
        <div className="relative z-10 site-wrap py-28">
          <p className="section-kicker">Error 404</p>
          <h1 className="hero-name text-foreground">Page not found</h1>
          <p className="mt-6 max-w-md text-base sm:text-lg text-muted-foreground leading-relaxed">
            This page does not exist, or it moved. Return to the homepage to review
            experience, live systems, and contact details.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="/"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-medium text-sm rounded-full px-5 py-3 hover:brightness-110 transition-all duration-200"
            >
              Back to homepage
            </a>
            <a
              href="/#experience"
              className="link-underline text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 py-1"
            >
              View experience
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

/* ═══════════════════════════════════════════
   App shell
   ═══════════════════════════════════════════ */

function HomePage({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const progress = useScrollProgress()

  useEffect(() => {
    document.title = PAGE_TITLE
  }, [])

  useEffect(() => {
    const hash = window.location.hash
    if (!hash || hash.length < 2) return
    const id = hash.slice(1)
    const el = document.getElementById(id)
    if (el) {
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }, [])

  return (
    <div className="min-h-screen transition-colors duration-300">
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />
      <Nav theme={theme} onToggleTheme={onToggleTheme} />
      <main id="main">
        <Hero />
        <Strengths />
        <Experience />
        <Systems />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  const { theme, toggle } = useTheme()
  const [path] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  )

  if (!isHomePath(path)) {
    return <NotFound theme={theme} onToggleTheme={toggle} />
  }

  return <HomePage theme={theme} onToggleTheme={toggle} />
}

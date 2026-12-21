import { useState, useRef, lazy, Suspense, useEffect } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import useNativeScroll, { useMedia } from './hooks/useLenis'
import Hero from './components/Hero'
import BentoGrid from './components/BentoGrid'
import Projects from './components/Projects'
import { Journey, CertificationsSection } from './components/DetailedSections'
import JarvisBot from './components/JarvisBot'
import Footer from './components/Footer'
import FloatingSkills from './components/FloatingSkills'
import { socials } from './profile'
const Cursor = lazy(() => import('./components/Cursor'))

const links = {
  journey: 'Journey',
  projects: 'Projects',
  skills: 'Skills',
  credentials: 'Credentials',
  studio: 'Studio',
}

function Header() {
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const [current, setCurrent] = useState('')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id)
      },
      { rootMargin: '-15% 0px -55%' },
    )
    document.querySelectorAll('main > section, footer').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false)
          trigger.current.focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <a
        className="brand"
        href="#intro"
        aria-label="Karthik Vana, back to top"
        onClick={() => setOpen(false)}
      >
        <svg width="47" height="34" viewBox="0 0 48 34" aria-hidden="true">
          <path
            fill="currentColor"
            d="M0 2h6v13L18 2h8L12 17l13 15h-8L6 19v13H0zM22 2h7l6 19L41 2h7L38 32h-6z"
          />
        </svg>
        <i />
      </a>
      <button
        className="hamburger"
        aria-controls="nav"
        aria-expanded={open}
        ref={trigger}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />} Menu
      </button>
      <nav id="nav" className={open ? 'open' : ''} aria-label="Portfolio">
        {Object.entries(links).map(([key, title]) => (
          <a
            key={key}
            href={'#' + key}
            aria-current={current === key ? 'location' : undefined}
            onClick={() => setOpen(false)}
          >
            {title}
          </a>
        ))}
        <a className="mobile-link" href={socials.LinkedIn} target="_blank" rel="noreferrer">
          LinkedIn ↗
        </a>
      </nav>
      <a className="contact-link" href="#contact" onClick={() => setOpen(false)}>
        Get in touch <ArrowUpRight size={17} />
      </a>
    </header>
  )
}

export default function App() {
  useNativeScroll()
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const fine = useMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)')
  return (
    <>
      <a className="skip" href="#journey">
        Skip introduction
      </a>
      <Header />
      <main>
        <Hero reduced={reduced} />
        <Journey reduced={reduced} />
        <Projects />
        <FloatingSkills reduced={reduced} />
        <CertificationsSection reduced={reduced} />
        <BentoGrid reduced={reduced} />
      </main>
      <Footer />
      <JarvisBot reduced={reduced} />
      {fine && !reduced && (
        <Suspense fallback={null}>
          <Cursor />
        </Suspense>
      )}
    </>
  )
}

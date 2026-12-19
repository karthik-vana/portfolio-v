import { useEffect, useState } from 'react'
import Signal from './components/Signal'
import { Hero, Work, More } from './components/Work'
import { Profile, Contact } from './components/Profile'
import Icon from './components/Icon'
import Nova from './components/Nova'

function Nav() {
  const [open, toggle] = useState(false)
  useEffect(() => {
    const header = document.querySelector('header')
    function handleScroll() {
      header.classList.toggle('scrolled', window.scrollY > 32)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  return (
    <header
      className={open ? 'open' : ''}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          toggle(false)
          document.querySelector('.menu').focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
      }}
    >
      <a href="#home" aria-label="Karthik Vana home" onClick={() => toggle(false)}>
        <img src="/kv.svg" width="50" height="32" alt="" />
      </a>
      <button
        className="menu"
        aria-expanded={open}
        aria-controls="links"
        onClick={() => toggle(!open)}
        aria-label={open ? 'Close menu' : 'Open menu'}
      >
        <Icon name={open ? 'close' : 'menu'} size={25} />
      </button>
      <nav id="links" aria-label="Main">
        {['Work', 'Experience', 'Research', 'About'].map((s) => (
          <a href={'#' + s.toLowerCase()} key={s} onClick={() => toggle(false)}>
            {s}
          </a>
        ))}
      </nav>
      <a className="pill contact" href="#contact" onClick={() => toggle(false)}>
        Get in touch <Icon name="upRight" size={16} />
      </a>
    </header>
  )
}

export default function App() {
  return (
    <>
      <button
        className="skip"
        onClick={() => {
          window.location.hash = 'work'
          document.getElementById('work').focus({ preventScroll: true })
        }}
      >
        Skip to work
      </button>
      <Nav />
      <main>
        <div className="story">
          <Signal />
          <Hero />
          <Work />
        </div>
        <More />
        <Profile />
      </main>
      <Contact />
      <Nova />
    </>
  )
}

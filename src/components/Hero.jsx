import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { cv, socials, whatsapp } from '../profile'
import { useInView } from '../hooks/useLenis'

const limited = navigator.connection?.saveData
const probe = document.createElement('video')
const h264 = probe.canPlayType('video/mp4; codecs="avc1.4D401F"')
const vp9 = probe.canPlayType('video/webm; codecs="vp9"')
function source(index) {
  // Some WebKit builds report VP9 support but never deliver a decoded frame.
  if (!h264 && vp9) return '/media/intro-' + index + '.webm'
  if (limited || matchMedia('(max-width: 680px)').matches)
    return '/media/intro-' + index + '.mp4'
  return '/hero-video' + index + '.mp4'
}

export default function Hero({ reduced }) {
  const section = useRef(null),
    walk = useRef(null),
    portrait = useRef(null),
    steps = useRef(null)
  const visible = useInView(section)
  const [part, change] = useState(1)
  const [override, setOverride] = useState(null)
  const [muted, mute] = useState(true)
  const [warm, setWarm] = useState(false)
  const [failed, setFailed] = useState(false)
  const playing = override ?? (!reduced && !limited)
  const active = visible && playing && !failed
  const isWalk = part === 1

  function sync(video) {
    const track = steps.current
    if (!track || !isWalk || muted || !active || video.paused || video.readyState < 2) return
    if (Math.abs(video.currentTime - track.currentTime) > 0.11)
      track.currentTime = video.currentTime
    if (track.paused)
      track.play().catch((e) => {
        if (e.name !== 'AbortError') mute(true)
      })
  }

  useEffect(() => {
    const first = walk.current,
      second = portrait.current,
      track = steps.current
    const video = isWalk ? first : second
    if (active) {
      video.play().catch((e) => {
        if (e.name !== 'AbortError') setOverride(false)
      })
    }
    return () => {
      video.pause()
      track.pause()
    }
  }, [isWalk, active])

  useEffect(() => {
    if (muted || !isWalk || !active) steps.current.pause()
    else {
      const track = steps.current
      track.currentTime = walk.current.currentTime
      if (!walk.current.paused)
        track.play().catch((e) => {
          if (e.name !== 'AbortError') mute(true)
        })
    }
  }, [muted, isWalk, active])

  useEffect(() => {
    const replay = () => {
      section.current.scrollIntoView()
      walk.current.currentTime = 0
      portrait.current.currentTime = 0
      steps.current.currentTime = 0
      change(1)
      setFailed(false)
      setOverride(true)
      mute(false)
    }
    window.addEventListener('replay-intro', replay)
    return () => window.removeEventListener('replay-intro', replay)
  }, [])
  const replay = () => window.dispatchEvent(new Event('replay-intro'))

  function fallback(video, n) {
    if (!video.src.includes('/media/intro-')) return setFailed(true)
    video.src = '/hero-video' + n + '.mp4'
    if (active && part === n) video.play().catch(() => setOverride(false))
  }

  return (
    <section className="hero" ref={section} id="intro" aria-label="Introduction">
      <div className={'film ' + (failed ? 'failed' : '')} aria-hidden="true">
        <video
          ref={walk}
          src={source(1)}
          poster="/media/intro.webp"
          playsInline
          muted
          preload={playing ? 'auto' : 'none'}
          className={isWalk ? 'shown' : ''}
          onPlaying={(e) => sync(e.currentTarget)}
          onSeeked={(e) => sync(e.currentTarget)}
          onWaiting={() => steps.current.pause()}
          onPause={() => steps.current.pause()}
          onTimeUpdate={(e) => {
            const v = e.currentTarget
            if (v.currentTime > 4 && !warm) setWarm(true)
            sync(v)
          }}
          onEnded={() => {
            steps.current.pause()
            steps.current.currentTime = 0
            change(2)
          }}
          onError={(e) => fallback(e.currentTarget, 1)}
        />
        <video
          ref={portrait}
          src={source(2)}
          playsInline
          loop
          muted
          preload={warm ? 'auto' : 'none'}
          className={isWalk ? '' : 'shown'}
          onError={(e) => fallback(e.currentTarget, 2)}
        />
      </div>
      <audio ref={steps} src="/footsteps.mp3" preload="none" loop />
      <div className="hero-copy">
        <div className="eyebrow">
          <i className="signal" /> AI/ML Engineer
        </div>
        <h1>
          Karthik
          <br />
          Vana<span>.</span>
        </h1>
        <p>
          From electrical circuits to AI systems.
          <br />I build models that see, predict and converse.
        </p>
        <div className="actions">
          <a className="pill" href="#projects">
            View projects <ArrowDownRight size={18} />
          </a>
          <a className="text-link" href={cv} download>
            Résumé <Download size={16} />
          </a>
        </div>
      </div>
      <div className="hero-social">
        <a href={socials.LinkedIn} target="_blank" rel="noreferrer">
          LinkedIn <ArrowUpRight size={15} />
        </a>
        <a href={whatsapp} target="_blank" rel="noreferrer">
          WhatsApp <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="film-controls">
        <button
          className="sound"
          onClick={() => {
            if (!isWalk) replay()
            else {
              mute(!muted)
              setOverride(true)
            }
          }}
          title={isWalk ? 'Walking footsteps' : 'Play intro with footsteps'}
        >
          {isWalk && !muted ? <Volume2 /> : <VolumeX />}{' '}
          <span>{!isWalk ? 'Replay with sound' : muted ? 'Sound off' : 'Sound on'}</span>
        </button>
        <button
          aria-label={playing ? 'Pause intro' : 'Play intro'}
          onClick={() => setOverride(!playing)}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <button aria-label="Replay intro" onClick={replay}>
          <RotateCcw />
        </button>
      </div>
      <a href="#journey" className="scroll-cue">
        <ArrowDown size={16} /> Scroll to explore
      </a>
    </section>
  )
}

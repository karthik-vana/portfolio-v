import { useRef, useState, useEffect } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { useInView } from '../hooks/useLenis'

const tools = {
  React: 'react.svg',
  Vite: 'vite.svg',
  Framer: 'framer_logo_icon_169149.webp',
  Spline: 'spline_logo.webp',
  Ollama: 'ollama-icon.webp',
  Groq: 'groq_logo.webp',
  'Hugging Face': 'huggingface-color.webp',
  Antigravity: 'antigravity.webp',
}
export default function BentoGrid({ reduced }) {
  const studio = useRef(null),
    film = useRef(null),
    audio = useRef(null)
  const visible = useInView(studio)
  const [music, setMusic] = useState(false)
  const [mute, setMute] = useState(true)
  const [stopped, stop] = useState(false)
  const [manual, setManual] = useState(false)
  const [wall, show] = useState(1)
  const [error, setError] = useState('')
  const autoplay = manual || (!reduced && !navigator.connection?.saveData)
  useEffect(() => {
    const v = film.current
    if (visible && !stopped && autoplay)
      v.play().catch((e) => {
        if (e.name !== 'AbortError') stop(true)
      })
    else v.pause()
    return () => v.pause()
  }, [visible, stopped, autoplay])
  useEffect(() => {
    if (!visible || stopped || !autoplay) return
    const t = setInterval(() => show((i) => (i % 7) + 1), 4200)
    return () => clearInterval(t)
  }, [visible, stopped, autoplay])
  function toggle() {
    setManual(true)
    stop(autoplay && !stopped)
  }
  return (
    <section className="studio dark" id="studio" ref={studio}>
      <div className="wrap">
        <div className="eyebrow">
          <b>07</b> Studio
        </div>
        <div className="row">
          <h2>
            Off the clock<span>.</span>
          </h2>
          <button className="text-link" onClick={toggle}>
            {autoplay && !stopped ? 'Pause gallery' : 'Play gallery'}
          </button>
        </div>
        <div className="mosaic">
          <img
            className="photo"
            loading="lazy"
            src="/mine_pic.webp"
            alt="Karthik outdoors at night"
          />
          <div className="wall">
            <img
              key={wall}
              loading="lazy"
              src={'/wall' + wall + '.webp'}
              alt={'Wallpaper ' + wall + ' of 7'}
            />
            <div className="row">
              <small>Wallpapers / 0{wall}</small>
              <button aria-label="Previous wallpaper" onClick={() => show(((wall + 5) % 7) + 1)}>
                <ArrowLeft />
              </button>
              <button aria-label="Next wallpaper" onClick={() => show((wall % 7) + 1)}>
                <ArrowRight />
              </button>
            </div>
          </div>
          <div className="music">
            <img loading="lazy" alt="" src="/songpic.webp" width="68" height="68" />
            <div>
              <strong>Best of Me</strong>
              <p>NEFFEX</p>
            </div>
            <audio
              src="/NEFFEX_-_Best_of_Me_(mp3.pm).mp3"
              preload="none"
              ref={audio}
              onPlay={() => setMusic(true)}
              onPause={() => setMusic(false)}
            />
            <button
              className="circle"
              aria-label={music ? 'Pause music' : 'Play music'}
              onClick={() =>
                music
                  ? audio.current.pause()
                  : audio.current.play().catch(() => setError('Music unavailable. Try again.'))
              }
            >
              {music ? <Pause /> : <Play />}
            </button>
            {music && <i className="equalizer" />}
          </div>
          <div className="tools">
            {Object.entries(tools).map(([tool, src]) => (
              <div key={tool}>
                <img loading="lazy" src={'/' + src} alt="" width="32" height="32" />
                {tool}
              </div>
            ))}
          </div>
          <div className="car">
            <video
              playsInline
              muted={mute}
              loop
              ref={film}
              src="/carchase.mp4"
              poster="/media/car.webp"
              preload="none"
              aria-label="Car chase clip"
            />
            <button
              className="circle"
              aria-label={mute ? 'Unmute car video' : 'Mute car video'}
              onClick={() => {
                setMute(!mute)
                setManual(true)
                stop(false)
              }}
            >
              {mute ? <VolumeX /> : <Volume2 />}
            </button>
          </div>
        </div>
        <p role="status">{error}</p>
      </div>
    </section>
  )
}

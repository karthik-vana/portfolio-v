import { useEffect, useState } from 'react'

// The historical import stays stable. The browser owns scrolling and restoration.
export default function useNativeScroll() {
  useEffect(() => {
    const root = document.documentElement
    let frame
    const update = () => {
      frame = 0
      root.classList.toggle('past-top', scrollY > 58)
      root.style.setProperty('--progress', scrollY / Math.max(1, root.scrollHeight - innerHeight))
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    addEventListener('scroll', request, { passive: true })
    const observer = new ResizeObserver(request)
    observer.observe(document.body)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      removeEventListener('scroll', request)
    }
  }, [])
}

export function useMedia(query) {
  const [matches, set] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const media = matchMedia(query)
    const change = () => set(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [query])
  return matches
}

export function useInView(ref, rootMargin = '0px') {
  const [seen, set] = useState(false)
  useEffect(() => {
    const el = ref.current
    let visible = false
    const update = () => set(visible && !document.hidden)
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        update()
      },
      { rootMargin },
    )
    io.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [ref, rootMargin])
  return seen
}

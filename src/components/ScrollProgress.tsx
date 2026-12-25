'use client'

import { useEffect, useRef, useState } from 'react'

export default function ScrollProgress() {
  const [progress, setProgress] = useState(0)
  const frame = useRef<number | null>(null)

  useEffect(() => {
    const update = () => {
      if (frame.current !== null) return

      frame.current = window.requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight
        const nextProgress = scrollable > 0 ? window.scrollY / scrollable : 0
        setProgress(nextProgress)
        document.documentElement.style.setProperty('--page-scroll-progress', `${nextProgress * 100}%`)
        frame.current = null
      })
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      if (frame.current !== null) window.cancelAnimationFrame(frame.current)
      document.documentElement.style.removeProperty('--page-scroll-progress')
    }
  }, [])

  return (
    <div className="scroll-progress" aria-hidden="true">
      <span style={{ transform: `scaleX(${progress})` }} />
    </div>
  )
}

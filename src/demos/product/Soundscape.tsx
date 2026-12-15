import { useEffect, useRef, useState } from 'react'

// 按下試聽才在裝置端合成一段短曲，不存取麥克風。
function chime(context: AudioContext, note: number, delay: number) {
  const start = context.currentTime + delay
  const oscillator = context.createOscillator()
  const envelope = context.createGain()
  oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12)
  envelope.gain.setValueAtTime(0, start)
  envelope.gain.linearRampToValueAtTime(.042, start + .09)
  envelope.gain.exponentialRampToValueAtTime(.0001, start + 3)
  oscillator.connect(envelope).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + 3)
}

export function Soundscape() {
  const audio = useRef<AudioContext | null>(null)
  const [playing, setPlaying] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => {
    if (!playing) return
    const context = audio.current!
    const end = () => setPlaying(false)
    const onHide = () => { if (document.hidden) end() }
    document.addEventListener('visibilitychange', onHide)
    const timer = window.setTimeout(end, 12000)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.clearTimeout(timer)
      void context.close()
      audio.current = null
    }
  }, [playing])

  function toggle() {
    if (playing) {
      setPlaying(false)
      return
    }
    try {
      const context = new AudioContext()
      audio.current = context
      const melody = [50, 57, 62, 66, 69, 76, 47, 54, 62, 66, 73, 69, 43, 50, 59, 62, 69, 66, 50]
      melody.forEach((note, index) => chime(context, note, index * .5))
      setPlaying(true)
    } catch {
      void audio.current?.close()
      setUnavailable(true)
    }
  }

  return (
    <button className="one-player" onClick={toggle} disabled={unavailable} aria-pressed={playing}>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        <path d={playing ? 'M3 3h10v10H3z' : 'M3 1.5 14 8 3 14.5Z'} />
      </svg>
      {unavailable ? '此裝置無法試聽' : playing ? '停止播放' : '試聽音景'}
      <span aria-hidden="true">
        {[5, 8, 14, 9, 18, 23, 11, 16, 7, 12, 5, 8, 4].map((height, i) =>
          <i key={i} style={{ height, animationDelay: i * -.13 + 's' }} />)}
      </span>
    </button>
  )
}

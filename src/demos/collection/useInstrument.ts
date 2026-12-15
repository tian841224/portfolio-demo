import { useEffect, useRef, useState } from 'react'

// 每個數字是相對中央 C 的半音數。同一拍可以同時發出多個音。
export function useInstrument() {
  const context = useRef<AudioContext | null>(null)
  const [failure, setFailure] = useState(false)
  useEffect(
    () => () => {
      void context.current?.close()
    },
    [],
  )

  function play(bars: number[][]) {
    if (!window.AudioContext) {
      setFailure(true)
      return
    }
    const audio = (context.current ??= new AudioContext())
    if (audio.state === 'suspended') void audio.resume().catch(() => setFailure(true))
    bars.forEach((chord, beat) =>
      chord.forEach((note, voice) => {
        const start = audio.currentTime + beat * 0.46 + voice * 0.013
        const oscillator = audio.createOscillator()
        const gain = audio.createGain()
        oscillator.type = 'triangle'
        oscillator.frequency.value = 261.626 * 2 ** (note / 12)
        gain.gain.setValueAtTime(0, start)
        gain.gain.linearRampToValueAtTime(0.16 / Math.sqrt(chord.length), start + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4)
        oscillator.connect(gain).connect(audio.destination)
        oscillator.start(start)
        oscillator.stop(start + 1.42)
      }),
    )
  }
  return { play, failure }
}

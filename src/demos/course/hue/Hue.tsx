import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react'
import '@fontsource-variable/manrope'
import Print from './Print'
import './hue.css'

const hues = Array.from({ length: 12 }, (_, i) => 15 + i * 30)
const lightness = Array.from({ length: 11 }, (_, i) => i * 10)
const hueColor = (angle: number) => `hsl(${angle} 93% ${angle === 225 ? 49 : 54}%)`
const lightColor = (light: number) => `hsl(245 77% ${light}%)`
const angleBetween = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b))
const lessons = [
  {
    title: '互補色',
    subtitle: 'Complementary',
    summary: '色環上相對的兩色放在一起，對比最鮮明。換一個輔色，觀察海報下半部的弧線。',
    target: '讓兩種色相相距 180°。',
    passes: (gap: number) => gap === 180,
    hint: '試試在第一個色票的位置往左或右數六格。',
    question: '想讓展覽海報的開幕日期更醒目，應該用哪一組色相？',
    answers: ['15° 與 45°', '15° 與 195°'],
    correct: 1,
    why: '15° 和 45° 是鄰近色。要突顯日期，試試色環的另一側。',
  },
  {
    title: '類似色',
    subtitle: 'Analogous',
    summary: '相鄰的色相能讓波紋柔和地交疊。試試看，哪兩個顏色最能延續曲線的律動？',
    target: '讓兩種色相只差 30°。',
    passes: (gap: number) => gap === 30,
    hint: '請選左右相鄰的色票，最左與最右也相鄰。',
    question: '想在同一系列的書封中保留相近的色調，你會選哪一組？',
    answers: ['345° 與 15°', '75° 與 255°'],
    correct: 0,
    why: '75° 和 255° 在色環上相對。別忘了 360° 會回到 0°。',
  },
  {
    title: '明度',
    subtitle: 'Lightness',
    summary: '固定同一種紫色，改變底色與文字的明暗。兩者的明度差越大，字形輪廓通常越容易辨認。',
    target: '讓底色與文字的明度差至少 60 個百分點。',
    passes: (gap: number) => gap >= 60,
    hint: '把一色調到接近白色，另一色調到接近黑色。',
    question: '保留明度 90% 的背景，哪種字色更容易辨認？',
    answers: ['明度 80%', '明度 20%'],
    correct: 1,
    why: '80% 與底色的明度僅差 10 個百分點，試試看更深的字色。',
  },
]

function initialWork() {
  return [[225, 15], [315, 15], [40, 80]].map(colors => ({ colors, completed: false }))
}

export default function Hue() {
  const [chapter, setChapter] = useState(0)
  const [work, setWork] = useState(initialWork)
  const [stage, setStage] = useState<'practice' | 'quiz' | 'result'>('practice')
  const [error, setError] = useState('')
  const lesson = lessons[chapter]
  const { colors } = work[chapter]
  const tonal = chapter === 2
  const scale = tonal ? lightness : hues
  const ink = tonal ? lightColor : hueColor
  const unit = tonal ? '%' : '°'
  const gap = tonal ? Math.abs(colors[0] - colors[1]) : angleBetween(colors[0], colors[1])
  const progress = work.filter(item => item.completed).length

  function open(index: number) {
    setChapter(index)
    setStage('practice')
    setError('')
  }

  function choose(channel: number, value: number) {
    const next = colors.map((color, i) => i === channel ? value : color)
    setWork(work.map((item, i) => i === chapter ? { ...item, colors: next } : item))
    setError('')
  }

  function assess() {
    if (!lesson.passes(gap)) {
      setError(lesson.hint)
      return
    }
    setError('')
    setStage('quiz')
  }

  function answer(index: number) {
    if (index !== lesson.correct) {
      setError(lesson.why)
      return
    }
    setError('')
    setStage('result')
    setWork(work.map((item, i) => i === chapter ? { ...item, completed: true } : item))
  }

  function reset() {
    open(0)
    setWork(initialWork())
  }

  const next = work.findIndex(item => !item.completed)
  return (
    <div className="hue-school">
      <header className="hue-top">
        <div className="hue-logo">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="20" fill="#fc4f17" />
            <path d="M20 0a20 20 0 1 1-20 20h20Z" fill="#1945ed" />
            <path d="M20 20h20a20 20 0 0 1-20 20Z" fill="#ffc223" />
          </svg>
          HUE<span>調色研究室</span>
        </div>
        <small>展示版</small>
        <div className="hue-progress" aria-live="polite">
          <span>學習進度</span>{progress} / 3
          <progress aria-label="完成課數" value={progress} max={3} />
        </div>
        <button onClick={reset} aria-label="重設課程"><RotateCcw size={16} /><span>重設</span></button>
      </header>
      <main className="hue-workspace">
        <nav aria-label="配色課程">
          {lessons.map((item, i) =>
            <button key={item.title} aria-current={i === chapter ? 'step' : undefined} onClick={() => open(i)}>
              <span>0{i + 1}</span>{item.title}
              {work[i].completed && <Check aria-label="已完成" size={15} />}
            </button>
          )}
        </nav>
        <div className="hue-wall">
          <Print lesson={chapter} a={ink(colors[0])} b={ink(colors[1])} />
        </div>
        <section className="hue-lesson">
          <header>
            <h1>{lesson.title}</h1>
            <span>{lesson.subtitle}</span>
          </header>
          {stage === 'practice' ? (
            <>
              <p>{lesson.summary}</p>
              {colors.map((value, channel) => {
                const label = tonal ? ['底色', '字色'][channel] : ['主色', '輔色'][channel]
                return (
                  <div className="hue-scale" key={channel} role="group" aria-label={label}>
                    <div><b>{label}</b><span>{value}{unit}</span></div>
                    <div className="hue-swatches">
                      {scale.map(sample =>
                        <button key={sample} style={{ background: ink(sample) }}
                          aria-label={label + ' ' + sample + unit}
                          title={sample + unit} aria-pressed={sample === value}
                          onClick={() => choose(channel, sample)} />
                      )}
                    </div>
                  </div>
                )
              })}
              <div className="hue-task">
                <strong>{lesson.target}</strong>
                <span aria-live="polite">{tonal ? `目前差 ${gap} 個百分點` : `目前相距 ${gap}°`}</span>
              </div>
              {error && <p className="hue-error" role="alert">{error}</p>}
              <button className="hue-cta" onClick={assess}>檢查配色<ArrowRight /></button>
            </>
          ) : stage === 'result' ? (
            <div className="hue-result">
              <Check size={52} />
              <h2>{progress === 3 ? '三堂課全部完成' : '答對了，這堂課完成了。'}</h2>
              <p>{lesson.question}　{lesson.answers[lesson.correct]}</p>
              <button className="hue-back" onClick={() => open(chapter)}><ArrowLeft size={16} />回到海報</button>
              {next < 0
                ? <button className="hue-cta" onClick={reset}>重新開始<RotateCcw /></button>
                : <button className="hue-cta" onClick={() => open(next)}>繼續學習　{lessons[next].title}<ArrowRight /></button>}
            </div>
          ) : (
            <div className="hue-quiz">
              <p><Check size={18} /> 配色正確，試試這一題。</p>
              <h2>{lesson.question}</h2>
              {lesson.answers.map((text, i) => (
                <button key={text} onClick={() => answer(i)}><span>{i ? 'B' : 'A'}</span>{text}<ArrowRight /></button>
              ))}
              {error && <p className="hue-error" role="alert">{error}</p>}
              <button className="hue-back" onClick={() => open(chapter)}><ArrowLeft size={16} />回到海報</button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

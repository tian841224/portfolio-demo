import { useDemoDialog } from '../shared.tsx'
import { Choices } from '../identity/shared.tsx'

export function Pick(props: Parameters<typeof Choices>[0]) {
  return <div><p className="ed-field">{props.label}</p><Choices {...props} /></div>
}

export function Range({ label, unit, min, max, value, onChange, step = 1 }: {
  label: string; unit: string; min: number; max: number; value: number; onChange: (n: number) => void; step?: number
}) {
  return (
    <label className="ed-range"><span>{label}</span><b>{value} {unit}</b>
      <input type="range" min={min} max={max} step={step} aria-label={label} value={value}
        onChange={event => onChange(event.target.valueAsNumber)} />
    </label>
  )
}

export function Counter({ label, max, value, onChange }: {
  label: string; max: number; value: number; onChange: (n: number) => void
}) {
  return (
    <div className="ed-counter">
      <button disabled={!value} aria-label={'減少' + label} onClick={() => onChange(value - 1)}>−</button>
      <span>{value}</span>
      <button disabled={value >= max} aria-label={'增加' + label} onClick={() => onChange(value + 1)}>＋</button>
    </div>
  )
}

export function Result({ label, value, message, submit = '查看明細', disabled = false }: {
  label: string; value: string; message: string; submit?: string; disabled?: boolean
}) {
  const { openDialog, dialogElement } = useDemoDialog('ed-submit', 'text-neutral-900')
  return (
    <>
      <div className="ed-result" role="status"><span>{label}</span><strong>{value}</strong></div>
      <button className="ed-submit" disabled={disabled} onClick={event => openDialog(event, message, '模擬結果')}>{submit} <span aria-hidden>↗</span></button>
      {dialogElement}
    </>
  )
}

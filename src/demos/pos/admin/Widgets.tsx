import type { ReactNode } from 'react'
import { Check, Download } from 'lucide-react'
import { download, toCsv } from './csv.ts'

export function Page({ title, note, actions, children }: { title: string, note: string, actions?: ReactNode, children: ReactNode }) {
  return <>
    <header className="adm-head op-heading"><div><h1>{title}</h1><p>{note}</p></div>{actions && <div className="op-actions">{actions}</div>}</header>
    <div className="op">{children}</div>
  </>
}
export function Panel({ title, actions, children, className = '' }: { title?: ReactNode, actions?: ReactNode, children: ReactNode, className?: string }) {
  return <section className={'adm-card ' + className}>
    {(title || actions) && <div className="op-panel-head"><h2>{title}</h2>{actions}</div>}{children}
  </section>
}
export function Switch({ value, toggle, label }: { value: boolean, toggle: (next: boolean) => void, label: string }) {
  return <button type="button" role="switch" aria-label={label} aria-checked={value} className="op-switch" onClick={() => toggle(!value)}><span/></button>
}
export function Chip({ color = 'gray', children }: { color?: 'green'|'orange'|'red'|'blue'|'gray', children: ReactNode }) {
  return <span className={'op-chip ' + color}>{color==='green' && <Check size={12}/>}{children}</span>
}
export function Csv({ name, rows }: {name: string, rows: (string|number)[][]}) {
  return <button className="op-btn" disabled={rows.length < 2} onClick={() => download(name+'.csv', toCsv(rows))}><Download size={15}/>{name}</button>
}
export function Summary({ data }: { data: [string,string|number][] }) {
  return <div className="op-summary">{data.map(([key,value]) => <div key={key}><span>{key}</span><b>{value}</b></div>)}</div>
}

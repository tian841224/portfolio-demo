import {
  excerpt,
  pageOf,
  projects,
  prompts,
  topic,
  topics,
  type Citation,
  type Project,
  type Quote,
  type Scope,
  type Topic,
} from './quotes'

export const storageKey = 'folio.procurement.2'
export const checks = [
  '確認品項與數量符合圖稿',
  '確認含稅金額及訂金',
  '確認交付日期與驗收期限',
  '確認保固與追加費用',
]
export const doubts = ['詢價待回覆', '與需求不符', '條款需補充'] as const
export type Status = '已核對' | (typeof doubts)[number]
export type Message = { question: string; scope: Scope }
export type Work = {
  scope: Scope
  messages: Message[]
  marks: Record<string, Status>
  checked: string[]
}
export type Desk = Record<Project, Work>
export type Panel = 'library' | 'questions' | 'reader' | 'compare'
export type Route = { view: Panel; quote: Quote; page: number; key?: Topic; from?: Panel }
export type Change = (patch: Partial<Work>) => void
export type Navigate = (view: Panel, quote?: Quote, page?: number, key?: Topic) => void
export const markId = (q: Quote, key: Topic) => q.code + '-' + key
export const pending = (s?: Status) => !!s && s !== '已核對'
export const allowed = (project: Project, scope: Scope) =>
  projects[project].docs.filter((q) => scope === 'all' || q.id === scope)
export const defaultWork = (): Work => ({
  scope: 'all',
  messages: [{ question: prompts[0], scope: 'all' }],
  marks: {},
  checked: [],
})
export const initialDesk = (): Desk => ({ signs: defaultWork(), print: defaultWork() })
export function markUpdate(work: Work, cite: Citation, status?: Status) {
  const marks = { ...work.marks }
  const id = markId(cite.quote, cite.key)
  if (status) marks[id] = status
  else delete marks[id]
  return { marks }
}

function checkWork(value: Work, project: Project) {
  const validScope = (x: string) => ['all', 'A', 'B'].includes(x)
  if (
    !validScope(value.scope) ||
    !Array.isArray(value.messages) ||
    !Array.isArray(value.checked) ||
    typeof value.marks !== 'object' ||
    !value.marks ||
    Array.isArray(value.marks)
  )
    return false
  const markIds = projects[project].docs.flatMap((q) => topics.map((k) => markId(q, k)))
  return (
    value.messages.every(
      (m) =>
        typeof m.question === 'string' &&
        m.question.trim() &&
        m.question.length <= 150 &&
        validScope(m.scope),
    ) &&
    value.checked.every((i) => checks.includes(i)) &&
    new Set(value.checked).size === value.checked.length &&
    Object.entries(value.marks).every(
      ([k, status]) => markIds.includes(k) && ['已核對', ...doubts].includes(status),
    )
  )
}
export function restore() {
  try {
    const data = sessionStorage.getItem(storageKey)
    if (!data) return { desk: initialDesk(), error: '' }
    const desk: Desk = JSON.parse(data)
    if (!checkWork(desk.signs, 'signs') || !checkWork(desk.print, 'print')) throw Error()
    return { desk, error: '' }
  } catch {
    return { desk: initialDesk(), error: '上次紀錄無法讀取，已載入原始範例。' }
  }
}
export function progress(work: Work, q: Quote) {
  const values = topics.map((key) => work.marks[markId(q, key)])
  return {
    checked: values.filter((s) => s === '已核對').length,
    flagged: values.filter(pending).length,
  }
}
export function report(project: Project, work: Work) {
  const p = projects[project]
  const docs = allowed(project, work.scope)
  const rows = [
    [p.name + '・' + p.subject, ...docs.flatMap((q) => [q.name + '（' + q.code + '）', '核對結果'])],
    ...topics.map((k) => [
      topic[k] + ' / 第 ' + pageOf(k) + ' 頁',
      ...docs.flatMap((q) => [excerpt(q, k), work.marks[markId(q, k)] || '待核對']),
    ]),
  ]
  if (work.scope === 'all')
    checks.forEach((c) =>
      rows.push([
        c,
        work.checked.includes(c) ? '已完成' : '尚未確認',
        ...Array<string>(rows[0].length - 2).fill(''),
      ]),
    )
  return (
    '\uFEFF' +
    rows
      .map((row) => row.map((value) => '"' + value.replaceAll('"', '""') + '"').join(','))
      .join('\r\n')
  )
}

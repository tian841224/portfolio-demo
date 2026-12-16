// 匯出檔案：加上 BOM，Excel 直接開啟繁體中文不會亂碼。
export function toCsv(rows: (string | number)[][]) {
  const cell = (value: string | number) => {
    const text = String(value)
    return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text
  }
  return '﻿' + rows.map(row => row.map(cell).join(',')).join('\r\n')
}

export function download(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

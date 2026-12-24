import { Component, type ReactNode } from 'react'

// 重新部署後的舊分頁或斷網時可能下載失敗。保留使用者手動重載的選擇。
export class ErrorBoundary extends Component<{ children: ReactNode; exit?: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="demo-recovery">
        <p role="alert">頁面載入失敗。</p>
        <div>
          <button type="button" onClick={() => window.location.reload()}>重新整理</button>
          {this.props.exit}
        </div>
      </main>
    )
  }
}

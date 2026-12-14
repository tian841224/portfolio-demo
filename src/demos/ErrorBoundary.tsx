import { Component, type ReactNode } from 'react'

// Demo 是分開下載的；重新部署後的舊分頁或斷網時下載會失敗，避免整頁空白
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="flex flex-col items-center gap-4 p-16 text-center">
        <p>頁面載入失敗。</p>
        <button type="button" className="cursor-pointer underline" onClick={() => window.location.reload()}>
          重新整理
        </button>
      </div>
    )
  }
}

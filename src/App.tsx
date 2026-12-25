import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, matchPath, useLocation } from 'react-router'
import { ErrorBoundary } from './demos/ErrorBoundary.tsx'
import { PortalPage } from './portal/PortalPage.tsx'
import { DemoOrigin, usePortalReturn } from './portal/usePortalReturn.ts'
import { demos, websiteTypes, type Demo } from './demos/registry.ts'
import './demo-recovery.css'

function typeOf(demo: Demo) {
  return websiteTypes.find(entry => entry.categories.includes(demo.category))!
}

function ReturnLink({ replace = false }: { replace?: boolean }) {
  const link = usePortalReturn()
  return <Link {...link} replace={replace}>← 返回展示中心</Link>
}

function DemoReturn() {
  return <div className="demo-return"><ReturnLink /></div>
}

// 作品還沒掛載時，也能依目錄來源找回原篩選與焦點。取代失敗的網址，避免按返回又遇到同一次失敗。
function ExitDemo({ demo }: { demo: Demo }) {
  return (
    <DemoOrigin.Provider value={{ id: demo.id, type: typeOf(demo).id }}>
      <ReturnLink replace />
    </DemoOrigin.Provider>
  )
}

function LoadingDemo({ demo }: { demo: Demo }) {
  const [delayed, show] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => show(true), 320)
    return () => window.clearTimeout(timer)
  }, [])

  if (!delayed) return null
  return (
    <main className="demo-recovery">
      <p role="status">正在載入 {demo.name}…</p>
      <ExitDemo demo={demo} />
    </main>
  )
}

// 等待作品載入完成，在作品本身的焦點及版面操作之前歸零。
// 同一作品變更查詢條件或 Suspense 再次顯示時，保留當前位置。
function DemoEntry() {
  const entered = useRef(false)
  useLayoutEffect(() => {
    if (entered.current) return
    entered.current = true
    document.documentElement.scrollTop = 0
  }, [])
  return null
}

function DemoPage({ demo }: { demo: Demo }) {
  const type = typeOf(demo)
  useLayoutEffect(() => {
    const original = document.title
    document.title = demo.name + ' ｜ ' + type.label
    return () => { document.title = original }
  }, [demo, type])
  return (
    <DemoOrigin.Provider value={{ id: demo.id, type: type.id }}>
      <DemoEntry />
      {!demo.path.startsWith('/demos/pos/') && <DemoReturn />}
      <demo.Page />
    </DemoOrigin.Provider>
  )
}

export function App() {
  const { pathname } = useLocation()
  const demo = useMemo(() => demos.find(entry => matchPath(entry.path, pathname)), [pathname])
  return (
    // 保持同一層 Suspense，從目錄選作品時讓舊畫面留到下載完成。
    <Suspense fallback={demo ? <LoadingDemo key={demo.id} demo={demo} /> : null}>
      <ErrorBoundary key={pathname} exit={demo && <ExitDemo demo={demo} />}>
        <Routes>
          <Route path="/" element={<PortalPage />} />
          <Route
            path="/demos/brand"
            element={
              <>
                <DemoReturn />
                <PortalPage />
              </>
            }
          />
          {demos.map(demo => (
            <Route key={demo.id} path={demo.path} element={<DemoPage demo={demo} />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ErrorBoundary>
    </Suspense>
  )
}

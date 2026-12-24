import { Suspense, useLayoutEffect } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router'
import { ErrorBoundary } from './demos/ErrorBoundary.tsx'
import { PortalPage } from './portal/PortalPage.tsx'
import { DemoOrigin, usePortalReturn } from './portal/usePortalReturn.ts'
import { demos, websiteTypes, type Demo } from './demos/registry.ts'

function DemoReturn() {
  const link = usePortalReturn()
  return (
    <div className="demo-return">
      <Link {...link}>← 返回展示中心</Link>
    </div>
  )
}

function DemoPage({ demo }: { demo: Demo }) {
  const type = websiteTypes.find(entry => entry.categories.includes(demo.category))!
  useLayoutEffect(() => {
    const original = document.title
    document.title = demo.name + ' ｜ ' + type.label
    return () => { document.title = original }
  }, [demo, type])
  return (
    <DemoOrigin.Provider value={{ id: demo.id, type: type.id }}>
      {!demo.path.startsWith('/demos/pos/') && <DemoReturn />}
      <demo.Page />
    </DemoOrigin.Provider>
  )
}

export function App() {
  const { pathname } = useLocation()
  return (
    // Suspense 要留在外層：它重建的話，下載 Demo 期間會變成空白畫面
    <Suspense fallback={null}>
      {/* 換頁時重置錯誤狀態，載入失敗後仍可回首頁 */}
      <ErrorBoundary key={pathname}>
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

import { Suspense } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router'
import { ErrorBoundary } from './demos/ErrorBoundary.tsx'
import { PortalPage } from './portal/PortalPage.tsx'
import { demos } from './demos/registry.ts'

function DemoReturn({ id }: { id?: string }) {
  const { state } = useLocation()
  const search = state?.portalSearch
  return (
    <div className="demo-return">
      <Link to={{ pathname: '/', search }} state={id && search !== undefined ? { focusDemo: id } : null}>
        ← 返回展示中心
      </Link>
    </div>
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
          {demos.map(({ id, path, Page }) => (
            <Route
              key={id}
              path={path}
              element={
                <>
                  {!path.startsWith('/demos/pos/') && <DemoReturn id={id} />}
                  <Page />
                </>
              }
            />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ErrorBoundary>
    </Suspense>
  )
}

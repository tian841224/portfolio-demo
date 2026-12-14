import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { ErrorBoundary } from './demos/ErrorBoundary.tsx'
import { BrandMenu } from './portal/BrandMenu.tsx'
import { PortalPage } from './portal/PortalPage.tsx'

// 各 Demo 分開載入，看首頁時不下載 Demo 的程式與動畫套件
const SalonPage = lazy(() => import('./demos/brand/SalonPage.tsx'))
const ProductPage = lazy(() => import('./demos/product/ProductPage.tsx'))

export function App() {
  const { pathname } = useLocation()
  return (
    // Suspense 要留在外層：它重建的話，下載 Demo 期間會變成空白畫面
    <Suspense fallback={null}>
      {/* 換頁時重置錯誤狀態，載入失敗後仍可回首頁 */}
      <ErrorBoundary key={pathname}>
        <Routes>
          <Route path="/" element={<PortalPage />} />
          <Route path="/demos/brand" element={<BrandMenu />} />
          <Route path="/demos/brand/salon" element={<SalonPage />} />
          <Route path="/demos/brand/product" element={<ProductPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ErrorBoundary>
    </Suspense>
  )
}

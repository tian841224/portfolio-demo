# studio.demo 作品集

純前端的展示網站，沒有後端，也不儲存任何資料。目前開放作品集首頁、美業形象網站與產品形象網站，其餘五個尚未實作。

## 指令

```bash
npm install
npm run dev      # 本機開發
npm test         # 測試
npm run build    # 型別檢查並輸出到 dist/
npm run preview  # 預覽 build 結果
```

## 結構

- `src/portal/`：作品集首頁、形象網站選單與卡片縮圖
- `src/demos/brand/`：美業形象網站（React Router 換頁、Motion 進場動畫）
- `src/demos/product/`：產品形象網站（虛構耳機「聆 One」）
- `scripts/render-product.mjs`：算出 `public/product/` 的產品圖，不需安裝套件；形象網站選單的產品卡片縮圖用 `node scripts/render-product.mjs public/product/thumb 360 3 hero-silver hero-night hero-sand`
- `src/demos/registry.ts`：Demo 清單，新增作品時在這裡加一筆並補上縮圖；開放體驗時填 `path`，並在 `src/App.tsx` 註冊同一個路由

`dist/` 可部署到任何靜態主機，支援子路徑。

## 搜尋引擎

`index.html` 設了 `noindex`，只要求搜尋引擎不收錄；網站仍是公開的，知道或猜到網址的人都能開啟。想被搜尋到就移除那一行。

## 部署

push 到 `main` 後，`.github/workflows/deploy.yml` 會跑測試、建置並部署到 GitHub Pages。

## 照片

`public/salon/` 的照片來自 [Unsplash](https://unsplash.com/license)（可免費商用）。圖庫不保證人像授權，客戶的正式網站請換成自己的照片。

- [hero](https://unsplash.com/photos/woman-with-blonde-hair-in-sunlight-XgyuNgZEjQ4)
- [intro](https://unsplash.com/photos/a-woman-cutting-another-womans-hair-with-scissors-V2HDOQTJh3o)
- [hair](https://unsplash.com/photos/person-wearing-black-top-W6cwaL7PMSw)
- [skin](https://unsplash.com/photos/woman-receiving-facial-mask-treatment-at-spa-Pe9IXUuC6QU)
- [body](https://unsplash.com/photos/person-with-hot-stones-at-spa-ZbzYDboN7fg)
- [band](https://images.unsplash.com/photo-1573461160327-b450ce3d8e7f)
- [room](https://images.unsplash.com/photo-1797119993453-26e226f67a91)
- [article-serum](https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c)

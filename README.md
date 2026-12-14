# studio.demo 作品集

純前端的展示網站，沒有後端，也不儲存任何資料。目前只有作品集首頁，五個 Demo 尚未實作。

## 指令

```bash
npm install
npm run dev      # 本機開發
npm test         # 測試
npm run build    # 型別檢查並輸出到 dist/
npm run preview  # 預覽 build 結果
```

## 結構

- `src/portal/`：作品集首頁與卡片縮圖
- `src/demos/registry.ts`：Demo 清單，新增作品時在這裡加一筆並補上縮圖

`dist/` 可部署到任何靜態主機，支援子路徑。

## 搜尋引擎

`index.html` 設了 `noindex`，只要求搜尋引擎不收錄；網站仍是公開的，知道或猜到網址的人都能開啟。想被搜尋到就移除那一行。

## 部署

push 到 `main` 後，`.github/workflows/deploy.yml` 會跑測試、建置並部署到 GitHub Pages。

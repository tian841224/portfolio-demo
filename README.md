# 互動式網站展示中心

純前端的網站設計體驗平台。訪客可以搜尋風格與功能、試用虛構品牌的網站、查看模擬操作結果。操作不會發送訂單、付款或聯絡店家。展示中心不需登入，不讀寫瀏覽器的本機儲存空間。搜尋及篩選條件會反映在網址的 # 後方。

## 目前進度

目前提供 39 個形象網站 Demo。先在「網站類型」選擇用途，再篩選細分主題、產業、風格、配色、版面和功能。手機版點「網站類型」展開目錄。可以搜尋「法式 美容」、「耳機 預購」、「爵士 座位」或「泡茶」。從 Demo 返回時會保留原本的篩選條件。

| 入口 | 可體驗內容 |
| --- | --- |
| `#/`、`#/?type=identity` | 形象網站目錄，可按美業、產品、企業、餐飲、旅宿、運動、醫療、花藝、汽車、藝文、旅遊和生活服務篩選 |
| `#/?type=shop` | 購物網站的規劃流程與版面方向，尚未開放體驗 |
| `#/demos/brand/salon` | 霧白 ATELIER 的主視覺輪播、療程詳情、團隊、文章與模擬聯絡 |
| `#/demos/brand/product` | 聆 One 的顏色、降噪模式、音景試聽、規格與模擬預購 |
| `#/demos/brand/sevra` | 汐序建築 SEVRA 的作品圖集、建築案例與模擬初談清單 |
| `#/demos/brand/brasa` | 炭室 BRASA 可切換套餐、選時段和人數，預覽訂位與總金額 |
| `#/demos/brand/luma` | 澄隅 LUMA 依入住人數限制房型，試算入住與退房日期及房價 |
| `#/demos/brand/pace` | 序速 PACE CLUB 可依程度挑課、查看集合點、選日期並預覽報名 |
| `#/demos/brand/aoba` | 青禾牙醫 Aoba 可選科別、查門診時段並模擬掛號 |
| `#/demos/brand/hanahi` | 枝日 Hanahi 可搭配花色、尺寸、卡片祝福和取花日 |
| `#/demos/brand/arc` | 弧線 ARC / GT 可比較車款、選擇據點與租期並試算租金 |

新增 30 款的[網址、互動功能與生成圖片清單](docs/collection.md)可依類別查閱。從目錄開啟這批作品後，按「返回展示中心」會捲回原本的作品。

目錄使用純白背景，作品保留品牌原色。原本的 `#/demos/brand` 連結會開啟同一份形象網站目錄。尚未開放的類型標示為「規劃中」，可查看預計流程與版面方向。

- [產品與開發計畫](docs/roadmap.md)列出原訂 12 個主題、60 款設計與額外的形象網站。下一步先做日系生活購物網站。
- [Demo 開發手冊](docs/demo-guide.md)說明如何加入新版本、共用功能、隔離示範資料，以及量產與驗收方式。

## 本機開發

使用與 CI 一致的 Node.js 24。在專案根目錄執行下列指令。

```bash
npm ci
npm run dev      # 本機開發
npm test         # 測試
npm run build    # 型別檢查並輸出到 dist/
npm run preview  # 預覽 build 結果
```

## 結構

- `src/portal/`：展示中心首頁、分類、搜尋、篩選與縮圖
- `src/demos/brand/`：美業形象網站（React Router 換頁、Motion 進場動畫）
- `src/demos/product/`：產品形象網站（虛構耳機「聆 One」）
- `src/demos/studio/`：企業形象網站（虛構建築事務所「汐序建築 SEVRA」）
- `src/demos/identity/` 收錄餐飲、旅宿、運動、醫療、花藝與汽車頁面，品牌識別、日曆與選擇元件共用。
- `src/demos/collection/` 收錄新增的 30 款形象網站，共用版型、選位、計時、試算及其他互動。對應的 `public/collection/` 僅含本次生成的 WebP 與縮圖。
- `scripts/render-product.mjs`：算出 `public/product/` 的產品圖，不需安裝套件。目錄封面採用各品牌的主視覺與情境照
- `src/demos/registry.ts`：Demo 清單，首頁與 `src/App.tsx` 從這裡取得可展示的版本及延遲載入路由

`dist/` 可部署到任何靜態主機，支援子路徑。

## 搜尋引擎

`index.html` 設了 `noindex`，只要求搜尋引擎不收錄；網站仍是公開的，知道或猜到網址的人都能開啟。想被搜尋到就移除那一行。

## 部署

push 到 `main` 後，`.github/workflows/deploy.yml` 會跑測試、建置並部署到 GitHub Pages。

## 展示素材與互動

- 霧白的形象照、空間與精華油照片（`public/atelier-*.webp`）為 AI 生成的情境示意。「滋養保濕修護」的精華油滴隨捲動落入瓶口，啟用減少動態效果時改用靜態畫面。手動切換主視覺，點擊護理卡片可查看示範時長與價格。位置地圖只在點擊時才載入 Google Maps。
- 聆 One 的棚拍、配戴與旋鈕特寫（`public/one-*.webp`）為參考專案耳機模型生成的示意圖。「重點一次看」的五張寫實生成圖位於 `public/product/highlights/`。細節切換與預購保留原有渲染圖，三種配色共用同一個選擇狀態。
- 「試聽音景」透過 Web Audio 在瀏覽器合成 12 秒旋律，點擊才播放，可手動停止。切換分頁或離開頁面時停止。降噪與通透按鈕呈現視覺與文字示意，無法控制實際耳機。
- 汐序建築的三個案例與模型照片（`public/sevra/`）皆為生成的情境示意。可用縮圖、鍵盤左右鍵或觸控滑動切換封面，從案例詳情選「洽詢相似計畫」會帶入空間類型。清單僅在畫面上顯示，關閉後清除。
- 沙龍使用 Noto Serif TC，耳機頁使用 Manrope，皆由 Fontsource 隨專案提供。各頁均支援系統減少動態效果偏好。

## 照片

[六個行業的照片來源](docs/identity-photos.md)列出使用的實景照片和授權。網站內容僅供體驗，頁面上的品牌、醫師、排程與價格均為模擬資料。

`public/salon/` 的照片來自 [Unsplash](https://unsplash.com/license) 與 [Pexels](https://www.pexels.com/license/)，用於示範服務情境。圖庫不保證人像授權，客戶的正式網站請換成自己的照片。

- [hero](https://unsplash.com/photos/woman-with-blonde-hair-in-sunlight-XgyuNgZEjQ4)
- [intro](https://unsplash.com/photos/a-woman-cutting-another-womans-hair-with-scissors-V2HDOQTJh3o)
- [hair](https://unsplash.com/photos/person-wearing-black-top-W6cwaL7PMSw)
- [skin](https://unsplash.com/photos/woman-receiving-facial-mask-treatment-at-spa-Pe9IXUuC6QU)
- [護膚清潔](https://www.pexels.com/photo/3985329/) 與 [美容師操作](https://www.pexels.com/photo/3985326/)
- [body](https://unsplash.com/photos/person-with-hot-stones-at-spa-ZbzYDboN7fg)
- [band](https://images.unsplash.com/photo-1573461160327-b450ce3d8e7f)
- [room](https://images.unsplash.com/photo-1797119993453-26e226f67a91)
- [article-serum](https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c)

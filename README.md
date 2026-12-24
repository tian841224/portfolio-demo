# 互動式網站展示中心

純前端的網站設計體驗平台。訪客可以按產業、風格與版面瀏覽品牌故事、服務、產品與作品。形象網站的地址與 .example 信箱是虛構資料，沒有送單、預約或聯絡表單。展示中心不需登入，不讀寫瀏覽器的本機儲存空間。搜尋及篩選條件會反映在網址的 # 後方。

## 目前進度

目前提供 23 個形象網站、8 個購物網站、4 套 POS 系統、2 套預約系統、2 套後台管理系統與 1 套線上課程，共 40 個 Demo。先在「網站類型」選擇用途，再篩選細分主題、產業、風格、配色、版面和展示內容。手機版可左右滑動網站類型，並從「進階篩選」選擇細分類型。可以搜尋「法式 美容」、「耳機 規格」、「爵士 樂團」或「茶藝」。從 Demo 返回時會保留原本的篩選條件。

首頁「精選作品」可直接體驗光序影院選位訂票與泊岸旅宿排房。點箭頭或在主圖上左右滑動切換作品，點主圖即可進入。使用鍵盤時，按 Tab 將焦點移到主圖，用左右方向鍵切換，再按 Enter 開啟作品。

| 入口 | 可體驗內容 |
| --- | --- |
| `#/`、`#/?type=identity` | 形象網站目錄，可按美業、產品、企業、餐飲、旅宿、運動、醫療、花藝、汽車、藝文、旅遊和生活服務篩選 |
| `#/?type=shop` | [八款購物網站](docs/shop.md)，可選購、模擬結帳、查詢與取消訂單 |
| `#/?type=shop&industry=女裝` | 晴日 MORI 雙色試穿、FRIDAY CLUB 快速選尺寸、序衣 SÉRIE 整套搭配 |
| `#/?type=pos` | POS 系統目錄，收錄餐廳、選物店、咖啡廳與自助點餐機 |
| `#/?type=booking` | 預約系統目錄，收錄 LUNE 髮藝與光序影院 |
| `#/?type=dashboard` | 後台管理目錄，可按產業篩選 |
| `#/demos/course/hue` | 調色研究室 HUE 的互補色、類似色與明度練習，包含即時海報及課後測驗 |
| `#/demos/dashboard/dispatch` | 渡線 Dispatch 的車隊地圖、物流派車、簽收與異常回報 |
| `#/demos/dashboard/tide` | 泊岸旅宿 TIDE 的排房日曆、入住退房與房務管理 |
| `#/demos/pos/cafe` | 日隅咖啡 hibi 的照片點餐、加料、內用外帶及暫存取單 |
| `#/demos/pos/restaurant` | 澄川 SUMI 的兩層桌位圖、開桌、分桌加點及結帳 |
| `#/demos/pos/retail` | OUTLINE 選物的條碼查詢、尺寸與庫存、銷售明細 |
| `#/demos/pos/salon` | LUNE 髮藝的設計師日程、現場開單與服務加購 |
| `#/demos/booking/frame` | 光序影院 FRAME 的電影場次、雙人選位、票價試算與電子票根 |
| `#/demos/pos/kiosk` | 日日堡 BUN DAY 的自助點餐、套餐、優惠及取餐號碼 |
| [澄川 POS 版面比較](POS-Layouts.html) | 在同一筆示範訂單上切換快捷點餐、訂單看板與分席結帳 |
| `#/demos/brand/salon` | 霧白 ATELIER 的護理項目、團隊、文章與店址 |
| `#/demos/brand/product` | 聆 One 的五張亮點圖、部件特寫、音景、規格與三款配色 |
| `#/demos/brand/sevra` | 汐序建築 SEVRA 的作品圖集、案例詳情、現場手記與設計流程 |
| `#/demos/brand/brasa` | 炭室 BRASA 的爐火故事、兩份當季菜單與餐茶搭配 |
| `#/demos/brand/luma` | 澄隅 LUMA 的改建故事、海岸客房與入住指南 |
| `#/demos/brand/aoba` | 青禾牙醫 Aoba 的診療項目、醫師、看診流程與初診須知 |
| `#/demos/brand/hanahi` | 枝日 Hanahi 的季節花束、花室故事與鮮花照顧 |

新增 30 款的[網址、展示內容與生成圖片清單](docs/collection.md)可依類別查閱。從目錄開啟這批作品後，按「返回展示中心」會捲回原本的作品。

目錄使用純白背景，作品保留品牌原色。原本的 `#/demos/brand` 連結會開啟同一份形象網站目錄。尚未開放的類型標示為「規劃中」，可查看預計流程與版面方向。

- [產品與開發計畫](docs/roadmap.md)列出原訂 12 個主題、60 款設計與額外的形象網站。
- [Demo 開發手冊](docs/demo-guide.md)說明如何加入新版本、共用功能、隔離示範資料，以及量產與驗收方式。

## 線上課程試用方式

在「線上課程」開啟**調色研究室 HUE**，點選兩排色票即可改變海報。按「檢查配色」檢驗結果，答對應用題後會記錄這次瀏覽的學習進度。課程參考 [Color Theory](https://github.com/leozhvng23/Color-Theory) 的互動教學與小測驗、[ColorMatchAI](https://github.com/Anjali-Ajesh/ColorMatchAI) 的即時配色預覽。三幅海報為本專案原創 SVG 構圖（`src/demos/course/hue/Print.tsx`），目錄縮圖截自課程畫面。

## 後台管理試用方式

**渡線 Dispatch** 模擬物流站的午後班。從清單或地圖點選「小島花所」，按「指派司機」查看車輛負載。派車後可按「確認送達」選擇簽收方式，或回報「無人應門」讓任務退回待派車。切換「司機」可看每人分配到的站點。右上角「重設」可還原所有任務。

地圖與任務清單的並列方式參考 [Fleetbase Fleet-Ops](https://github.com/fleetbase/fleetbase)，路線配色與站點標籤參考 [FleetOS](https://github.com/SumanKumar5/fleet-tracking-dashboard)。街道、河道與路線均為本專案原創 SVG（`src/demos/dashboard/dispatch/CityMap.tsx`），兩張目錄圖取自模擬畫面。所有地址及車輛位置都是示意資料，不使用定位服務。

**泊岸旅宿 TIDE** 以 10 月 7 日為示範營業日。點選 301 房當天空格，將退房日設為 10 月 10 日會看見訂房衝突，改成 10 月 9 日即可預訂。接著按「完成清掃」及「辦理入住」。如要體驗同日交房，請選 201 房的楊書妤，先替前一組旅客辦理退房，再回到「今日櫃檯」處理入住。

排房時間軸、查詢房況與建立預訂的操作參考 [ant-deshboard 旅館前台](https://github.com/srrobin/ant-deshboard)。畫面採用旅館帳冊的雙線分隔與房晚色帶。本專案使用 OpenAI 圖像工具原創生成虛構的海景旅宿照片（`src/demos/dashboard/tide/terrace.webp`），用於泊岸旅宿及首頁精選。日出波紋標誌為原創 SVG，兩張目錄圖取自模擬畫面。所有旅客與訂單皆為虛構資料。

## POS 與預約系統試用方式

從「網站類型」選「POS 系統」（澄川、OUTLINE、日隅咖啡、日日堡）或「預約系統」（LUNE、光序影院）。五款門市系統都有範例訂單，手機版由底部按鈕展開明細。每次操作僅在當前頁面有效，右上角可重設。

- **日隅咖啡 hibi** 參考 [Square 咖啡店](https://squareup.com/us/en/restaurants/coffee-shop) 的快速點單與 [iCHEF](https://www.ichefpos.com/zh-tw) 的圖像化加購。暖色照片搭配品項數量標記，選拿鐵後可換燕麥奶。客人還在考慮時可先暫存，取單時會保留當前未結訂單。
- **澄川 SUMI** 參考 [Square 餐廳 POS](https://squareup.com/us/en/point-of-sale/restaurants) 的平面圖與桌位管理。配色參考 [TouchBistro](https://www.touchbistro.com/restaurant-pos/) 的淺底深色桌位圖與 [Toast POS](https://pos.toasttab.com/products/point-of-sale) 的暖色點餐選項。米白底圖上的白色、琥珀色、炭灰色桌面分別表示空桌、已開桌與用餐中。朱紅外框與勾號標出目前操作的桌位。選 A02 開桌、加點後切到 A03，再切回 A02 核對餐點。每桌可分別結帳。
- **OUTLINE 選物** 參考 [Shopify POS 服飾門市](https://www.shopify.com/pos/clothing-shoes-store) 的款式、尺寸與條碼庫存。藍色側欄旁並排顯示銷售明細和商品清單。輸入模擬條碼 `470032` 並按 Enter 可加入 M 號工裝褲，`470013` 示範缺貨。庫存依尺寸扣除已售、暫存與目前訂單數量，未結帳的商品移除後會釋回。無須實體掃描器。
- **LUNE 髮藝** 參考 [Fresha](https://www.fresha.com/for-business) 的分欄日程表和預約色塊。選取時段即可加購服務或結帳。現場開單會依設計師與服務時長篩選空檔。
- **日日堡 BUN DAY** 參考 [Square Kiosk](https://squareup.com/us/en/hardware/kiosk) 的高對比操作畫面。可切換內用外帶、選套餐、加購、套用優惠並取得取餐號碼。

**光序影院 FRAME** 的影廳光線與電子票券流程參考 [Nexura Cinemas](https://github.com/chathunga2007/Nexura-Cinemas-Booking-System-Frontend)。切換日期或場次後，點選空位，或多按幾次「推薦雙人座」比較連座。改成優待票可立即查看差額。按「模擬訂票」產生電子票根，可取消回到選位。全程不扣款，票券無法入場。本專案使用 OpenAI 圖像工具原創生成虛構科幻電影《暮星之際》的劇照（`src/demos/booking/frame/orbit.webp`），用於光序影院及首頁精選。兩張目錄圖截自作品畫面。

### 門市後台

在收銀畫面點選「交易紀錄」旁的「後台管理」，也可從以下路徑直接進入營運總覽。五套後台沿用各店的配色，並依業態顯示不同指標。

| 門市 | 營運指標 | 直接進入後台 |
| --- | --- | --- |
| 澄川 SUMI | 來客數、熱銷餐點 | `#/demos/pos/restaurant?view=admin` |
| OUTLINE 選物 | 售出件數、熱銷商品 | `#/demos/pos/retail?view=admin` |
| 日隅咖啡 hibi | 飲品銷售、取餐叫號 | `#/demos/pos/cafe?view=admin` |
| 日日堡 BUN DAY | 套餐銷售、取餐叫號 | `#/demos/pos/kiosk?view=admin` |
| LUNE 髮藝 | 服務人次、熱門服務 | `#/demos/pos/salon?view=admin` |

- **營運總覽** 顯示今日營業額、結帳筆數、平均客單價與人力成本占比。營業額走勢可切換「今日」與「近 7 日」，分別對照昨日與前 7 日。付款方式顯示金額與占比，排行榜可依銷量或銷售額排序。在收銀畫面完成的結帳會即時計入。
- **報表與匯出**：銷售彙總（今日依時段、近 7 日）、結帳明細、品項銷售、庫存現況、進出貨紀錄，可預覽後下載 CSV（含 BOM，Excel 開啟不亂碼）。
- **進出貨**：庫存清單與安全量，登錄進貨、出貨、報廢，檢查數量不得超過現有庫存，低庫存可一鍵帶入建議補貨量。
- **店務設定**：稅別、服務費、收款方式、營業時間與人員角色權限。

後台使用虛構的示範資料。同一門市內切換收銀和後台會保留操作，重新整理後還原。

#### 門市營運與接單

[功能對照與試用流程](docs/pos-operations.md) 依 [iCHEF 台灣方案頁](https://www.ichefpos.com/zh-tw/pricing#20261203-new) 整理。澄川收銀畫面可直接進入接單、訂位和廚房。手機版後台點「全部」可展開選單。

可從 `#/demos/pos/restaurant?view=admin&tab=orders` 進入訂單中心。將 `orders` 改為 `menu`、`bookings`、`kitchen` 或 `bom` 即可查看線上菜單、訂位、廚房與配方。五套後台共用 `crm` 會員、`billing` 對帳、`staff` 打卡、`hq` 總部與 `devices` 設備串接。交易、推播與平台同步均僅在當前頁面模擬。

#### 預約、商品與權限

- 從 `#/demos/pos/salon?view=admin&tab=designers` 新增設計師、設定班別、排休與抽成。將 `designers` 改為 `calendar` 或 `services` 可查看預約清單或調整服務價格及時長。
- 從 `#/demos/pos/cafe?view=admin&tab=products` 調整日隅咖啡品項，或在日日堡收款後到 `#/demos/pos/kiosk?view=admin&tab=pickup` 完成備餐與叫號。
- 五套後台均提供 `settlement` 結算與 `access` 角色權限。可切換體驗身分，比較不同角色可操作的功能。正式服務須另接身分驗證與伺服器授權。

舊目錄連結 `#/?type=ordering` 會顯示 POS 系統。LUNE 保留原本的 `#/demos/pos/salon` 網址，返回展示中心時進入預約系統。

#### 後台設計參考

- [Collect UI 的管理介面](https://collectui.com/designs/admin-panel-ui-design-inspiration) 提供側欄、摘要卡片和圖表的版面參考。桌機版並排顯示營業額走勢與付款占比，手機版則將選單移到頂部。
- [iCHEF 營運分析](https://www.ichefpos.com/analytics-management) 和 [TouchBistro 報表](https://www.touchbistro.com/features/reporting-analytics/) 用於比較營收趨勢、各時段表現與品項排行的呈現方式。
- [Toast 營運報表](https://pos.toasttab.com/products/reporting) 與 [Square 餐廳 POS](https://squareup.com/us/en/point-of-sale/restaurants) 提供人力成本和銷售分析的參考。
- [iCHEF 成本與庫存管理](https://www.ichefpos.com/zh-tw/accounting-inventory-management) 和 [Lightspeed 零售分析](https://www.lightspeedhq.com/pos/retail/analytics/) 用於比較食材和商品的庫存資訊。示範版可從低庫存提醒直接帶入補貨品項與建議數量。

[配色參考及試用方式](docs/pos-colors.md)列出各套設計的參考畫面、實際配色與操作狀態。結帳時可試 95 折、9 折、8 折，折後應收金額四捨五入至新台幣整元。現金不足會顯示差額，可改金額再送出。信用卡按鈕只模擬收款。完成後可從「交易紀錄」重看收據，不連接金流、發票或庫存服務。

五套均為虛構品牌。35 張餐飲實拍照片及 3 張髮藝師示意照取自 Unsplash 和 Pexels，詳見[攝影參考與逐張出處](docs/pos-photos.md)。OUTLINE 的服飾配件圖集 `public/pos/retail.webp` 為本專案使用 OpenAI 圖像工具產生的示意圖。目錄縮圖以實際 Demo 畫面製作。操作圖示使用 [Lucide](https://lucide.dev/license)。

在澄川桌位頁選「比較三種版面」可另開比較頁。三個版面共用一筆獨立的 A03 範例訂單，參考 [Airレジ](https://airregi.jp/jp/function/order_input/) 的點餐鍵盤、[Odoo](https://www.odoo.com/app/point-of-sale-restaurant) 的出餐看板及 [Square](https://squareup.com/us/en/point-of-sale/restaurants) 的分席結帳。比較頁不改動原本的桌位訂單，重新整理後會還原範例。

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
- `src/demos/identity/` 收錄餐飲、旅宿、運動、醫療、花藝與汽車頁面，共用品牌識別和頁尾資訊。
- `src/demos/tea/` 收錄山澗茶席，使用獨立的直式導覽、滿版攝影、互動茶譜與沖泡指南。[茶品牌設計參考](docs/brand-references.md#山澗茶席的設計取捨)
- `src/demos/collection/` 收錄新增形象網站中的 29 款，按品牌設計首屏與閱讀順序（[同業參考與版面設計](docs/brand-references.md)），搭配品牌專文、專屬線稿、圖文介紹、主題指南和實用資訊。對應的 `public/collection/` 僅含本次生成的 WebP 與縮圖。
- `src/demos/shop/` 收錄五種商店首頁、商品規格、庫存、購物車、折扣、模擬付款與訂單流程。生成的圖片位於 `public/shop/`。
- `src/demos/pos/` 收錄五套 POS／點餐展示頁、澄川的版面比較頁，以及 `admin/` 後台（報表、匯出、進出貨、設定）。
- `src/features/pos.ts` 處理品項合併、折扣、庫存與收款驗證。
- `scripts/render-product.mjs`：算出 `public/product/` 的產品圖，不需安裝套件。目錄封面採用各品牌的主視覺與情境照
- `src/demos/registry.ts`：Demo 清單，首頁與 `src/App.tsx` 從這裡取得可展示的版本及延遲載入路由

`dist/` 可部署到任何靜態主機，支援子路徑。

## 搜尋引擎

`index.html` 設了 `noindex`，只要求搜尋引擎不收錄；網站仍是公開的，知道或猜到網址的人都能開啟。想被搜尋到就移除那一行。

## 部署

push 到 `main` 後，`.github/workflows/deploy.yml` 會跑測試、建置並部署到 GitHub Pages。

## 展示素材與互動

- 購物網站各有六款商品，主圖、產品照與細節照全由 AI 生成。可用 `DEMO10` 體驗九折、選測試卡模擬拒付，再改用其他方式完成結帳。示範資料存在各店當次瀏覽的記憶體，重設或離開即清除。
- 霧白的形象照、空間與精華油照片（`public/atelier-*.webp`）為 AI 生成的情境示意。「滋養保濕修護」的精華油滴隨捲動落入瓶口，啟用減少動態效果時改用靜態畫面。手動切換主視覺，點擊護理卡片可查看示範時長與價格。位置地圖只在點擊時才載入 Google Maps。
- 聆 One 的棚拍、配戴與旋鈕特寫（`public/one-*.webp`）為參考專案耳機模型生成的示意圖。「重點一次看」的五張寫實生成圖位於 `public/product/highlights/`。可展開部件說明與特寫，三款配色以原有渲染圖並列展示。
- 「試聽音景」透過 Web Audio 在瀏覽器合成 12 秒旋律，點擊才播放，可手動停止。切換分頁或離開頁面時停止。降噪與通透模式以文字說明。
- 汐序建築的三個案例與模型照片（`public/sevra/`）皆為生成的情境示意。可用縮圖、鍵盤左右鍵或觸控滑動切換封面，並從圖集或清單開啟案例詳情。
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

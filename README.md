# 互動式網站展示中心

純前端的網站設計體驗平台。訪客可以按產業、風格與版面瀏覽品牌故事、服務、產品與作品。形象網站的地址與 .example 信箱是虛構資料，沒有送單、預約或聯絡表單。展示中心不需登入，不讀寫瀏覽器的本機儲存空間。搜尋及篩選條件會反映在網址的 # 後方。

## 目前進度

目前共 71 個 Demo。[跨產業互動作品](docs/experiences.md)收錄各功能型網站和操作說明。在左側選擇網站類型，再依主題、產業、風格、配色、版面和展示內容篩選。手機與窄螢幕可點左上方的「網站類型」展開左側選單，選好後即會收起。也可以按 Esc、點遮罩或關閉鈕收起選單。手機版的細分類型收在「進階篩選」裡。可以搜尋「法式 美容」、「耳機 規格」、「爵士 樂團」或「茶藝」。從 Demo 返回時會保留原本的篩選條件。

| 入口 | 可體驗內容 |
| --- | --- |
| `#/`、`#/?type=identity` | 形象網站目錄，可按美業、產品、企業、餐飲、旅宿、運動、醫療、花藝、汽車、藝文、旅遊和生活服務篩選 |
| `#/?type=shop` | [八款購物網站](docs/shop.md)，可選購、模擬結帳、查詢與取消訂單 |
| `#/?type=shop&industry=女裝` | 晴日 MORI 雙色試穿、FRIDAY CLUB 快速選尺寸、序衣 SÉRIE 整套搭配 |
| `#/?type=pos` | POS 系統目錄，收錄餐廳、選物店、咖啡廳與自助點餐機 |
| `#/?type=booking` | 預約系統目錄，可按髮藝、影院、鐵路、旅宿或診所等產業搜尋 |
| `#/?type=dashboard` | 後台管理目錄，可按產業篩選 |
| `#/demos/course/hue` | 調色研究室 HUE 的三幅海報、色環練習、票券與導覽排版、文字對比、收藏與 CSS 下載 |
| `#/demos/course/iris` | 入鏡 Iris 的五堂曝光與對焦課、亮度直方圖、逐次講評、底片對照及重拍 |
| `#/demos/portfolio/linmu` | 林沐 LIN MU 的專題攝影、接觸印樣、照片註記、選片定稿、預算試算和拍攝委託 |
| `#/demos/services/stacks` | 川頁圖書館 STACKS 的兩館找書、版本與複本、借還續借、預約排隊、跨館調書與到期行事曆 |
| `#/demos/services/classroom` | 橡果國小的親師聯絡簿、家庭簽閱、請假與點名、班級通知及回條版本紀錄 |
| `#/demos/services/neighbors` | 庭間 COURT 的包裹代收與授權取件、公設預約及退點、維修停用與住戶驗收 |
| `#/demos/travel/journey` | 嘉義散冊的兩日路線、開放時段、交通與雨備、跨日調整、備選地點、費用和可分享的出發手冊 |
| `#/demos/services/companion` | 適居的生活配對、照顧費用、預約改期、見面、七天試養日記、交回及模擬認養 |
| `#/demos/events/daybreak` | DAYBREAK 海岸路跑的補給站、往返配速、接駁車、報名繳費、改組補退、領物與報到 |
| `#/demos/events/core` | 核聚 CORE ’27 的講者與雙日議程、撞期候補、逐場提醒、會場地圖及兩日通行證 |
| `#/demos/media/tideland` | 潮間 TIDELAND 的岩岸專題、互動潮位、物種辨識、閱讀收藏與觀察紀錄 |
| `#/demos/ai-chat/folio` | 逐頁 Folio 的兩個採購案、文件問答、引用原文、比價查核及 CSV 匯出 |
| `#/demos/ai-chat/care` | 湧器 YURA 的咖啡機售後手冊、保固對話、雙角色客服收件匣、收回檢測與服務追蹤 |
| `#/demos/finance/yun` | 沄行 YUN Bank 的個人帳戶、轉帳、到期扣款、交易憑證、金融卡授權與異常核對 |
| `#/demos/finance/books` | 核帳所的銀行流水比對、跨單分配、部分沖抵、折讓與撤回、逾期追蹤及核對紀錄 |
| `#/demos/property/roam` | 近居 ROAM 的通勤地圖、八戶租屋成本比較、看屋筆記、約看衝突與房源下架 |
| `#/demos/property/hinata` | 日向小宅的兩種格局、室內漫遊、尺寸與定位、戶別比較、房貸試算與預約看屋 |
| `#/demos/takeout/sip` | 三時茶務的門市自取、個人和團體點餐、逐人分帳、逐杯製作與叫號取餐 |
| `#/demos/operations/forge` | 工序 FORGE 的訂單與工單、生產排程、分批報工、交接班、品檢、庫存、維修和批號追溯 |
| `#/demos/operations/depot` | 倉廊 LANE 的物流收貨、立體儲位、批次揀貨、分箱出貨、盤點及庫存履歷 |
| `#/demos/operations/garage` | 路安車坊的車況標記、車主逐項授權、備料與追加估價、施工複核、分次收款及交車紀錄 |
| `#/demos/operations/inspect` | 築點驗收的裝修平面圖、缺失照片圈註、工班改派、前後比對、複驗退回及分區交屋報告 |
| `#/demos/configurator/modu` | 合間 MODU 的空間丈量、立體模組櫃、開門及走道檢查、版本比較與估價單 |
| `#/demos/configurator/press` | 摺作製盒 PRESS 的立體折盒、六面檢視、刀模與圖文編排、用紙估價、校稿及核可下載 |
| `#/demos/dashboard/dispatch` | 渡線 Dispatch 的開單試派、整車裝貨、送達簽收、退回交接、下趟預排與憑單 |
| `#/demos/dashboard/flux` | 電境 Flux 的全屋用電、跨夜充電計畫、儲能與電價設定、費用比較及充電紀錄 |
| `#/demos/dashboard/ledger` | 格尺 Ledger 的客戶名冊、商機看板、跟進紀錄、報價修訂、客戶簽回、交付和營收預測 |
| `#/demos/dashboard/hire` | 合席設計家具的面試週曆、職缺投遞、改期回覆、作品對照、雙人評核和聘書確認 |
| `#/demos/dashboard/orders` | 疊紙 PILE 的網店訂單、現貨與預購拆寄、顧客取件、退換貨及退款重試 |
| `#/demos/dashboard/roster` | 班刻 ROTA 的雙週排班、上下班打卡、特休、同事代班、店長簽核、缺卡補登及工時 CSV |
| `#/demos/dashboard/tide` | 泊岸旅宿 TIDE 的排房日曆、今日櫃檯、訂房紀錄、住宿帳務與房務管理 |
| `#/demos/pos/cafe` | 日隅咖啡 hibi 的點餐收銀、咖啡吧和烘焙台、取餐看板、交易與店務管理 |
| `#/demos/pos/restaurant` | 澄川 SUMI 的顧客選桌、候補、店家接待、雙樓層桌位、分道出單、轉桌、廚房與依席分帳 |
| `#/demos/pos/retail` | OUTLINE 選物的尺碼庫存、條碼、調貨點收與退換貨 |
| `#/demos/pos/salon` | LUNE 髮藝的顧客預約、設計師日程、加購與服務紀錄、回訪及抽成結算 |
| `#/demos/booking/railpass` | 米徑 Railpass 的路線站牌、跨日餘席、快慢車比較、來回配位、改退票與行動票夾 |
| `#/demos/booking/stay` | 泊岸旅宿 TIDE 直訂的日期與房型、授權與訂金、改退訂、個人明細和櫃檯交接 |
| `#/demos/booking/clinic` | 禾晴門診的家庭掛號、分齡可約時段、最近看診提醒、櫃檯叫號與匿名候診看板 |
| `#/demos/booking/frame` | 光序影院 FRAME 的三部放映作品、27 個場次、影廳試坐、餐點加購、電子票夾與退票 |
| `#/demos/pos/kiosk` | 日日堡 BUN DAY 的套餐選配、自助付款、出餐站、取餐看板與退單 |
| [澄川 POS 版面比較](POS-Layouts.html) | 在同一筆示範訂單上切換快捷點餐、訂單看板與分席結帳 |
| `#/demos/brand/salon` | 霧白 ATELIER 的護理項目、團隊、文章與店址 |
| `#/demos/brand/product` | 聆 One 的五張亮點圖、部件特寫、音景、規格與三款配色 |
| `#/demos/brand/sevra` | 汐序建築 SEVRA 的作品圖集、案例詳情、現場手記與設計流程 |
| `#/demos/brand/brasa` | 炭室 BRASA 的爐火故事、兩份當季菜單與餐茶搭配 |
| `#/demos/brand/luma` | 澄隅 LUMA 的改建故事、海岸客房與入住指南 |
| `#/demos/brand/aoba` | 青禾牙醫 Aoba 的診療項目、醫師、看診流程與初診須知 |
| `#/demos/brand/hanahi` | 枝日 Hanahi 的季節花束、花室故事與鮮花照顧 |

山澗茶席等 16 個品牌的[網址、展示內容與生成圖片清單](docs/collection.md)可依類別查閱。從目錄開啟這批作品後，按「返回展示中心」會捲回原本的作品。

目錄使用純白背景，作品保留品牌原色。舊的 `#/demos/brand` 連結可開啟形象網站目錄。

- [產品與開發計畫](docs/roadmap.md)說明挑選產業情境、判斷設計差異與驗收作品的方式。
- [產業系統研究與驗收案例](docs/industry-workflows.md)整理 25 件互動作品的使用情境、同業介面參考和跨頁操作檢查。
- [門診、排班與企業報價的設計研究](docs/service-research.md)整理三種跨角色操作的介面和驗收情境。
- [旅宿、社區與汽修](docs/cross-role-research.md)追蹤櫃檯、住戶、車主與現場人員如何交接。
- [倉庫、對帳與親師聯絡](docs/office-workflows.md)整理批次作業、部分完成、異常與更正。
- [售後客服、招募與工程驗收](docs/support-and-projects.md)比較多人如何查證資料、補件與覆核。
- [網店出退貨、紙盒打樣與城市旅行](docs/fulfillment-and-planning.md)說明運費、估價與行程時間如何隨操作更新。
- [Demo 開發手冊](docs/demo-guide.md)說明如何加入新版本、共用功能、隔離示範資料，以及核對圖片與驗收流程。

## 室內看屋試用方式

打開[日向小宅的朝木主臥](https://portfolio.tian1224.com/#/demos/property/hinata?unit=A5&room=bedroom&mode=walk&measure=1)，床頭靠實牆，窗戶在床側。平面圖上標出床尾到衣櫃的距離，切到 B 型可對照同一處。沿走廊前進時，圖上的箭頭與量測線會隨目前位置更新。也能從[暮禾走廊](https://portfolio.tian1224.com/#/demos/property/hinata?unit=B7&room=hall&mode=walk&measure=1)點選「主臥門淨寬」，再轉進房間。按「收起尺寸」隱藏量測線。尺寸依模型換算，詳見[格局、操作與測試](src/demos/property/hinata/README.md)。

## 線上課程試用方式

**調色研究室 HUE** 的三張原創海報分別練習互補色、類似色與明度。完成概念測驗後，將色票套到展覽票券或導覽內頁，測試文字是否容易閱讀。切換灰階找出難讀的字，採用建議或手動調整文字明度，從色票簿下載 CSS。[課程設計與色彩計算](src/demos/course/hue/README.md)說明色相、相對亮度及對比。

**入鏡 Iris** 從春日風車到傍晚燈籠，用光圈、快門、感光度及對焦點調整觀景窗。拍攝後可依講評重試，選同一場景的兩張底片，比較移動模糊、散景和顆粒。[相機原理與課程](src/demos/course/iris/README.md)說明影像計算及限制。

## 生產管理試用方式

**工序 FORGE** 以龍井精密廠的加工班為場景。先開啟 [F-248 的排程](https://portfolio.tian1224.com/#/demos/operations/forge?view=plan&order=F-248)，把預計晚 45 分鐘的軸承座工單移到 V-02 的最早空檔。接著按批號領齊毛胚和切削液。開工後先做首件檢驗，再分批報工，透過終檢、入庫及出貨完成訂單。也可以新增一張 12 件定位底板的訂單，試試缺料時怎麼補貨。

若要試跨日交接，從 [F-257 領料](https://portfolio.tian1224.com/#/demos/operations/forge?view=stock&order=F-257)，開工並放行首件。先報 1 件良品，再報 28 件良品、1 件報廢，填妥原因。到 20:00 可查看交接內容。隔日接班後追加補製、補領物料，將缺的 1 件做完。再查「累計實績」的交班表，對照前一班的數量與時間。

[操作與測試案例](src/demos/operations/forge/README.md)列出公差、保養限制、補製及交付步驟。工序會在目前瀏覽器分頁保留工作進度，按「重設」可還原整個早班。

## 後台管理試用方式

**渡線 Dispatch** 以河港轉運站的午後班為例。從[配送調度](https://portfolio.tian1224.com/#/demos/dashboard/dispatch?view=dispatch&id=1)將小島花所排給陳奕辰。進入司機任務，按「裝車並出發」。第一站若無人應門，先回報，車上會保留這件貨和重量。完成其餘兩站，回站交接後才能重派。途中可試開新單，指給在外的車輛，核對下趟預留重量。[操作與路線試排](src/demos/dashboard/dispatch/README.md)說明里程與預計抵達時間。

地圖與任務清單的並列方式參考 [Fleetbase Fleet-Ops](https://github.com/fleetbase/fleetbase)，路線配色與站點標籤參考 [FleetOS](https://github.com/SumanKumar5/fleet-tracking-dashboard)。街道、河道與路線均為本專案原創 SVG（`src/demos/dashboard/dispatch/CityMap.tsx`），兩張目錄圖取自模擬畫面。所有地址及車輛位置都是示意資料，不使用定位服務。

**電境 Flux** 在「全屋」查看哪台設備用電最多。到[充電計畫](https://portfolio.tian1224.com/#/demos/dashboard/flux?view=plan)設定今晚到家和明早出發時間，試著提早拔槍或換一個啟動時段。用「比較電費」看整戶的支出，回到充電紀錄查看車輛額外花費和每小時的供電來源。設定分時費率及保留備援後，先前的紀錄仍依當時條件計算。[設備、費率與試算方式](src/demos/dashboard/flux/README.md)列出範例假設。

**泊岸旅宿 TIDE** 從 10 月 7 日的[排房日曆](https://portfolio.tian1224.com/#/demos/dashboard/tide)選 201 房的楊書妤，依提示替前一組旅客加購早餐、結清客帳及退房。房務通過驗收後，再為楊書妤辦理入住。每天「交班」前都能查核按付款方式分列的收支與未處理訂單。

另可從[旅客訂房](https://portfolio.tian1224.com/#/demos/booking/stay)選擇海景雙床房，在確認畫面點「從櫃檯查看」。兩端在同一分頁共用房況和客帳。[直訂操作](src/demos/booking/stay/README.md)包含確認授權、訂金補退及變更入住日期的例子。

[訂房與換房、客帳和交班案例](src/demos/dashboard/tide/README.md)記錄不同角色如何交接。[設計研究](src/demos/dashboard/tide/workflow.md)整理 Kamra 前台、客帳明細和房務檢查表的操作。露台為原創生成圖，目錄預覽直接擷取自作品。旅客與訂單皆為虛構。

## POS 與預約系統試用方式

從「網站類型」選「POS 系統」（澄川、OUTLINE、日隅咖啡、日日堡）或「預約系統」（如 LUNE、光序影院、米徑）。五款門市系統都有範例訂單，手機版由底部按鈕展開明細。操作使用虛構範例，重設只影響當前展示。

- **日隅咖啡 hibi** 預開 A028 內用和 A027 暫存兩筆單。從照片加料或按 ＋ 加入標準配方，結帳後由[製作台](https://portfolio.tian1224.com/#/demos/pos/cafe?view=bar)分站完成，再看顧客端大字取餐號。選「模擬尖峰」可加入三筆已收款訂單。[操作示例](src/demos/pos/cafe/README.md)整理收銀、分站出餐與交班。
- **澄川 SUMI** 進入 [顧客訂位](https://portfolio.tian1224.com/#/demos/pos/restaurant?view=reserve) 選擇座席、加入候補或修改時間，再由店家確認到場。另可從 [A03 桌](https://portfolio.tian1224.com/#/demos/pos/restaurant?view=bill&table=A03) 送出前菜，轉到 D04 後從廚房回看同一份桌帳。依席次或數量分帳，可接續加點並查閱前一筆收據。另見[桌邊服務流程及設計參考](src/demos/pos/restaurant/README.md)。
- **OUTLINE 選物** 以[尺碼矩陣](https://portfolio.tian1224.com/#/demos/pos/retail)比較各顏色的現貨和預留量。缺貨可向中山倉調入，點收後再加入銷售單。從交易紀錄分次退貨、換款或換尺寸，同款保留原實付價格和點數。
- **LUNE 髮藝** 在[顧客預約](https://portfolio.tian1224.com/#/demos/pos/salon?view=client)選服務、設計師和時間，再從櫃檯改期。現場加購護理會重新檢查後續預約，結帳後可從服務紀錄接續安排回訪。[排班與抽成規則](src/demos/pos/salon/README.md)說明操作範例與設計參考。
- **日日堡 BUN DAY** 從[套餐自助機](https://portfolio.tian1224.com/#/demos/pos/kiosk)替換配餐和飲料，收款後切換到[出餐站](https://portfolio.tian1224.com/#/demos/pos/kiosk?view=station)。可以模擬午餐尖峰，按單或按工作站製作，再到看板叫號。

**光序影院 FRAME** 可從[暮星之際的選位頁](https://portfolio.tian1224.com/#/demos/booking/frame?view=seats&movie=orbit&day=1&time=1)直接試坐。前後排和走道兩側都有相應視角，預覽不改張數。4 月 18 日「零號碼頭」13:10 只剩三個單座，可測試沒有連座的場次。詳見[訂票、保留、付款與退票](src/demos/booking/frame/README.md)與[同業操作研究](src/demos/booking/frame/workflow.md)。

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

後台使用虛構的示範資料。同一門市內切換收銀和後台會保留操作。五款門市系統支援同分頁重整後接續操作。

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

五套均為虛構品牌。35 張餐飲圖片和 3 張髮藝師肖像詳見[菜單攝影參考與圖像紀錄](docs/pos-photos.md)。OUTLINE 的服飾配件圖集 `public/pos/retail.webp` 為本專案使用 OpenAI 圖像工具產生的示意圖。目錄縮圖以實際 Demo 畫面製作。操作圖示使用 [Lucide](https://lucide.dev/license)。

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
- `src/demos/identity/` 收錄炭室、澄隅、青禾與枝日，共用品牌識別和頁尾資訊。
- `src/demos/tea/` 收錄山澗茶席，使用獨立的直式導覽、滿版攝影、互動茶譜與沖泡指南。[茶品牌設計參考](docs/brand-references.md#山澗茶席的設計取捨)
- `src/demos/collection/` 收錄 15 款形象網站，按品牌設計首屏與閱讀順序（[同業參考與版面設計](docs/brand-references.md)），搭配品牌專文、專屬線稿、圖文介紹、主題指南和實用資訊。對應的 `public/collection/` 僅含本次生成的 WebP 與縮圖。
- `src/demos/shop/` 收錄八種商店首頁、商品規格、庫存、購物車、折扣、模擬付款與訂單流程。生成的圖片位於 `public/shop/`。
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
- 霧白可手動切換三張主視覺。護理項目並列示範時長、價格與內容。捲動「滋養保濕修護」時，精華油在管口凝聚、拉長，隨後落入瓶內。啟用減少動態效果時改用靜態照片。位置地圖只在點擊時才載入 Google Maps。
- 聆 One 的棚拍、配戴與旋鈕特寫（`public/one-*.webp`）為參考專案耳機模型生成的示意圖。「重點一次看」的五張寫實生成圖位於 `public/product/highlights/`。可展開部件說明與特寫，三款配色以原有渲染圖並列展示。
- 「試聽音景」透過 Web Audio 在瀏覽器合成 12 秒旋律，點擊才播放，可手動停止。切換分頁或離開頁面時停止。降噪與通透模式以文字說明。
- 汐序建築的三個案例與模型照片（`public/sevra/`）皆為生成的情境示意。可用縮圖、鍵盤左右鍵或觸控滑動切換封面，並從圖集或清單開啟案例詳情。
- Noto Sans TC、Inter、Noto Serif TC 與 Manrope 由 Fontsource 隨站提供，瀏覽器按字元需要讀取字型分片。各字型的授權文件收在 [`public/licenses/`](public/licenses/)。

## 照片

[形象網站圖像紀錄](docs/identity-photos.md)列出炭室、澄隅、青禾與枝日的各張素材。網站內容僅供體驗，頁面上的品牌、醫師、排程與價格均為模擬資料。

霧白 ATELIER 的人物、空間與產品情境均以 OpenAI 圖像工具為本專案生成。[首圖攝影紀錄](docs/atelier-photo.md)說明冷灰綠日光下的剪髮場景與構圖參考。人物、店面與服務皆為虛構示意。

- `public/atelier-*.webp` 包含短髮修整、沙龍鏡台、精華油和滴管。捲動動畫取用同一張精華油照片的窗光倒影，以 SVG 繪製變化中的油滴輪廓。
- `public/salon/` 包含獨立護理室、髮型、護膚、身體護理，以及三位專業人員的服務情境。

# 產業系統的設計研究與驗收案例

這份文件是 25 件互動作品改版前的工作紀錄。每一列選一個實際工作情境，列出同業產品怎麼處理、介面應該讓人先看到什麼，以及怎麼確認前後資料一致。連結指向研究時閱讀的公開文件、操作畫面或專案說明。完成後的功能及試用步驟另見各作品說明。

展示資料使用虛構的顧客、員工、商品與價格。預約、付款、交付、智慧設備和通知都只發生在這套靜態網站中。研究用的網站截圖與攝影作品只用於觀察，網站使用自行生成的影像、繪製的圖形和自己執行出的畫面。

## 生產與後台

| 系統和使用者 | 研究時觀察的設計 | 操作與驗收案例 |
| --- | --- | --- |
| 工序 FORGE · 生管、現場、品管和倉管 | [Business Central 訂單狀態](https://github.com/MicrosoftDocs/dynamics365smb-docs/blob/main/business-central/production-about-production-orders.md)區分計畫與實際投產。[Odoo 三階段製造](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/manufacturing/basic_setup/three_step_manufacturing.rst)分別記錄領料、製造和成品入庫。[量測檢驗](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/quality/quality_check_types/measure_check.rst)用標準與公差判斷結果。 | 生管從工單佇列追交期，在甘特圖預排。現場看工件圖與剩餘量，品管登錄量測，倉庫以批號收發。故意讓首件超差、分批報廢、停機，確認每個阻擋都能找到補救入口，最後從成品回查原料。 |
| 渡線 Dispatch · 調度與司機 | [Fleet-Ops 託運單](https://github.com/fleetbase/docs/blob/HEAD/docs/core-concepts/orders.md)將貨物、路線和進度放在同一件任務上。[車隊調度](https://github.com/fleetbase/fleetops)以地圖、司機、預計抵達和交付證明銜接。 | 開單、派車和簽收共用一張託運單。調度員在地圖比較路線和容量，司機在手機只需處理本車次的下一站。試滿載、找不到收件人、重新派車和簽收。已送達的單要能查紀錄，也要釋出車位。 |
| 泊岸 TIDE · 旅館櫃檯和房務 | [Kamra 的前台](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/front-desk.md)以今日抵達、離店和在住房為主。[帳務](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/billing.md)按住宿紀錄過帳，[房務](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/housekeeping.md)按房號派工。 | 讓排房圖、櫃檯、帳單與房務分開工作。試訂同一房晚、改住別間、加早餐、收訂金、結清、退房、清掃及再入住。檢查房費、空房和清掃狀態會跟著變。 |
| 電境 Flux · 有太陽能與電動車的住戶 | [Home Assistant](https://github.com/home-assistant/home-assistant.io/blob/current/source/_dashboards/energy.markdown)分開呈現來源與設備。[evcc 充電計畫](https://github.com/evcc-io/docs/blob/HEAD/src/content/docs/en/features/plans.mdx)由出發時間及目標電量推回起充時刻，另有[充電紀錄](https://github.com/evcc-io/docs/blob/HEAD/src/content/docs/en/features/sessions.mdx)。 | 全屋圖找耗電設備，曲線看時間，排程和費率另有編輯空間。改變出發時間、電價和備援保留量，檢查最省建議能按時充完。無法充滿時明示缺口，試算和已完成紀錄分開。 |
| 逐頁 Folio · 採購承辦人 | [Paperless-ngx](https://github.com/paperless-ngx/paperless-ngx)以可篩選的文件庫管理來源。[kotaemon](https://github.com/Cinnamon/kotaemon)將回答和對應頁面並列，讓讀者核對引文。 | 選取報價文件，切換專案，提出交期或總價問題。每筆數字都可回到文件位置。核對或標記存疑後整理比較結果。換掉來源時要能分辨舊結論，資料不足時不可猜價。 |

## 收銀、門市與外帶

| 系統和使用者 | 研究時觀察的設計 | 操作與驗收案例 |
| --- | --- | --- |
| 澄川 SUMI · 帶位、外場、廚房 | [Odoo 餐廳](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/restaurant.rst)從樓層圖處理預約、轉桌、分道出餐及分帳。 | 顧客入座後能變更桌次和人數，依席別點餐。廚房只接到尚未出過的品項，分單後逐筆付款，桌上未付餘額歸零才能結桌。 |
| 日隅 hibi · 櫃檯收銀和咖啡師 | [製作螢幕](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/preparation.rst)按備餐階段分流，顧客螢幕只看取餐號碼。 | 尖峰時段先選飲品、杯型、奶種，再辨認每杯需求。拿鐵和加熱食品分站製作。整單完成才能叫號，錯按時能回到製作。交班核對入帳和取消原因。 |
| OUTLINE · 門市銷售與庫管 | [Open Source Point of Sale](https://github.com/opensourcepos/opensourcepos)區分銷售、進貨與庫存異動。[Odoo 商店](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/shop.rst)提供條碼、訂金與結帳操作。 | 以款式、顏色和尺寸矩陣取代重複列表。試掃碼、調貨或留貨、收款，再從原收據處理部分退換。查庫存和銷售報表，確認不能重複退貨或賣出已被保留的數量。 |
| 日日堡 BUN DAY · 顧客、自助機和出餐站 | [自助點單](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/self_order.rst)把用餐方式、訂單、支付和出餐站拆開，[取餐螢幕](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/preparation.rst)只公開進度。 | 顧客用大觸控區完成套餐、替換配餐和加價確認。返回修改不必重選，付款失敗能重試。取餐畫面顯示單號，下一位客人看不到上一筆明細，店員另行作業。 |
| LUNE 髮藝 · 櫃檯與設計師 | [Easy!Appointments](https://github.com/alextselegidis/easyappointments)按服務、人員、工作時間開放空檔。[OpenSalon](https://github.com/clawnify/OpenSalon)示範人員日曆和資源占用。 | 櫃檯看當日多位設計師，顧客看可約時段。試預約、排休衝突、改期、未到、現場加項、服務紀錄及下次回訪。排班、時間與結算要能對得起來。 |
| 三時茶務 · 主揪、團員與門市 | [一起喝](https://github.com/eddiechu1009-bit/peak-tea-order)區分主揪設定截止時間、團員填單及個人修改。[飲料團購](https://github.com/sandy20060226/drink-group-ordering-mvc)將團員、品項和金額對照。 | 選門市和可取餐時間，單點或開團。切換團員改杯，讓主揪核對收款和截止。試固定甜度、售完、忘記付款、取消和重新開團。取餐號可回查到每杯標籤。 |

## 購票、活動與金融

| 系統和使用者 | 研究時觀察的設計 | 操作與驗收案例 |
| --- | --- | --- |
| 光序 FRAME · 購票觀眾 | [CineBook](https://github.com/bhagyabratagantayat/Cine-Book)的場次、座位視角、餐飲與電子票是連續任務。[pretix 座位](https://github.com/pretix/pretix/blob/HEAD/doc/api/resources/seats.rst)以場次區分同一座位的可用狀態。 | 先選電影、日期和場次。座位旁直接看放大的觀影視角，移位過程保持方向感。票種、人數、餐飲和金額逐步核對。完成購票後可找回票券，試退票後再查該場次的空位。 |
| 米徑 Railpass · 跨城乘客 | [AB Train](https://github.com/aymanbounaouj/ab-train-ticket-studio)將行程搜尋、座位與票面串接。[TrackNova](https://github.com/oveshshaikh786/trackNova)區分車廂與預訂狀態。 | 以車站和時刻為主，來回程各有日期與座位。試趕不上車、回程太早、連號不足及一大一小。完成後從旅程改票或取消，明列席位與退補差額。 |
| DAYBREAK · 跑者 | [RaceDay](https://github.com/mdkmotsuenyane/RaceDay)分開處理組別、參賽名單和成績。[pretix 訂單](https://github.com/pretix/pretix/blob/HEAD/doc/api/guides/order_lifecycle.rst)讓訂單、附加項目、繳費與取消有明確狀態。 | 路線和爬升用來挑組別，再挑衣服與接駁。賽前可修改資料、查繳費、看領物及報到資訊。測試名額不足、改組差額、取消後號碼布失效及重新報名。 |
| 核聚 CORE · 會議參加者 | [pretalx](https://github.com/pretalx/pretalx/blob/HEAD/doc/user/schedule.rst)以日期、時段和廳別排議程。[EventFahrplan](https://github.com/EventFahrplan/EventFahrplan)讓參加者管理收藏、時間與提醒，[pretix](https://github.com/pretix/pretix/blob/HEAD/doc/api/resources/checkin.rst)記錄票券檢入。 | 分開處理大會入場券和個別場次。從講者介紹加入場次，處理撞期、額滿與候補。檢查個人行程、會前提醒和行事曆內容一致，報到不可重複使用票券。 |
| 沄行 YUN · 個人金融 | [Mifos Mobile](https://github.com/openMF/mifos-mobile)把帳戶與轉帳分開。[Horizon](https://github.com/adrianhajdin/banking)保留帳戶餘額、近期紀錄及交易篩選。 | 首頁優先顯示可用金額、常用收款人和異常交易。轉帳先核對再確認，能查憑證與預約項目。試超額、取消預約、卡片鎖定與拒付。被拒的付款不能扣款。全程只用虛構名單。 |

## 房屋、設計和攝影

| 系統和使用者 | 研究時觀察的設計 | 操作與驗收案例 |
| --- | --- | --- |
| 日向小宅 HINATA · 購屋者 | [BuildEstate](https://github.com/AAYUSH412/Real-Estate-Website)依房間、價格、設備與看屋需求探索。[House Planner](https://github.com/egmalt/house-planner)讓平面圖和室內檢視能相互對照。 | 樓層、朝向、價格、室內動線與看屋預約跟著選取的戶別切換。從篩選進到室內，走到廚房看定位，切換戶別並比較總支出，再改預約。已售戶可看格局，不能預約。 |
| 近居 ROAM · 租屋者 | [Sublease Surfer](https://github.com/aaron68lee/Sublease-Surfer)以地圖和刊登清單連動。[Rental Finder](https://github.com/civarry/rental-finder)以月支出及租客偏好比較房源。 | 搜尋、房源頁、收藏比較和約看分工。換通勤目的地或勾可養寵物，對照租金外的花費、入住日期、搬入首付和交通。清單返回要保有搜尋範圍，已下架與約看衝突要能處理。 |
| 合間 MODU · 訂製家具 | [Cabinet Studio](https://github.com/gervdalius-droid/cabinet-studio)把牆面、正立面、平面與 3D 放進同一專案。[Modular Furniture](https://github.com/rubyluba/modular-furniture-configurator)調整尺寸、材料和配置。 | 先量放置空間，選起始款再編格位。透過尺寸圖檢查門片、牆寬和開啟空間，遇到不合的構造應有具體改法。複製版本、比較報價、下載明細，校對配件和安裝費。 |
| 林沐 LIN MU · 攝影師與委託人 | [Photography](https://github.com/rampatra/photography)讓作品附帶鏡頭和曝光資料。[PicPeak](https://github.com/PicPeak/picpeak)分離客戶相簿與工作室的活動管理。 | 以具體系列和拍攝背景引導瀏覽。委託人可在聯絡印樣上註記照片與用途、挑出最後版本、核對預算和委託摘要。從照片返回應留在原本位置，清空選片時應能復原。 |
| 入鏡 Iris · 學攝影的人 | [Camera Simulator](https://github.com/Amin-HP/camera-simulator)將基本曝光控制與進階參數分開，並用直方圖和同景快照解釋成像。 | 按課程進入特定場景，從觀景窗調焦、改設定、拍攝，再對照參數檢討失誤。重做其中一道練習不能清除其他課程進度。 |
| 調色研究室 HUE · 介面與平面設計學員 | [Color Theory](https://github.com/leozhvng23/Color-Theory)在課文、色輪和辨色測驗間切換。[Primer Prism](https://github.com/primer/prism)和[色彩對比矩陣](https://github.com/toolness/accessible-color-matrix)用可讀性檢驗選色。 | 從課綱到調色、套用版面、對比檢查、修正與收藏。保留學員調出的色組。錯題應解釋原因，色盲或鍵盤使用者不靠辨色也可以完成。 |

## 公共服務和數位出版

| 系統和使用者 | 研究時觀察的設計 | 操作與驗收案例 |
| --- | --- | --- |
| 適居 · 領養家庭 | [Purr-fect Match](https://github.com/BAANG/Purr-fect-Match)用多選條件篩選動物，[WOOF](https://github.com/hratx-blue-ocean/WOOF)讓收藏與個別動物資料相連。 | 由家庭作息找夥伴，對照健康、費用、既有寵物及照顧要求。從約見到試養準備和後續紀錄，清楚標示每一步及可撤回範圍。換動物不能沿用另一隻的申請。 |
| 川頁 STACKS · 圖書館讀者 | [Koha](https://github.com/Koha-Community/Koha)的讀者目錄分別處理館藏、預約、續借與書架。[Pinakes](https://github.com/fabiodalez-dev/Pinakes)區分館藏與實際借出的複本。 | 搜尋書名後辨認版本、館別與複本，再找排架、借閱或預約。個人書房清楚列出到期與取書期限，測試已有人預約不能續借、取消候補和歸還後的下一順位。 |
| 潮間 TIDELAND · 戶外自然誌讀者 | [VRSSU](https://github.com/hkrise/vrssu)使用潮間帶調查資料、圖鑑和物種放大圖。[iNaturalist](https://github.com/inaturalist/iNaturalistReactNative)以觀察紀錄和物種辨識組織野外資料。 | 從潮位、棲地、物種圖鑑到筆記和閱讀收藏。記錄觀察位置、時間及辨識依據，能返回對照圖鑑或修正誤認。模擬潮位不能被當成出海預報。 |

## 跨頁檢查

1. 從目錄或深層網址進入，先辨認當前工作、處理對象和下一步。按瀏覽器上一頁後應能回到相同情境。
2. 分別用鍵盤、滑鼠與手機操作。觸控介面有獨立的選取方式，不能要求使用者先滑鼠懸停。動態回饋要說明位置、順序或結果，並尊重裝置的減少動態設定。
3. 使用故意不完整或互相衝突的輸入，確認能修正或返回。完成後再次查看來源列表、收據、時段、庫存與可用數量。
4. 檢查窄螢幕是否遮到主要動作、對話框是否能收起、下載文件能否開啟，最後回到目錄核對原本的篩選和焦點。

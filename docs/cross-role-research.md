# 旅客直訂、社區代收與車主估價的設計研究

這三個情境都由另一個人接手。旅客看到的房晚必須真的有空房，管理員要知道來領件的人是否仍有授權，技師只能施作車主同意的項目。以下是製作前檢查的產品流程、取捨與試用案例。連結中的畫面供設計研究，展示時使用自製圖像與虛構資料。

## 旅客直訂與旅館櫃檯

[Kamra 的直接訂房說明](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/booking-engine.md)說明旅客看到的房價、訂房確認、線上付款與入住政策如何相連。對照[房型詳情](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/public/img/booking-engine/stay-room.png)、[確認訂單](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/public/img/booking-engine/booking-sheet.png)和[櫃檯的政策設定](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/public/img/booking-engine/policies.png)，旅客選定日期後仍要看見入住人數、合計及取消辦法。[QloApps 的訂房流程](https://github.com/Qloapps/QloApps)也把房型介紹、查詢和後台房態放在一起。

- **旅客端**　先選日期與人數，再看確實能連續入住的房型。房間照片要能判斷床數、戶外空間和窗景。行程摘要顯示入住、退房、晚數、總額、這次付多少及到店餘額。額滿時保留搜尋條件，提出可訂的相鄰日期。
- **櫃檯端**　沿用[泊岸](../src/demos/dashboard/tide/README.md)的營業日、九間客房、客帳與交班資料。訂房網站只顯示旅客自己的訂房。櫃檯能看到房號、訂金和特殊要求。從兩端修改同一筆時先檢查最新房況。
- **驗收情境**　兩位成人想訂海景雙床房兩晚。試著付款失敗後返回更改日期，再完成訂房。切換櫃檯查訂金，確認同一房晚不能再售。回旅客端改期，查看舊房晚釋出。另試訂房後取消、退款及重整。入住後應停止旅客端自助取消。

## 社區管理室與住戶

[社區行動服務](https://github.com/ArvinChangz/community_system)的[公設紀錄](https://github.com/ArvinChangz/community_system/blob/HEAD/images/facility_reserve.jpg)保留設施、預約日期、時段與人數，[包裹收發](https://github.com/ArvinChangz/community_system/blob/HEAD/images/bpackage.jpg)區分待領和已領。[Parcel Desk](https://github.com/hn83320589/Parcel-Desk/blob/HEAD/docs/DESIGN.md)區分住戶本人與有期限的代領授權，冷藏逾時會提醒值班人員。[Blok 的維修面板](https://github.com/janfaris/blok/blob/HEAD/public/tickets-screenshot.png)依處理階段區分派工。

- **住戶手機**　先看自己有幾件待領、哪件要先拿，以及最近一筆公設預約。代領範圍和期限要在同一畫面可見。已撤銷、已過期和已領件有明確區別。其他住戶資料留在管理端。
- **管理室**　按戶別、存放區或件號查找。登記冷藏、常溫及大件，交付前再次核對取件人，完成一件即更新住戶進度。公設維修期間停止開放時段，已受影響的預約要提供處理方式。
- **驗收情境**　同戶有兩件物品，只授權代領其中一件。從住戶端撤銷後回管理室核對，不能沿用舊授權。改由本人領取，重複操作不可再簽。試著預約公設、通報故障、排修與重新開放，核對住戶顯示和點數或時段的處理結果。

## 汽車保養廠、技師與車主

[汽修幫手的車籍和維修紀錄](https://github.com/michael080194/carapp/tree/HEAD/image)以車輛串起維修明細。[BengkelSync 的開單](https://github.com/alfin06/BengkelSync/blob/HEAD/docs/panduan/img/04-spk-baru.jpg)和[工單明細](https://github.com/alfin06/BengkelSync/blob/HEAD/docs/panduan/img/05-spk-detail.jpg)讓服務人員依車牌接案，記錄里程、項目和用料。[Odoo 車隊保養](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/fleet/service.rst)保留日期、讀數和費用，[維修單](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/repairs/repair_orders.rst)區別工時、備料、保固與實際耗用。[Workshop 的逐項報價決定](https://github.com/workshop-ms-soat17/workshop-management-system/blob/HEAD/docs/features/servicelifecycle/decide-estimate-lines/functional-spec.md)則允許同一張估價內有不同決定。

- **接待與車況**　依車牌找到前次保養、里程、車主描述和約定交車時間。用車身位置辨認進場時的刮痕或凹損。回看原本紀錄，避免把接車紀錄和追加費用混在一起。
- **車主授權**　手機逐項看工資、零件與保固。可先同意其中一項，保留或拒絕其他項目。新增估價要重新確認。金額只加總已選擇的內容。
- **維修與交車**　工位看到已同意、待料及可施工項目，覆核退回時保留缺失。交車時可對照同意紀錄、實際用料、完成工項和帳單。示範重點是服務交接和款項追蹤。
- **驗收情境**　發出多項估價，拒絕一項、核准一項待料服務，試著直接開工。到貨後派工，追加報價、覆核退回、再次覆核再收款。回車歷核對費用和里程，重整不能再扣料或重收款。

## 共通檢查

同一瀏覽器分頁模擬不同使用者，避免複製真實收件人、身分證件、信用卡或車籍。切換畫面後保留原本操作對象，回上一頁、重整、連按和取消都要檢查。其餘原則見[跨頁檢查](industry-workflows.md#跨頁檢查)。

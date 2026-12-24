# 泊岸旅宿設計研究與改版計畫

## 實際操作參考

- [Kamra 前台](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/front-desk.md)及[換房畫面](https://raw.githubusercontent.com/Kamra-PMS/kamra-pms/HEAD/docs-site/public/img/front-desk/change-room.png)。櫃檯以今日到店、在住房及應退房分流。換房時先比較房型、可住人數、價差與清潔情形，退房前先看未結金額。另查看[入住](https://raw.githubusercontent.com/Kamra-PMS/kamra-pms/HEAD/docs-site/public/img/front-desk/checkin-sheet.png)與[退房表單](https://raw.githubusercontent.com/Kamra-PMS/kamra-pms/HEAD/docs-site/public/img/front-desk/checkout-sheet.png)，以操作當下需要的日期、房號與餘款為優先。
- [Kamra 帳務](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/billing.md)與[客帳明細](https://raw.githubusercontent.com/Kamra-PMS/kamra-pms/HEAD/docs-site/public/img/billing/folio.png)。同一筆住宿可以有房費、加購、訂金、收款、折讓或退款。金額必須追溯至各筆來源，改房後保留已住夜數的原價。
- [Kamra 房務](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/housekeeping.md)及[手機檢查表](https://raw.githubusercontent.com/Kamra-PMS/kamra-pms/HEAD/docs-site/public/img/housekeeping/hk-checklist.png)。同一間房的退房、指派、完成整房和驗收分屬不同人員。驗收退回須能看到原因，住客到店前可直接從房務回到櫃檯。

## 空間和狀態

泊岸是九間客房的海邊旅館。沿用品牌海岸圖章及專案原有的露台圖片。以森林綠、暖白與墨色字呈現值班工作簿，訂房帶上用狀態文字、細線與色面區分房晚。房務頁以房號分列顯示清潔優先度，客帳用紙本結帳單的長相和易讀金額欄。手機用三天排房、可獨立開啟的客帳與房務工作清單。研究圖片只供參考。

| 工作區 | 使用者及操作 | 需要保護的規則 |
| --- | --- | --- |
| 排房日曆 | 逐日查詢空房，從房晚開單，前往已排旅客 | 退房當天可接下一組，入住當天仍須檢查上一組是否已退和清潔是否已驗收。 |
| 櫃檯 | 抵達、在住、退房與所有訂房查詢，改期換房、取消，處理交班 | 房晚不重疊、不可超員。已入住的換房不回寫前晚房號。未完成入住與退房須先處理。 |
| 客帳 | 收訂金、分筆收款、早餐加購、錯帳沖回、退款、列印明細 | 同筆交易不能重複沖銷。未清帳不能退房，取消訂房時退款資料留存。 |
| 房務 | 依房號指派、逐項清潔、驗收與退回 | 有人入住不得清空房，檢查項全數完成後才能送驗。驗收通過才開放下一組入住。 |

## 驗收路線

從 201 房今天抵達的楊書妤開始。前一位蔡依庭尚未退房，先看客帳並加購早餐，收款結清、退房、派工、清潔、驗收，從房務切回櫃檯辦理下一組入住。另試 301 房同日入住、跨既有訂單衝突、修改日期、收訂金後取消、在住房改到其他空房時的房價分攤與原房清掃。切換網址、上一頁、重整都能接續。預約、旅客與收款皆為本機模擬，無真實個資與付款。

## 日結與交班

另閱讀 [Kamra Night Audit](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/night-audit.md) 的抵達、退房及未完成工作阻擋，和[櫃檯現金盤點](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/billing.md#count-the-drawer-and-close-the-till)的支付方式分項。交班時先按營業日核對實收訂金、房款、退款、淨額與現金、信用卡、轉帳各自淨額。未到店客人已付訂金仍記在實收日。原路退款在退款日分項沖回，先前日結保留交班當時的住房與待辦。實際旅館的實體錢櫃盤點、金流、稅務及發票未納入示範。

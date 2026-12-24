# 湧器 YURA · 咖啡機支援

家裡的咖啡機不出水。使用者需要找到自己那一台的操作資訊、確認保固、描述狀況，以及知道下一個動作是等客服回覆或選擇收件時間。客服需要看到先前的對話、產品、回覆期限和已嘗試步驟，以免重複詢問。

## 同業介面觀察

- [Frappe Helpdesk 的收件匣](https://github.com/frappe/helpdesk/blob/develop/screenshot.webp)把主旨、狀態、優先度與分派並排。[工單活動](https://github.com/frappe/helpdesk/blob/develop/desk/public/ticketActivity.png)標出外部回覆與內部意見。客服畫面採同一串事件，但公開回覆和內部筆記要有不同輸入狀態、送出文字與顏色。顧客視角過濾所有私有資訊。
- [Odoo 回覆時限](https://github.com/odoo/documentation/blob/HEAD/content/applications/services/helpdesk/overview/sla.rst)依待處理階段與時限排序。本案每次等客服回覆時顯示期限，新增內部備註不得當成已答覆，等待顧客時則改顯示下一步。
- [Odoo 售後流程](https://github.com/odoo/documentation/blob/HEAD/content/applications/services/helpdesk/advanced/after_sales.rst)把退回與換貨憑單連回原始工單。[自助結案](https://github.com/odoo/documentation/blob/HEAD/content/applications/services/helpdesk/advanced/close_tickets.rst)讓顧客確認問題已解決。由客服提出收回方案，顧客選時段，同一張單兩端都能看進度，完成後再評分或重開。
- [ServiceFlow 保固服務](https://github.com/Jeevi-06-ui/serviceflow)依註冊產品決定保固、上門預約與回饋。此處只用已建好的虛構機型與地點，不需姓名、電話、地址或付款資料。
- 對照 [家用義式咖啡機生活實拍](https://github.com/jniebuhr/gaggimate/blob/master/docs/assets/gaggimate_poster.jpg)與[金屬機身產品照](https://github.com/nicolaskruchten/silvia/blob/master/silvia.jpg)，觀察杯子和機身比例、把手、旋鈕、蒸氣管、格柵與不鏽鋼反射。網站以本案重新生成的虛構 YURA 咖啡機表現，無網路圖片或遠端依賴。

## 設計與驗收方向

以產品與對話為顧客首頁。手冊只談外觀辨認及冷卻後安全使用，不提供拆機、測電、帶壓或高溫處理步驟。疑似危險狀況優先停止使用，交由專業人員處理。按鈕與短句都可操作，模擬規則未理解時需表明且能轉交。手冊、保固、對話可互相接續。

客服端直接切換到原單，公開留言後顧客可補充，雙端以本分頁共享的事件紀錄還原。另測重整、返回、撤改時間、收件、換貨與結案、內部資料隔離、重開及重複操作。所有對話與排程僅供展示。

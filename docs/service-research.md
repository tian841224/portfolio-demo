# 門診、排班與業務報價的設計研究

先從三個會跨角色交接的問題開始。掛了號的人想知道還要等多久，員工想知道換班有沒有生效，業務需要確認客戶簽的是哪一份報價。以下記錄規劃時參考的操作畫面、介面取捨和驗收情境。研究連結僅供對照，站內的名稱、資料和圖像皆另行創作。

## 門診掛號與候診

| 參考畫面或流程 | 設計決定 |
| --- | --- |
| [ERPNext 門診日曆](https://github.com/frappe/erpnext_documentation/blob/HEAD/erpnext_documentation/www/docs/v13/assets/img/healthcare/appointment_calendar.png)以時間、醫師和預約區間辨認可約位置。[旅醫排班](https://github.com/drhao/clinic-scheduler)將看診時段與人員安排放在同一個月曆。 | 選日期可看到當日各診的醫師和剩餘名額。選醫師時也能找到最近的可約日期，休診、已滿和預約截止要分開標。手機直接選上下午診，避免橫向捲動整個月曆。 |
| [Clinic Link 的掛號狀態](https://github.com/cyan92128505/clinic_link/blob/HEAD/src/domain/appointment/value_objects/appointment.enum.ts)包含已預約、報到、診中、看完、取消及未到。[Clinic Pacer](https://github.com/drpwchen/clinic-pacer)將預計進度及偏差放在最醒目的位置，計數本身不需病患資料。 | 用掛號憑證、報到隊列和候診看板呈現同一診次。就診者只需認得號碼、診間和前面等候人數。櫃檯可以處理現場插入、過號再報到，公用看板只顯示號碼。 |

**試走一次門診**　替虛構家人掛號，查詢、改期，確認原診釋出名額。切換到當診，在櫃檯報到、叫號、過號、重新排入。回看候診畫面與下一位的等候人數。檢查重複報到和已看完的號碼，切換另一診不應互相影響。所有示範都用範例身分，不需輸入真實病歷或證件。

## 員工排班與出勤

| 參考畫面或流程 | 設計決定 |
| --- | --- |
| [Odoo Planning](https://github.com/odoo/documentation/blob/HEAD/content/applications/services/planning.rst)支援未發布班次、職務資格、重新指派及拆班。 | 主管在週班表上對照每班需求與已排人力，員工在手機看自己的班次和待處理邀請。先預覽調整後的覆蓋人數與工時，再發布。移動班次另外提供點選式操作。 |
| [請假申請](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/time_off/request_time_off.rst)能區分整天、上午或下午並檢查同事的重疊時段。[審核](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/time_off/management.rst)區分申請與生效。 | 申請時先看可用餘額和受到影響的班別。主管可以找具備資格的代班人，退回時需留下原因。員工要看得出這一班還需不需要出勤。 |
| [Frappe HR 行動出勤](https://github.com/frappe/hrms/blob/HEAD/.github/hrms-attendance.png)強調當班動作。[Odoo 出勤紀錄](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/attendances/attendance_logs.rst)區分員工和管理員可見範圍。 | 把計畫工時和實際簽到紀錄分開。顯示缺卡的當天與補登原因，核准後才計入工時。示範用的規則、休息時間及假別額度需可查。 |

**試排一次代班**　送出半天假，查看人手缺口。測試重複排班與不符職務的候選人，改派可支援的同事後再確認兩人的班表。退回另一件申請，核對假額。補登漏刷時間、核准，再對照出勤報表。重整後再次核准不能重複扣假或累加工時。

## 企業客戶、商機和正式報價

| 參考畫面或流程 | 設計決定 |
| --- | --- |
| [Frappe CRM](https://github.com/frappe/crm/blob/HEAD/.github/screenshots/LeadPage.png)把往來紀錄、客戶資料和跟進事項留在同一個案子。[Odoo 預測](https://github.com/odoo/documentation/blob/HEAD/content/applications/sales/crm/performance/forecast_report.rst)按預計成交月份拆分。 | 待跟進的案子有日期和責任人，客戶名冊可反查多筆商機。看板和清單共用資料，月份、金額和成交機率可回查至來源案件。 |
| [從商機建立報價](https://github.com/odoo/documentation/blob/HEAD/content/applications/sales/crm/acquire_leads/send_quotes.rst)及[報價轉訂單](https://github.com/odoo/documentation/blob/HEAD/content/applications/sales/sales/sales_quotations/create_quotations.rst)保留客戶、報價品項和條件。[丟單紀錄](https://github.com/odoo/documentation/blob/HEAD/content/applications/sales/crm/pipeline/lost_opportunities.rst)保存未成交原因。 | 報價編輯器逐列顯示數量、折扣、稅額與合計。送出後保留那一版，修訂另開新版。客戶端看到可印的報價單，接受當前有效版本才轉訂單。報表拆開已成交、預估與流失。 |

**試談一份報價**　從公司名冊新增商機，安排並完成跟進，組一份多品項報價。模擬客戶退回調整，改一項數量和期限。對照前後版本與列印結果，驗證過期或被取代的版本不能簽回。確認新版僅轉出一張訂單，按月份核對金額。另選一案記錄未成交原因，再重新開啟。

三套系統的服務與通知都在展示分頁內模擬。手機、鍵盤、減少動畫和上一頁的共同檢查見[跨產業驗收](industry-workflows.md#跨頁檢查)。

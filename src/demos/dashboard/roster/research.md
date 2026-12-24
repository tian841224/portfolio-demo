# 班刻 ROTA 的排班與出勤研究

情境是一間每天都需要烘焙、咖啡及門市三項職務的街角麵包店。店長要看未補齊的時段，員工要知道今天是否還要上班。兩邊對同一班的認知必須一致。

## 排程畫面與發布

- [Odoo Planning](https://github.com/odoo/documentation/blob/HEAD/content/applications/services/planning.rst) 的週視圖按人員和日期排列，另列空班。職務可用於檢查任職資格，支援分班及重新指派。班刻固定一個上午及一個下午時段，各自需三種職務。桌面可以拖曳單一時段，也可點班次檢視資格和改派。手機依所選日期列出當天人力，每個操作都能靠點選完成。
- [Microsoft Graph 的 Teams 班次資料](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/resources/shift.md) 明確區分 draftShift 與 sharedShift。店長移動或清除班次只變更草稿。預覽要看得出每班換了誰、是否還有空缺、每個人的週工時有多少變化。發布後員工班表才更新。
- [Frappe HR 的班次查核](https://github.com/frappe/hrms/blob/develop/hrms/hr/doctype/shift_assignment/shift_assignment.py) 將同一天與實際時段重疊分開檢查。班刻允許同一人早、午兩段值不同職務。同一段不可兼顧兩站，不合資格、已請假或超過設定週工時者均會顯示原因。

## 代班與審假

- [Teams 代班](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/resources/offershiftrequest.md) 與[交換班次](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/resources/swapshiftschangerequest.md)是不同的操作。班刻提供前者，原值班者邀請同事承接一個時段。保留接班者和店長兩道決定，同事答應後仍要等店長確認才生效。
- [Odoo 請假](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/time_off/request_time_off.rst)、[主管核准或退回](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/time_off/management.rst)與 [Frappe 的可用額度](https://github.com/frappe/hrms/blob/develop/frontend/src/components/LeaveBalance.vue)提供申請前後的資訊層次。把請假拆成半天或全天，申請中與正式扣假分開。店長替每一段班找好人後一次核准，退回需交代理由。

## 手機打卡與工時

- [Frappe HR 行動打卡](https://github.com/frappe/hrms/blob/develop/frontend/src/components/CheckInPanel.vue)把最近一次紀錄和下一個動作放在一起。[出勤申請表](https://github.com/frappe/hrms/blob/develop/frontend/src/views/attendance/AttendanceRequestForm.vue)與[個人日曆](https://github.com/frappe/hrms/blob/develop/frontend/src/components/AttendanceCalendar.vue)則分開處理更正和查閱。班刻用時間刻度與壓印式指針呈現打卡，員工可以單手確認上下班並看當日紀錄。
- [Odoo 出勤紀錄](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/attendances/attendance_logs.rst)、[Frappe HR 工時表](https://github.com/frappe/hrms/blob/develop/.github/hrms-attendance.png)和 [Teams timeCard](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/resources/timecard.md)區分計畫、實績、休息及修改前的資料。班刻缺一端的出勤不先推算工時，補登需留下原因與原紀錄，核准後才計算。每張報表能回看依據，也能下載中文 CSV。

## 視覺與驗收

參考的畫面僅作互動與資訊層次研究，未匯入外部素材。班刻以石墨字、焦糖橘指針及對應工作站的色條呈現班別。職務、狀態和異常都會以文字標明。計時圖案與標誌用原創 SVG 和 CSS 繪製。店名、員工、時間與規則均為模擬，沒有第三方帳號或打卡權限。

驗收時先從未排的半天班找到可用人員，對比發布前後；再用員工身分申請半天假、指定代班、補登。測試同事拒絕、候選人已另有排班、資格不符、撤回與重整重送。最後從出勤明細核對休息、加班分鐘與 CSV，不做真實薪資或法規判定。

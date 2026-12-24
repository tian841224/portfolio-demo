# 禾晴門診的掛號與候診研究

## 同業工作畫面

- 查閱 [旅醫門診排班](https://github.com/drhao/clinic-scheduler) 和 [ERPNext 醫師預約日曆](https://github.com/frappe/erpnext_documentation/blob/HEAD/erpnext_documentation/www/docs/v13/assets/img/healthcare/appointment_calendar.png)。前者以日期、醫師和休診狀態管理排班，後者用同一時間軸的區段表達診次。實看行事曆與可約時段畫面後，把病人需要的資訊精簡為七天、上午與下午診、診間與剩餘名額。另提供從醫師回查日期的入口。
- [Clinic Link](https://github.com/cyan92128505/clinic_link) 在公開說明和[掛號狀態列舉](https://github.com/cyan92128505/clinic_link/blob/HEAD/src/domain/appointment/value_objects/appointment.enum.ts)區分網路預約、現場掛號、已報到、診中、完成、取消及未到。禾晴在「報到」與「診中」之間增加叫號確認，才能讓過號後本人到櫃檯重新排隊。
- 實看 [Clinic Pacer 的正常與落後畫面](https://github.com/drpwchen/clinic-pacer#clinic-pacer)，大字、剩餘人數和時間的關係可以協助工作人員迅速判讀。公用看板只公布號碼和診間進度。等待資訊依當下實際排隊位置顯示，不以掛號號碼相減估計。資料不涉及病歷、聯絡資料或醫療判斷。

## 模擬流程與驗收

1. 家庭成員從日期或醫師查找上午診或下午診，遇休診、網路額滿或已截止可以換日。選擇範例身分和初複診後再確認，不輸入真實證件資料。
2. 在家庭掛號紀錄查到每張憑證。改期先保留原診，確認新時段時一併核對容量和同時段衝突，成功才釋出原名額。取消前要確認。已報到、已看完和已取消的號碼不能重複使用。
3. 從掛號單進入模擬櫃檯，讓該診獨立開診。每一診可報到、追加現場掛號、依序叫號、進診和看完，也可將叫到但未出現的號碼標為過號。過號回來保留同一個號碼，重新排到隊尾。
4. 看板與憑證共用同一份隊列，區分等候、叫號、過號與看診。公用看板不顯示家庭成員和掛號內容。切到另一診不能影響原來進度。
5. 分頁重整可回查掛號與處理歷程。設計獨立的模擬時鐘，櫃檯可預演日後的開診，不影響其他日期。所有時間、醫師、家庭、名額和門診流程都是範例，無實際預約、報到或醫療功能。

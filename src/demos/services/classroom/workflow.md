# 橡果國小　從家長聯絡簿到導師點名簿

## 同業實看與取捨

- [清水國小五年丙班的網站結構](https://github.com/evanchi1111-sys/class3)把當日功課、攜帶物品、活動及過往公告分開。[Gibbon 每日摘要](https://github.com/GibbonEdu/core/blob/HEAD/resources/templates/cli/parentDailyEmailSummary.twig.html)依學生呈現出席和功課。橡果國小把日期與孩子放在最前面，給家長一張有項目勾選、通知回條和簽閱位置的當日聯絡簿。一次只看一個孩子。
- [班級早修小幫手](https://github.com/arthur0213-tech/class-morning-helper)的日期切換、補打卡和出席統計，及 [ERPNext 整班點名](https://github.com/frappe/erpnext_documentation/blob/HEAD/erpnext_documentation/www/docs/v13/user/manual/en/education/student-attendance-tool.md)的群組操作，啟發教師一次補齊尚未點名的人，明確保留遲到、缺席與已准假學生。狀態顯示文字，避免僅靠顏色辨識。
- 閱讀 [ERPNext 請假邏輯](https://github.com/frappe/erpnext_documentation/blob/HEAD/erpnext_documentation/www/docs/v13/user/manual/en/education/student-leave-application.md)並檢視[假單填寫](https://github.com/frappe/erpnext_documentation/blob/HEAD/erpnext_documentation/www/docs/v13/assets/img/education/student-leave-application.png)及出席明細畫面。選用全日假單，提出申請時不覆寫出缺席。教師核准時保存原來的點名結果，假單撤銷後恢復。

## 驗收路徑

1. 家長可從兩個虛構孩子之間切換，依日期查看功課、攜帶物品和通知回條。功課逐項完成，聯絡簿簽閱和活動回覆是不同動作。另一名孩子的進度獨立。
2. 送出全日假單，拒絕重疊時間。導師可核准或退回，退回需寫原因。批次點名只能填入尚未點名的狀態。家長撤回申請、教師撤銷核准及出席更正要保留紀錄。
3. 導師發布作業與有期限的回條，查看各自已讀、繳交與回覆統計。家長在手機端閱讀、勾選、回覆及簽閱，重新整理後仍可回查。更正回條後要求重新確認，保留舊版本及回覆，不把舊同意轉給新內容。
4. 模擬日期獨立於正在翻看的日期。過期回條不能靠切換到舊頁再次送出。老師可延長期限並發新版本，家長可以回到孩子自己的紀錄查看。所有人名、出席、請假和通知僅為本機示範，無真實聯絡或傳送。

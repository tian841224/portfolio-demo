# 合席設計家具 · 招募週曆

這週要替家具設計與材料開發主管排面談。候選人送來的幾份案例都還有細節想問。主管與另一位同事一起出席，若到場面談還需要一間會議室。人資在約時間前先讀作品和主管意見，確認雙方行事曆、候選人意願和場地後再發邀請。

## 研究紀錄

- [Odoo 招募流程](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/recruitment/recruitment_flow.rst)將申請資料、初審、面試與聘用分階段處理。從 [OpenCATS 候選人頁面](https://github.com/opencats/OpenCATS/blob/master/modules/candidates/Show.tpl)查閱履歷、附件、內部筆記和異動紀錄如何集中。這裡以履歷旁的原創製圖呈現求職作品，讓主管直接查讀設計限制與候選人自己的取捨。可並排比較相同職缺的兩件作品。
- [Odoo 的面談日曆](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/recruitment/schedule_interviews.rst)允許把多位面試官的行事曆放在同一個時段上檢視。[Cal.com 的時段測試](https://github.com/calcom/cal.diy/blob/main/packages/features/busyTimes/services/getBusyTimes.test.ts)涵蓋前後緩衝、多人忙碌和改期。此處每場 60 分鐘，鄰場至少相隔 30 分鐘。受邀待回覆仍會占用面試官與場地，改期或取消會釋出。每格須能查看不能安排的原因。
- [Frappe HR 面試意見](https://github.com/frappe/hrms/blob/develop/hrms/hr/doctype/interview_feedback/interview_feedback.json)分別關聯應徵人、面試、面試官及技能。本案讓兩位面試官各記錄一份工作案例觀察與待釐清項目。所有人事決定都由操作人做出，不計算錄取分數，不根據個人特徵排序。
- [Odoo 聘用邀請](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/recruitment/offer_job_positions.rst)預覽條件後交給候選人回覆。[婉拒理由](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/recruitment/refuse_applicant.rst)區分內部記載與對外通知。求職者頁僅呈現本人提交材料、邀請和公開結果。聘書待覆時保留一個職缺，婉拒才釋出。

## 驗收方法

1. 檢視初審後的設計師案例，點選排程檢查主管、第二位面試官與場地，發出邀請。切換應徵者端要求改期，確認舊時間釋出、偏好日可見，再邀一次並接受。
2. 模擬會談後兩人分別寫意見，檢查另一人尚未填寫時不能寄聘書。讓人資決定提出條件或婉拒，來回查看雙方可見範圍、剩餘名額。確認同一場不重複邀約或回覆。
3. 從對外職缺表選擇虛構履歷投遞，回到人資作初審、比較與決策。測試手機、重整、深連結、資料損壞和重設。無真實履歷上傳、寄件或個資收集。

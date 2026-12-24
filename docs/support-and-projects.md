# 售後客服、面試與工程驗收的設計研究

一台故障的咖啡機、一位應徵者、一處沒補好的牆角，都需要有人接續處理。設計從接手者會問的第一個問題開始。以下整理產品公開文件、操作畫面與驗收情境。作品的品牌、人物、單據與影像均為原創，來源連結只供比較操作方式。

## 家電售後服務

使用者剛在首頁試過排除故障，客服接手時應該已經知道是哪一台、試過什麼、現在還有什麼問題。兩邊共用一張服務單，各自看到工作需要的資訊。

| 觀察來源 | 設計取捨 |
| --- | --- |
| [Frappe Helpdesk](https://github.com/frappe/helpdesk) 的[服務單紀錄](https://github.com/frappe/helpdesk/blob/HEAD/desk/public/ticketActivity.png) | 顧客從機身、機型或故障現象開始。客服從待回覆的收件匣開始。保留每一步排查結果，公開回覆與內部註記有各自的輸入狀態。 |
| Odoo 的[售後處理](https://github.com/odoo/documentation/blob/HEAD/content/applications/services/helpdesk/advanced/after_sales.rst)與[服務期限](https://github.com/odoo/documentation/blob/HEAD/content/applications/services/helpdesk/overview/sla.rst) | 以機型、購買日和故障類別提示保固狀態，讓接案者分辨待接手、等待顧客提供資料和即將逾期的案件。 |
| [結案規則](https://github.com/odoo/documentation/blob/HEAD/content/applications/services/helpdesk/advanced/close_tickets.rst)與 [ServiceFlow](https://github.com/Jeevi-06-ui/serviceflow) | 結案後仍能回看處理內容。將服務評價和問題是否解決分開，避免把一則回覆當作已完成維修。 |

**試走未解決的故障**　從說明書試一項安全的檢查，選擇問題仍在，再轉接客服。切換角色後核對型號與先前步驟。先內部註記，再回覆顧客。用顧客身分重新整理，只能看到公開內容。遇到漏電等風險應直接停用並交由維修人員處理。

## 招募與面談

招募人員在意下一個空檔。面試官需要職務要求、這一輪的問題和證據。應徵者等待的是確定的時間與地點。用同一筆應徵紀錄連起三者，避免把改期當成另一次面試。

| 觀察來源 | 設計取捨 |
| --- | --- |
| Odoo 的[甄選流程](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/recruitment/recruitment_flow.rst)和[安排面試](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/recruitment/schedule_interviews.rst) | 職缺看板追進度，週曆查時間。安排前顯示既有面試、所需時長和衝突對象，改期成功才釋放原時段。 |
| Frappe HR 的[面談回饋欄位](https://github.com/frappe/hrms/blob/HEAD/hrms/hr/doctype/interview_feedback/interview_feedback.json) | 每輪評語記錄相關能力、工作實例與待確認事項。區分草稿和已提交回饋，評分只協助面談小組討論。 |
| [錄取邀請](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/recruitment/offer_job_positions.rst)和[婉拒處理](https://github.com/odoo/documentation/blob/HEAD/content/applications/hr/recruitment/refuse_applicant.rst) | 保留做決定的人、時間與理由。由使用者確認每次推進或結束，對外訊息預覽不含內部討論。 |

**試走面試改期**　替不同人選指派同一位面試官，試排重疊的半小時，確認第一場仍在。改約一個可用時段，回看兩人的紀錄與週曆，填寫回饋後再決定下一步。檢查手機是否可以不靠拖曳完成操作。

## 室內工程點交

同一戶裡可能有三扇同色的門。師傅需要知道是哪一扇、哪一側、缺失長什麼樣子。複驗者則必須能對照原有問題，知道誰曾經在哪一天回報過什麼。

| 觀察來源 | 設計取捨 |
| --- | --- |
| [OpenProject 的 BIM 缺失單與視角](https://github.com/opf/openproject/blob/HEAD/docs/bim-guide/bim-issue-management/README.md) | 平面圖、明細和工項都對應同一個編號。放大檢查後返回原位置，手機也能直接由房間清單進入。 |
| [なおしノート](https://github.com/shunsoco-stack/construction-punch-list) 的修繕及複驗流程 | 點交者標示位置、指定工種與期限。施作者回報完成後交給複驗者，退回時附上原因，留下每次處理紀錄。 |
| [工程品質紀錄](https://github.com/constructelligence-lab/construction-project-records)及 [SiteLens](https://github.com/devMuhammad05/SiteLens) 的分區照片 | 對照同一處的原始照片、修繕照片與文字紀錄。按樓層、房間與責任範圍清點未結案項目，交付時仍能回查每一項。 |

**試走退回與複驗**　在平面圖找到一處缺失，查看現場近照並派工。第一次送驗時退回，確認指標、未結案數和報表仍保留。第二次通過後核對前後照片、原因及兩次日期，確認其他房間的項目沒有被一併結案。

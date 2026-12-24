# 適居｜從生活配對到試養交接

## 公開案例觀察

- [PawMatch](https://github.com/acm-projects/PawMatch)用問答、配對與收藏協助領養人逐次縮小範圍。適居保留每日陪伴、獨處時間及家中動物條件，讓每個配對項目可核對。家中的貓能否與狗共處、白糖是否適合爬樓梯，應該讓領養人知道具體原因，不能只看一個分數。
- [WOOF 首頁](https://github.com/hratx-blue-ocean/WOOF/blob/HEAD/media/HomePageScreen.png)和[認養頁](https://github.com/hratx-blue-ocean/WOOF/blob/HEAD/media/AdoptPage.png)以照片先認識個體，再按生活條件找合適的動物。收藏需要連回正確的動物與其聯絡流程。[Purr-fect Match 的篩選](https://github.com/BAANG/Purr-fect-Match/blob/HEAD/public/assets/img/readme-images/screen1.png)、[個別資訊](https://github.com/BAANG/Purr-fect-Match/blob/HEAD/public/assets/img/readme-images/screen2.png)和[詳細資料與機構](https://github.com/BAANG/Purr-fect-Match/blob/HEAD/public/assets/img/readme-images/screen3.PNG)提供照片、基本資料與下一步的排列參考。適居採一隻動物一篇生活記事，照片與簡要日常並排，讓人可以先了解個性和需求再預約見面。
- [Animal Shelter Manager 的動物檔案](https://github.com/sheltermanager/asm3/blob/HEAD/doc/manual/animals.rst)包含性格、費用、介紹與照護記錄。[預約列表](https://github.com/sheltermanager/asm3/blob/HEAD/doc/manual/images/adoption_coordinator_reservation.png)保留申請對象與人員的關聯。適居會把動物 ID 與會面、試養資料綁定，切換相簿時不會誤用上一位動物的申請。
- [ASM 的試養流程](https://github.com/sheltermanager/asm3/blob/HEAD/doc/manual/movements.rst)對同一隻動物建立一次有效交接，用[試養截止日期](https://github.com/sheltermanager/asm3/blob/HEAD/doc/manual/images/move_trial.png)和[試養名單](https://github.com/sheltermanager/asm3/blob/HEAD/doc/manual/images/move_trial_book.png)支援後續追蹤。期滿時需主動聯繫飼主，討論正式領養或交回。適居在七天試養後保留完整紀錄，讓家庭可明確選擇後續安排。

## 個別設計決策

- 預算分為一次性用品與每月生活花費，搭配既有動物相處條件和照護重點。所有金額都是虛構案例的示範假設，不代表真實機構收費。
- 預約前可自由看相簿、收藏與配對。見面後才會出現試養準備事項。確認交接前可退出流程，已接回時改為安排返家交接，保留已做的紀錄。
- 採用原本站十二張原創生成的動物照片。外站圖只作流程與層次研究，沒有複製相片或動物資料。

## 驗收情境

依條件找到適合的貓咪，對照其他夥伴的照顧費用與環境，再安排見面。測試滿額時段、重新選日、改約其他動物時先取消變更與再確認。見面後勾選動物專屬準備項目，驗證不同動物不能沿用進度。試養中記錄日常，確認重整後仍可繼續。分別走過期滿後續與提早交回，檢查已完成紀錄、現有動物與下一步一致。

# 逐頁採購文件工作區設計筆記

## 實際操作參考

- [Paperless-ngx 使用說明](https://github.com/paperless-ngx/paperless-ngx/blob/main/docs/usage.md#document-list)及[文件清單畫面](https://github.com/paperless-ngx/paperless-ngx/blob/main/docs/assets/screenshots/documents-table.png)讓承辦人依對象、標籤、編號過濾，進入單一文件詳細資料時仍可辨識文件與版本。此案改採採購案與發包商編號，來源清單同時顯示報價日、效期、當前使用的文件。
- [kotaemon 多文件問答](https://github.com/Cinnamon/kotaemon#features)及其[提問](https://github.com/Cinnamon/kotaemon/blob/main/docs/images/chat-tab-demo.png)、[證據預覽](https://github.com/Cinnamon/kotaemon/blob/main/docs/images/preview.png)畫面分開顯示來源、問答與文件內證據。採購承辦人需要知道數字出自哪一版、哪一條。每段回答帶有文件編號與頁碼，按下即定位報價本文，能在該條標記核對或待釐清。
- 本案依照這些操作自行設計欄位、文件與互動。外部程式和截圖均不嵌入作品。圖稿、商標、報價及條款為虛構原創內容。

## 從問題到採購比較表

1. 以海線建築季導視採購案開場。文件庫可查其他案件的估價單，決定本次比較來源。每案的問題、待查條款和簽約清單獨立保留。
2. 提問支援常見問題、原問題修改重問，以及供應商、金額、品項、交付與保固等範例。不在文件範圍的資訊要明確提示。更改選用文件後保留原回答，註明原來的範圍，允許按新範圍重新問。
3. 點引用會打開明確的文件和頁碼，自動定位條款。手機能按返回回到剛才那個問題。原文可縮放和翻頁，完成核對或標記存疑後，文件、回答與比較表顯示相同進度。
4. 比較表保留各來源的數據、頁碼與狀態，可集中處理存疑項。勾選簽約前檢查事項後能下載試算表檔案。若來源不足以比較，提供明確切換入口。
5. 文件與條款可透過網址回到同一位置。已確認內容保存在分頁，重整可接續。重設需二次確認。使用本地規則做摘要與查詢，不上傳文件，不將未查證金額當作事實。

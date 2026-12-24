# 日日堡 BUN DAY 自助點餐研究

## 一份套餐，三種工作

自助機排隊的人要能一眼看出套餐包含什麼，配餐改成別款要多付多少。後場各站需要清楚的品項和數量，取餐的人只需要記住自己的號碼。

- [Odoo 自助點餐與機台設定](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/self_order.rst) 將內用、外帶、付款時點及可用裝置納入流程。Odoo 的實體自助機不支援現金，日日堡沿用本專案現金投入示範，視為配備收鈔模組的機型，付款時仍以信用卡為優先。
- [速食機台畫面實作參考](https://github.com/inthej/mcdonalds-kiosk/blob/master/McKiosk01.png) 將品項按類別排列，選餐與訂單核對分區，直式機台在底部留出確認和取消的位置。日日堡採可點選配餐的橫向套餐組圖和固定總計操作區，讓手機也能同時核對規格和金額。使用自繪商標與本專案原有商品攝影。
- [BurgerScreen](https://github.com/raultejada24/self-order-burger-kiosk) 的[付款流程](https://github.com/raultejada24/self-order-burger-kiosk/blob/main/src/screens/PurchaseScreen.java) 先彙整訂單，再提示感應卡片，成功才產生廚房單與號碼。日日堡將付款失敗、重試、返回修改與已付款安全返回列為測試重點。
- [資料助秘早餐店](https://github.com/achir1015/zms-breakfast) 會把套餐分配到不同工作站，尖峰時能看各品項待做總數。[Food Kiosk](https://github.com/raam221027/Food-Kiosk-Self-Ordering-System) 分開顧客點餐、店員收款、後場製作和管理。日日堡將漢堡、配餐、飲料拆開製作，並保留同一筆套餐的關聯。
- [Odoo 備餐顯示器](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/preparation.rst) 與[取餐螢幕](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/preparation/order-status-screen.png) 分別顯示工作進度與公開狀態。日日堡在公開螢幕只顯示製作、待領的號碼，付款、品項和顧客資料不會出現在螢幕上。

## 驗收方向

1. 用餐方式與品項切換時不丟掉訂單。調整套餐時有完整的選項、加價和合計。改數量、返回選餐及同配方合併均須正確。
2. 付款未成功可以原單重試。付款後回到下一單，瀏覽器返回和重新整理不得重複扣款或重現上一位顧客的明細。
3. 店員檢視各站還有幾份，調整錯做品項後能重新叫號。取餐看板和後台共用同一份工作狀態，取餐完成後消失。庫存依實際配餐扣料。
4. 研究對象的畫面與素材只作流程參考。沿用已提交的十四張原創餐點照片，沒有下載的商品圖、商標、字樣或外部服務。

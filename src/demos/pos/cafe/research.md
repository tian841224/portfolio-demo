# 日隅 hibi 工作流程研究

## 從櫃檯到吧檯

在尖峰時段，客人可能先加點兩杯，再改其中一杯的奶種，最後改成外帶。櫃檯需要快速確認規格與總額。付款後，咖啡師關心的是下一杯要用哪種奶，烘焙人員則要知道麵包是否回烤。即使餐點已做好一半，顧客看到的仍然是一個取餐號。

- [晤光咖啡點餐系統](https://github.com/Ian3738/coffee-pos) 包含溫度、尺寸加價、甜度與數量，出單後分待處理、製作中、可取餐、已完成。每次送出保留品名與當下單價，後續改價不影響歷史。日隅會把同款不同配方分開，保留交易時的規格。
- [BUY 咖啡 POS](https://github.com/Xiaoliu0921/WebApi-BuyCafePosSystem) 將顧客、櫃檯與廚房分開。[CHINNAKORN Cafe](https://github.com/pngkcwtk/Chinnakorn-Cafe) 把咖啡師的製作佇列與庫存監控放在工作站，讓點單者與製作者各自操作。日隅讓同一筆交易流向不同工作區，顧客只能看到進度與號碼。
- [Odoo 製作畫面](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/preparation.rst) 依商品分類分流訂單，可看階段、各站數量、處理時間和逾時提示，並能撤回誤操作。研究了[製作單畫面](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/preparation/preparation-display-cards.png)與[取餐螢幕](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/preparation/order-status-screen.png)，後者以大號碼呈現已好和即將完成的單。
- [Odoo 收銀與交班](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/use.rst) 把開班備用金、交易、已付款訂單和關班實點分開處理。[fuint 收銀畫面](https://github.com/fushengqian/fuintCatering/blob/HEAD/assets/cashierV1.png) 與[付款畫面](https://github.com/fushengqian/fuintCatering/blob/HEAD/assets/cashierV2.png) 可直接查看點餐總額，付款時提供多種方式和應付數字。

## 設計與驗收方向

1. 點單與明細保持在同一個工作平面，優先呈現選項差異、備註與最後金額。窄版也要能即時核對購物明細，不把找零藏在其他分頁。
2. 付款後製作單依品項拆到咖啡及烘焙工作站。同一張單多杯可逐杯標記，未完成時不得叫號，做錯可撤回重製。
3. 獨立的大字取餐螢幕只顯示等待、可取餐的號碼。取餐完成後移出，切回工作區可看歷程。重新整理和回上一頁保留這個分頁的進度。
4. 留下撤單原因和交班實點差額，後台庫存、會員、報表與角色權限沿用同一份訂單資料。營業額和叫號必須能追到同一筆記錄。

研究照片和其他產品的介面僅供觀察，網站保留先前已提交的十二張原創飲品與甜點圖。所有收銀、備餐和店務均在瀏覽器展示，沒有實際刷卡、列印或對外叫號。

# OUTLINE 台北店收銀與售後

## 實際查閱

- [Open Source Point of Sale](https://github.com/opensourcepos/opensourcepos/blob/master/README.md) 把銷售登記、進貨和庫存報表串在一起。保留每次進出、調貨與原交易關聯；櫃檯的可售數要扣掉其他待結訂單。入庫之後才可售出。
- [Odoo 19 商店結帳與條碼](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/shop.rst)、[收銀工作畫面](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/use/pos-register.png)將收銀明細、商品查找與條碼並列。此店重點是衣架旁比對尺寸，桌機將單品與同款各色列成尺碼矩陣，手機依款式和色號縱向排列。
- [Odoo 商品規格](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/sales/products_prices/products/variants.rst)與[變體清單](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/sales/products_prices/products/variants/variants-page.png)按顏色、尺寸區分不同可售量。一個條碼對應一個顏色和一個尺寸，任何倉別或銷售操作都要指定到這一層。
- [Odoo Return and refund products](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/use.rst)從已付款原單選商品和件數，確認退款再產生關聯憑證。此案採原路退款，換貨可指定替代商品並確認差額。保留原單和各次退換單，限未退數量。
- [Odoo 手機收銀介面](https://github.com/odoo/odoo/blob/19.0/addons/point_of_sale/static/src/app/screens/product_screen/product_screen.xml)讓品項獨立捲動，底列保留訂單操作。OUTLINE 在橫向短畫面將查庫存與調貨併入上方門市選單，讓清單多容納一排尺碼。依照 [W3C C43](https://github.com/w3c/wcag/blob/main/techniques/css/C43.html) 保留固定表頭與鍵盤焦點框的捲動空間。

## 角色與狀態

店員按條碼直接加單或從版型選顏色尺寸，可暫存整單替試衣顧客保留商品。中山倉可調貨，送出後減少倉庫可用量，到店點收才增加門市現貨；未收前允許撤回。收銀看可售量，後台看實際在手量與預留量。

主管由已售憑證選退換品，填原因，確認應收或應退後同步調整庫存、點數、營收與交班。折扣由原單未退商品重算，差額一次分配，不會因小額多退而多扣。全單作廢限沒有退換記錄的原單，發票作廢沿用後台既有單憑證狀態，兩者分開。

本地分頁保存營業資料。手機重整應能從庫存、調貨與查原單回到同筆資料。切換只能瀏覽的角色時不會授予進出貨、折扣或退換權限。原型和文件僅作流程比較，不把網路圖片放入網站。

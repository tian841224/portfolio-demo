# 合間 MODU ・量尺、編排與估價研究

## 觀察到的工作方式

- [Cabinet Studio](https://github.com/gervdalius-droid/cabinet-studio) 的[專案畫面](https://github.com/gervdalius-droid/cabinet-studio/blob/HEAD/docs/screenshot.png)讓工作空間、單元櫃、旋轉視圖與出圖共用模型。量尺用的淨寬與櫃體外寬都要標示，平面上也要看得到牆與前方障礙。
- [Shelf Configurator 操作圖](https://github.com/js1251/shelf-configurator/blob/HEAD/preview/preview01.png)把零件與尺寸疊在家具上，尺寸與櫃體可直接對照。合間準備分開立面與俯視圖，以原始公分資料縮放，標示放置空間、門片活動範圍和通道。
- [Spatial 產品頁](https://github.com/AnuOuseph/Spatial-AR-Furniture-Configurator/blob/HEAD/images/image1.png) 將材質和環境控制集中到模型旁，保留獨立操作空間。[Modular Furniture Configurator](https://github.com/rubyluba/modular-furniture-configurator)從模組規格整理板材、門片、抽屜、尺寸與估價。這些網站只作操作參考，合間使用自己建構的幾何、光影與材質。
- 量尺、伸出距離、組裝費與防傾倒五金均依本案展示模型及假設規格設計，不能當作實際施工建議。

## 預計流程和例外

1. 先量放置空間。輸入牆面寬、高與離對面障礙的深度，選擇台面矮櫃、客廳收納或高書櫃作起點。尺寸不明可採展示值。選擇不同樣式要能在同一位置比對比例。
2. 編輯櫃體。從立體模型或正面圖直接選格，切換開放、層板、掀門與抽屜，保留獨立面材。可調列層寬深及框架，試開門片並復原。無法使用 WebGL 仍應能完成整個操作。
3. 安裝檢查。用立面圖檢查淨寬與淨高，以俯視圖檢查開啟範圍及通道。指出實際差幾公分和衝突格位。能縮減列層或換淺櫃時，先說明改動再套用。確實沒有辦法放下，要能回去改尺寸。
4. 保留獨立版本。複製目前方案，編輯新的組合，比較原始尺寸、格位和費用；套用舊方案應能復原。重新整理頁面仍能從同一工作點接續。
5. 報價與交付。確認安裝方式、運費、安裝費與配件，明列格位及差額。匯出獨立可列印估價單，金額須與設定及版本比較相同。未通過尺寸檢查時不得當作可安裝方案匯出。

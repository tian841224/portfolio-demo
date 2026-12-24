# 日向小宅 HINATA

這是台中市西區虛構建案的靜態看屋示範。朝木與暮禾各有三戶，價格、坪數、樓層、可售狀態都只用於體驗。兩種格局分別共用各自的四張空間示意，沒有實際房屋或銷售聯絡人。預約僅在 React 記憶體中保留一筆，離開頁面即清空。

1. 預設從客廳開始 3D 漫遊。按住 ↑ ↓ 前進或後退、← → 轉向。用滑鼠或手指拖曳畫面環視。也可用 W、S 前後移動，A、D 左右平移。手機直接點按或按住畫面下方的方向鍵。
2. 平面圖的橘色箭頭是目前位置，扇形表示朝向與水平視角。點選五個房間可直接到達。「回到起點」會將位置和視角重設到客廳。兩種格局皆以平面圖的座標配置牆面與家具，行走時會避開障礙。
3. 在「空間照片」模式，點平面圖上的房間、用照片下方的箭頭，或在照片上水平滑動，亦可放大檢視。每戶有四張示意照片，衛浴僅於漫遊中提供。未支援 WebGL 2 的裝置會自動改用照片。插圖、照片和三維家具都是裝潢示意。
4. 在「篩選戶別」調整總價上限與可售狀態，可打開已售戶的格局。從「比較戶別」挑兩戶，對照總價、每坪單價、房數、坪數和朝向。每坪單價用總價除以建坪。
5. 選取可售戶別，再選日期和時段。每筆示範預約可改期或取消。要換戶預約，請先從「我的預約」取消現有時段。

## 設計參考

- [Real Estate Website](https://github.com/AAYUSH412/Real-Estate-Website) 將價格篩選、房屋照片與看屋需求串接。此處讓訪客在同一頁依預算和銷售狀態切換戶別。
- [PropertyWebBuilder](https://github.com/etewiah/property_web_builder) 的多條件搜尋與買方比較情境，轉化為可自行切換兩欄的戶別比較表。
- [House Planner](https://github.com/egmalt/house-planner) 對門扇、窗戶、家具與空間邊界的處理，作為平面圖資訊層次的參考。此處平面圖為自繪 SVG 示意，無法作為實際丈量依據。

## 圖像來源

本專案以 OpenAI 圖像工具原創生成兩間住宅的示意照片。朝木的客廳使用獨立大圖 `living.webp`，其餘空間從 `east.webp` 顯示對應區域。暮禾的四個空間使用 `west.webp`。商標和平面圖自行繪製，目錄縮圖截自本作品在瀏覽器中執行的畫面。

室內模型、相機與光影使用 Three.js 製作。窗景 `canopy.webp` 及橡木 `oak.webp`、胡桃木 `walnut.webp`、棉麻 `linen.webp`、石灰岩 `limestone.webp` 材質皆以 OpenAI 圖像工具為本作品生成。

窗景的取景參考[台中街道樹蔭與建築的實拍](https://github.com/mtc98/map/blob/main/assets/images/image9.jpeg)，從住戶樓層重新構想樹梢、遮陽板和陽台的前後關係。材質比對 ambientCG 的[木材](https://github.com/fabien-michel/sweethome3d-textures-ambientcg/blob/main/previews/Wood.webp)、[布料](https://github.com/fabien-michel/sweethome3d-textures-ambientcg/blob/main/previews/Fabric.webp)和[石材](https://github.com/fabien-michel/sweethome3d-textures-ambientcg/blob/main/previews/Marble.webp)樣本的紋理密度與亮度。上述連結只供設計參考，網站使用本專案重新生成的圖像。

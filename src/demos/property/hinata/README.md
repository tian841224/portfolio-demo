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

## 室內漫遊的設計與重製

- [永和住宅](https://github.com/twd040517-a11y/nagi-design/blob/HEAD/Images/yonghe-residence-serene-light-1.jpg)與[淡水住宅](https://github.com/twd040517-a11y/nagi-design/blob/HEAD/Images/tamsui-hongfengqing-arch-curves-3.jpg)的窗紗、採光與天花收邊，作為雙層窗簾、遮簾盒與牆角明暗的參考。
- [木柵](https://github.com/yulife1289-dev/chihchiehlai-portfolio/blob/HEAD/assets/projects/muzha-yuanli/10.jpg)、[南京](https://github.com/yulife1289-dev/chihchiehlai-portfolio/blob/HEAD/assets/projects/nanjing-xie/01.jpg)及[國泰](https://github.com/WayneWang-design/waynewang-design.github.io/blob/HEAD/uploads/guotai/02.jpg)的室內實拍，用於比較木作接縫、櫃體尺度、走道寬度和局部照明。模型以參數化幾何自行搭建，沒有載入案例照片。
- 三維空間與平面圖共用 400 × 262 座標。A 戶約每公尺 35.4 單位，B 戶約每公尺 31.8 單位並左右鏡射。行走碰撞使用牆和家具的簡化包圍盒，室內配置及採光皆為示意。
- 兩戶分別預先計算窗外日光、室內燈具、接觸陰影與五次漫反射。瀏覽器讀取 2048 × 2048 的 `light-east.webp`、`light-west.webp`，再隨相機即時繪製紋理、表面光澤及衛浴鏡面。光照圖不含相機視角，每個位置均可自由轉向。

### 更新光照圖

移動建材、家具或燈具時，請在專案根目錄手動執行 `bash src/demos/property/hinata/bake/relight.sh`。一般安裝、建置、瀏覽不需要此步驟。離線工具使用 Node 24、包含 OpenMP 的 C++17 編譯器、Embree 4 開發檔及 ImageMagick 的 `convert`。程式在暫存目錄匯出場景並編譯，成功後覆寫兩張光照圖，不會把編譯檔打包進網站。預設使用 2 個執行緒、每個有效像素 92 條間接光採樣射線，可用環境變數 `OMP_NUM_THREADS` 和 `SAMPLES` 調整。若變更燈具位置，需同步修改 `bake/bake.cpp` 的光源座標。若光照圖容量超出，請先調整 `irradiance.ts` 的分配或個別模型的取樣密度。

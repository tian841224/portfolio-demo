# 日向小宅 HINATA

台中市西區一棟虛構住宅的看屋體驗。朝木、暮禾兩型各三戶，同一格局共用一組裝潢示意，不隨樓層變更窗景。坪數、售價、供應狀況與預約時段都是展示資料。詳見[設計研究與動線規劃](./workflow.md)。

## 看屋與試算

1. 預設從朝木客廳開始。照片可放大，手指左右滑動或用方向鍵切換，↑ → 前往下一處、↓ ← 返回上一處。導覽依客廳、餐廚、走廊、衛浴、主臥、書房或次臥的順序循環。點選平面圖也能直接抵達。
2. 按「3D 漫遊」從照片鏡位進入。↑ ↓ 前後移動，← → 轉向，W、S 前後移動，A、D 左右平移。滑鼠或手指拖曳環視，手機可長按方向鍵。右側平面圖的箭頭標出相機位置及朝向，視錐在隔牆處截斷。同一空間暫時切回照片再進入漫遊，可延續之前走到的位置。「回到起點」返回客廳。未支援 WebGL 2 時仍可使用完整照片導覽。
3. 進入「篩選戶別」依總價、格局與可售狀態找房。已售戶可看格局及加入比較，不能預約。從「比較戶別」選兩戶對照總價、每坪建坪單價、格局、坪數和朝向。連結可指定頁面，例如 `/#/demos/property/hinata?view=compare&unit=B6&other=A3`，或直接指定 `?unit=B7&room=hall&mode=walk`。
4. 房貸試算以頭期款扣除後的貸款本金乘月利率，再除以 `1 − (1 + 月利率)⁻ᵐ`，m 為總月數。本息按固定利率平均攤還。合計支出含自備款與所有期數的本息，不包含其他稅費，顯示時四捨五入到元。
5. 選可售戶別，調整看屋人數、賞屋重點、日期與時段。可隨時從「看屋紀錄」回查、改期換戶或取消。一次保留一筆有效預約，確認變更前原預約仍有效。歷程只存在本分頁 sessionStorage，不支援儲存時僅保留於本頁記憶體。示範不需聯絡資訊。

### 在位置圖看尺寸

照片和漫遊模式都可按「看尺寸」。點選圖下其中一項，藍綠色標線會對準該段起訖點，門口另以細線指向門框內緣。移至另一房間會顯示該處的主要淨距。此時切換 A、B 型會保留同一間房和標註項目，收起後換戶則照原導覽回到客廳。網址可直接指定 `?unit=A5&room=bedroom&measure=1`，加上 `&mode=walk` 直接以 3D 漫遊開啟。

`measurements.ts` 使用 `dimensions.ts` 與 3D 共用的牆、門框和家具邊界。圖面距離除以每公尺圖面單位，乘 100 後四捨五入至公分。例如主臥門寬扣除左右兩側門框，朝木約 89 公分、暮禾約 99 公分。這是模型推算，非實屋丈量。詳見[標註方式與研究來源](./workflow.md#屋內淨距與尺寸線)。

## 設計參考

- [Real Estate Website](https://github.com/AAYUSH412/Real-Estate-Website) 將價格篩選、房屋照片與看屋需求串接。此處讓訪客在同一頁依預算和銷售狀態切換戶別。
- [PropertyWebBuilder](https://github.com/etewiah/property_web_builder) 的多條件搜尋與買方比較情境，轉化為可自行切換兩欄的戶別比較表。
- [House Planner](https://github.com/egmalt/house-planner) 對門扇、窗戶、家具與空間邊界的處理，作為平面圖資訊層次的參考。此處平面圖為自繪 SVG 示意，無法作為實際丈量依據。

## 圖像來源

以原創三維公寓的十二個實際鏡位擷取畫面，逐張用 OpenAI 圖像工具依原構圖生成室內攝影示意，存放在 `photos/east-0.webp` 至 `east-5.webp` 與 `photos/west-0.webp` 至 `west-5.webp`。照片中的布料、擺設及自然光與互動模型會有些微差異。商標和平面圖自行繪製，目錄縮圖截自本作品在瀏覽器中執行的畫面。

室內模型、相機與光影使用 Three.js 製作。窗景 `canopy.webp` 及橡木 `oak.webp`、胡桃木 `walnut.webp`、棉麻 `linen.webp`、石灰岩 `limestone.webp` 材質皆以 OpenAI 圖像工具為本作品生成。

窗景的取景參考[台中街道樹蔭與建築的實拍](https://github.com/mtc98/map/blob/main/assets/images/image9.jpeg)，從住戶樓層重新構想樹梢、遮陽板和陽台的前後關係。材質比對 ambientCG 的[木材](https://github.com/fabien-michel/sweethome3d-textures-ambientcg/blob/main/previews/Wood.webp)、[布料](https://github.com/fabien-michel/sweethome3d-textures-ambientcg/blob/main/previews/Fabric.webp)和[石材](https://github.com/fabien-michel/sweethome3d-textures-ambientcg/blob/main/previews/Marble.webp)樣本的紋理密度與亮度。上述連結只供設計參考，網站使用本專案重新生成的圖像。

## 室內漫遊的設計與重製

- [永和住宅](https://github.com/twd040517-a11y/nagi-design/blob/HEAD/Images/yonghe-residence-serene-light-1.jpg)與[淡水住宅](https://github.com/twd040517-a11y/nagi-design/blob/HEAD/Images/tamsui-hongfengqing-arch-curves-3.jpg)的窗紗、採光與天花收邊，作為雙層窗簾、遮簾盒與牆角明暗的參考。
- [木柵](https://github.com/yulife1289-dev/chihchiehlai-portfolio/blob/HEAD/assets/projects/muzha-yuanli/10.jpg)、[南京](https://github.com/yulife1289-dev/chihchiehlai-portfolio/blob/HEAD/assets/projects/nanjing-xie/01.jpg)及[國泰](https://github.com/WayneWang-design/waynewang-design.github.io/blob/HEAD/uploads/guotai/02.jpg)的室內實拍，用於比較木作接縫、櫃體尺度、走道寬度和局部照明。模型以參數化幾何自行搭建，沒有載入案例照片。
- 三維空間與平面圖共用 400 × 262 座標。依室內坪數與牆心線校準，A 戶約每公尺 35.4 單位，B 戶約每公尺 31.8 單位並左右鏡射。行走碰撞使用牆和家具的簡化包圍盒，室內配置及採光皆為示意。
- 模型走道淨寬約為 A 戶 96 公分、B 戶 107 公分，主臥床尾到衣櫃約為 119、163 公分。測試將直徑 75 公分的圓沿玄關、餐廚、客廳、走道與房門的固定折線移動，檢查沿途與牆面、門框、家具的最小間距，涵蓋衣櫃前、淋浴處及書桌旁等十五個位置。這些數字取自虛構模型，不能用於判定無障礙法規或實際通行條件。
- 兩戶分別預先計算窗外日光、室內燈具、接觸陰影與五次漫反射。瀏覽器讀取 2048 × 2048 的 `light-east.webp`、`light-west.webp`，再隨相機即時繪製紋理、表面光澤及衛浴鏡面。光照圖不含相機視角，每個位置均可自由轉向。
- 床尾巾沿棉被的同一組三角形與側邊垂墜，布紋按織物長寬分別換算。枕頭和被面保留原有光照圖分區，將細皺與接縫的遮蔽預先寫入頂點顏色，漫遊時不必逐幀重算。這些局部褶皺沿用原來的大範圍間接光，近距離陰影為近似值。
- `movingResolution.ts` 只用相鄰動畫幀的時間作判斷，拖曳兩次之間的停頓不會累積為渲染時間。持續移動連續三幀超過 43 毫秒會降低解析度，連續十二幀在 25 毫秒內則逐級回升。辨識為軟體繪圖的裝置起始移動寬度上限為 460 像素，靜止、放開控制或拖曳暫停後恢復完整畫質。可用 `npm test -- src/demos/property/hinata` 驗證。

### 更新光照圖

移動建材、家具或燈具時，請在專案根目錄手動執行 `bash src/demos/property/hinata/bake/relight.sh`。一般安裝、建置、瀏覽不需要此步驟。離線工具使用 Node 24、包含 OpenMP 的 C++17 編譯器、Embree 4 開發檔及 ImageMagick 的 `convert`。程式在暫存目錄匯出場景並編譯，成功後覆寫兩張光照圖，不會把編譯檔打包進網站。預設使用 2 個執行緒、每個有效像素 92 條間接光採樣射線，可用環境變數 `OMP_NUM_THREADS` 和 `SAMPLES` 調整。若變更燈具位置，需同步修改 `bake/bake.cpp` 的光源座標。若光照圖容量超出，請先調整 `irradiance.ts` 的分配或個別模型的取樣密度。

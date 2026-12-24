# 潮間 TIDELAND

路徑為 `#/demos/media/tideland`。第一期〈退潮以後〉帶親子讀者和自然觀察入門者，從台灣東北角的岩岸全景，看見六種常見生物或生物類群。訪客可操作潮汐示意、閱讀圖鑑，最後留下這一回的觀察清單。

## 從海岸走進圖鑑

1. 在潮位圖上拖曳時間、按方向鍵每次移動十五分鐘，或直接點選時刻。游標沿潮位曲線移動，岩岸會選取當下露出的最低一帶。滿潮時則顯示高潮帶的淹水狀態。也能直接點選全景中的分帶，查看當地住著哪些生物。
2. 點物種小圖進入筆記，或到「生物圖鑑」依潮間帶篩選。圖鑑涵蓋高潮帶的玉黍螺與小藤壺、中潮帶的白紋方蟹與笠螺、低潮帶的石蓴與貓眼螺。這是引導觀察的代表性分帶，各類生物的實際分布可能重疊。
3. 點特寫可放大看全圖。左右鍵或圖下箭頭可翻閱全冊，按 Esc 退出放大或關閉筆記。每一種都有辨識線索與一道可以重試的觀察題。
4. 在筆記點「記錄觀察」，或直接在清單勾選。清單記住當時的模擬時刻及潮況，可單筆取消或確認後全部清空。記錄僅保留在當頁 React 狀態，不取得定位，不上傳資料。

教學模型以 06:00 和 18:00 為滿潮，12:00 為乾潮，潮高依餘弦曲線在 20 到 180 公分之間變化。代表岩面的高度分別設定為 135、90、40 公分。全景代表退潮時的地貌，圖中標點和說明依選擇更新。這些示意值不提供出海、下水或步行安全判斷。生成圖像供閱讀與互動展示，無法用作研究紀錄、種級鑑定或地點查證。

## 互動研究

- [Virtual Rocky Shore Sampling Unit](https://github.com/hkrise/vrssu) 的岩岸教學、物種影像辨識與科學名稱對照，啟發從分帶深入個體的閱讀路徑。此處另以潮位變化串接問答及個人清單。
- [rOpenSci rinat](https://github.com/ropensci/rinat) 的 iNaturalist 觀察資料查詢提供地點、時間與分類等觀察維度的參考。
- [臺灣生物多樣性資訊聯盟入口網](https://github.com/TaiBIF/tbia-portal) 的物種資訊與出現紀錄是圖鑑和個人觀察分開呈現的參考。

## 圖像與來源

下表的實拍和圖鑑照片只供研究。各連結固定至 VRSSU 的參考版本，照片權利屬原作者。先檢查棲地、光線、比例和物種構造，再以文字描述由 OpenAI 圖像工具為本專案重新生成全套七張獨立示意影像。沒有把網路照片放入網站、作為編輯底圖或隨專案散布。

| 自製檔案 | 實拍對照與觀察重點 |
| --- | --- |
| `coast.webp` | [石尾頭岩岸，Richard Huang](https://github.com/hkrise/vrssu/blob/df27c60d7bc04253b5c9b9f8ebdcb6f78ff73ccd/src/assets/availableSites/shekmeitau/Moderately%20exposed%20shore%20at%20Shek%20Mei%20Tau%20%28Richard%20Huang%29.jpg) 的平坦岩盤與積水反光，以及 [大潭岸邊](https://github.com/hkrise/vrssu/blob/df27c60d7bc04253b5c9b9f8ebdcb6f78ff73ccd/src/assets/availableSites/taitam/Tai%20Tam.JPG) 潮濕岩面上密集的附著物。新構圖從高處斜看砂岩、海蝕平台與浪線。 |
| `periwinkle.webp` | [Echinolittorina radiata](https://github.com/hkrise/vrssu/blob/df27c60d7bc04253b5c9b9f8ebdcb6f78ff73ccd/src/assets/speciesID/gastropods/Echinolittorina%20radiata.png) 的短錐形殼、顆粒與灰白色帶，置於陰暗岩縫中。 |
| `acorn.webp` | [Chthamalus malayensis](https://github.com/hkrise/vrssu/blob/df27c60d7bc04253b5c9b9f8ebdcb6f78ff73ccd/src/assets/speciesID/barnacles/Chthamalus%20malayensis.png) 的小型群聚、粗糙白殼與閉合縫。 |
| `patella.webp` | [Cellana toreuma](https://github.com/hkrise/vrssu/blob/df27c60d7bc04253b5c9b9f8ebdcb6f78ff73ccd/src/assets/speciesID/gastropods/Cellana%20toreuma.png) 偏向一側的殼頂和低矮的橢圓外形，濕岩反射日光。 |
| `shorecrab.webp` | [Grapsus albolineatus](https://github.com/hkrise/vrssu/blob/df27c60d7bc04253b5c9b9f8ebdcb6f78ff73ccd/src/assets/speciesID/crabs/Grapsus%20albolineatus.png) 深色甲殼上的淺色紋路、收起的螯與抓住岩面的步足。 |
| `lettuce.webp` | [Ulva lactuca](https://github.com/hkrise/vrssu/blob/df27c60d7bc04253b5c9b9f8ebdcb6f78ff73ccd/src/assets/speciesID/algae/Ulva%20lactuca.png) 透光的薄片、起伏的邊緣和水面反光。 |
| `turban.webp` | [Lunella coronata](https://github.com/hkrise/vrssu/blob/df27c60d7bc04253b5c9b9f8ebdcb6f78ff73ccd/src/assets/speciesID/gastropods/Lunella%20coronata.png) 的粗糙疣突與圓厚螺旋，改由淺水上方向下觀察。 |

品牌日浪章、潮汐曲線與岩岸標點以 SVG 和 CSS 自繪。一般操作圖示沿用專案的 Lucide React。目錄兩張 WebP 為本作品於 Chromium 的 1080 × 1015 實際畫面，分別為海岸全景和白紋方蟹筆記。

## 驗證

`npm test -- src/demos/media/tideland` 驗證潮高模型、滑桿與棲地聯動、圖鑑篩選、放大、問答、記錄時間與清除。另以 Chromium 檢查 360、768、1080、1440 像素寬度下的操作與版面。

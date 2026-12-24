# 入鏡 Iris

給剛開始手動曝光的攝影學習者。在同一個虛構旅拍場景裡調整光圈、快門、ISO 與焦點。點按風車或屋瓦切換對焦位置，拖曳刻度或按兩側箭頭逐級調整。拍攝後會依當前任務回饋，亦可展開「建議設定」檢視一種可行組合。三個任務可自由切換。

最近六張底片只存在頁面記憶體中。點「相片比較」或機身的縮圖可對照兩次曝光，選另一張底片替換較早選取的相片。重來會清空底片、任務紀錄與設定。不使用實際相機、麥克風或遠端服務。

## 影像計算

- 以 F5.6、1/250 秒、ISO 100 為相對零點。快門為 1/t 秒、光圈為 F 值、感光度為 ISO 時，曝光差 = log₂((5.6/F)² × 250/t × ISO/100)。正值較亮。任務容許 ±0.33 EV，允許多種解法。
- 以 36 mm 感光面寬度、50 mm 鏡頭、0.74 m 風車與 24 m 遠景估算散焦。薄透鏡公式計算非焦平面的模糊圈直徑，再以四分之一直徑作高斯近似的標準差。近景和遠景分開處理，景深採兩個深度層，所以遠山與屋瓦之間不再區分距離。
- 風車以每秒 2.5 轉繞軸旋轉。依曝光時間取多個角度，將各取樣平均疊合。竹竿與街景不會產生轉動拖影。取景器提供靜態曝光預覽，方便逐級比對。
- 像素亮度使用簡化的 2.2 次方轉換，ISO 愈高，亮度與色彩雜訊的標準差按平方根增加。這是學習用近似，未校正任何特定機身或鏡頭。

## 攝影與介面參考

- 實際檢視 Leo Foims 的日本愛媛旅行攝影系列。[DSCF1615](https://github.com/geigenhausen/geigenhausen.github.io/blob/HEAD/images/ehime/DSCF1615.jpg) 的近處花簇與較遠屋頂分置畫面兩側，保留藍天作為留白。[DSCF1711](https://github.com/geigenhausen/geigenhausen.github.io/blob/HEAD/images/ehime/DSCF1711.jpg) 的城市與遠山呈現空氣透視，距離越遠，明暗差越小。[DSCF1734](https://github.com/geigenhausen/geigenhausen.github.io/blob/HEAD/images/ehime/DSCF1734.jpg) 的瓦面會反射偏冷色的天光，深簷仍留有陰影細節。將這些觀察用於虛構春日山城的光照與取景。
- [Photography Simulator](https://github.com/kasmaslrn/photography-simulator) 提供依鏡頭參數計算曝光、模糊圈與雜訊的教學思路。[Camera Simulator](https://github.com/Amin-HP/camera-simulator) 的運動場景顯示不同物體在慢快門下的變化。入鏡使用自製雙層場景與單一旋轉物，將常用操作集中在機身刻度。
- 本案使用 OpenAI 圖像工具新生成 `spring.webp` 的遠處山城與寺門、`rotor.webp` 的和紙風車。這些是虛構攝影情境。竹竿、指示器、取景框與刻度以 Canvas 和 CSS 繪製。按鈕使用專案既有 Lucide 圖示。清單縮圖擷取自實作畫面，作品沒有載入上述網路照片、截圖或原始碼。

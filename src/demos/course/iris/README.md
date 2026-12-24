# 入鏡 Iris

給開始學手動曝光的人。從 `/#/demos/course/iris` 選課，日光與暮色兩個站位共有五課。先看示範成像和拍攝條件，再進入相機。按機身的兩側箭頭或拖曳刻度逐級調光圈、快門與 ISO。在取景器點左右兩個對焦框選擇主體，可開啟三分格線。按快門試拍，鍵盤焦點位於頁面而非其他操作時，空白鍵也可拍攝。

## 練習和複習

- 講評頁依這一次的成像指出可嘗試的調整。可以沿用設定再拍、接續下一課或比較第二張相同情境的照片。達成目標後可自由再拍，不會因新照片失手而失去原本的通過紀錄。
- 底片簿收錄每課最近八張，依課程篩選或點入查看當時的設定。先後按兩張相同場景底片的「比較」即可疊圖，左右拖動控制分界，也能直接用方向鍵。點「套回機身」會還原那張照片的課程、對焦與曝光值。
- 機身「重做本課」會清除本課的設定、底片與通過紀錄，其他課程保留。頁首「清空全部進度」清除所有課程，兩者均先確認。進度存放在目前分頁的 sessionStorage，重新整理會從網址接續。禁用瀏覽器儲存時保留在當前頁面，舊底片連結失效時可回到底片簿。
- 本機只記錄參數和拍攝編號，檢視時依原設定重新成像。不連接相機或麥克風，沒有照片上傳或分析服務。

## 影像計算

- 以 F5.6、1/250 秒、ISO 100 為相對零點。快門為 1/t 秒、光圈為 F 值、感光度為 ISO 時，曝光差 = log₂((5.6/F)² × 250/t × ISO/100)。暮色場景再減 6 EV，約為 F4、1/60 秒、ISO 800。正值較亮。任務容許 ±0.33 EV，允許多種解法。
- 以 36 mm 感光面寬度、50 mm 鏡頭、0.74 m 風車、1.18 m 燈籠與 24 m 遠景估算散焦。薄透鏡公式計算非焦平面的模糊圈直徑，再以四分之一直徑作高斯近似的標準差。近景和遠景分開處理，景深採兩個深度層，所以遠山與屋瓦之間不再區分距離。
- 風車以每秒 2.5 轉繞軸旋轉。依曝光時間取多個角度，將各取樣平均疊合。竹竿與街景不會產生轉動拖影。取景器提供靜態曝光預覽，方便逐級比對。
- 像素亮度使用簡化的 2.2 次方轉換，ISO 愈高，亮度與色彩雜訊的標準差按平方根增加。亮度直方圖以曝光後的像素，按紅、綠、藍 54／183／19 加權統計 64 個等寬亮度區間。柱高取平方根以顯示較小的分布，左右兩端為亮度 0–3 及 252–255 的像素比例。手持 1/60 秒限制用於教學判定，沒有模擬手震。這是學習用近似，未校正任何特定機身或鏡頭。

## 攝影與介面參考

- [改版研究與完整流程](./workflow.md) 記錄同類模擬器以及 [東京街拍 DSCF0601](https://github.com/geigenhausen/geigenhausen.github.io/blob/HEAD/images/tokyo/DSCF0601.jpg) 和 [大阪河畔 DSCF1970](https://github.com/geigenhausen/geigenhausen.github.io/blob/HEAD/images/osaka/DSCF1970.jpg) 的用光和取景分析。

- 實際檢視 Leo Foims 的日本愛媛旅行攝影系列。[DSCF1615](https://github.com/geigenhausen/geigenhausen.github.io/blob/HEAD/images/ehime/DSCF1615.jpg) 的近處花簇與較遠屋頂分置畫面兩側，保留藍天作為留白。[DSCF1711](https://github.com/geigenhausen/geigenhausen.github.io/blob/HEAD/images/ehime/DSCF1711.jpg) 的城市與遠山呈現空氣透視，距離越遠，明暗差越小。[DSCF1734](https://github.com/geigenhausen/geigenhausen.github.io/blob/HEAD/images/ehime/DSCF1734.jpg) 的瓦面會反射偏冷色的天光，深簷仍留有陰影細節。將這些觀察用於虛構春日山城的光照與取景。
- [Photography Simulator](https://github.com/kasmaslrn/photography-simulator) 提供依鏡頭參數計算曝光、模糊圈與雜訊的教學思路。[Camera Simulator](https://github.com/Amin-HP/camera-simulator) 的運動場景顯示不同物體在慢快門下的變化。入鏡使用自製雙層場景與單一旋轉物，將常用操作集中在機身刻度。
- 本案使用 OpenAI 圖像工具新生成 `spring.webp` 的遠處山城與寺門、`rotor.webp` 的和紙風車、`canal.webp` 的暮色河岸與 `lantern.webp` 的紙燈籠。這些是虛構攝影情境。竹竿、指示器、取景框與刻度以 Canvas 和 CSS 繪製。按鈕使用專案既有 Lucide 圖示。清單縮圖擷取自實作畫面，作品沒有載入上述網路照片、截圖或原始碼。

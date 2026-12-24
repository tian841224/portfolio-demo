# 摺作製盒 PRESS　設計前調研與驗收規畫

## 結構與操作

1. 讀 [PackBox Studio 使用手冊](https://github.com/sbarrak/packbox/blob/HEAD/docs/PackBox-Studio-User-Manual.md)的刀線、折線、糊口、防塵翼、插舌及尺寸定義，並查看 [0 至 100% 的折盒圖解](https://github.com/sbarrak/packbox/tree/HEAD/docs/assets)。先成筒、折防塵翼、預折插舌、關端蓋的次序便於客戶理解。本案採一款結構，用連續進度與分段定位呈現每片的相連關係。
2. 比較 Rhino Packaging Toolkit 的[反向插舌](https://github.com/DDR68/Rhino_Packaging_Toolkit/blob/HEAD/docs/ECMA_A20_20_03_01.png)和[同向插舌](https://github.com/DDR68/Rhino_Packaging_Toolkit/blob/HEAD/docs/ECMA_A20_20_01_01.png)刀模。反向插舌的上、下端蓋分別接到相對的面板。採用這種容易從展開圖辨識的結構，自訂插入長度、切角、重疊量及紙厚示意。這裡的樣品尺寸不能代替製造公差與試模。
3. 查看 [Fold Studio 的展開、上稿、開盒和印刷畫面](https://github.com/youraipulse/Fold-Studio/tree/HEAD/docs/images)及 [Paperform 的設計工作台](https://github.com/Victor-won/material-design/blob/HEAD/docs/screenshots/final-design.png)和[刀模樣張](https://github.com/Victor-won/material-design/blob/HEAD/docs/samples/paperform-sample-dieline.png)。共用一套以毫米定義的展開幾何及面內座標，成盒後仍能回看同一個面和相同方向的字圖。顯示可切換的出血、安全距與折線標示。避免在小螢幕同時塞入多個縮小的工作台。
4. 實看 [MYBOX 報價工具](https://github.com/ongwrk812-a11y/box-quotation)的尺寸、刀圖、立體和圖紙預覽，另參考 [PackForge 的拼版與算料類目](https://github.com/wwwwyyy653-ops/packforge)。估價要能核對每張紙排幾個、損耗、紙張、印刷和加工，張數與單價隨尺寸、紙材、印數同步更新。
5. [Artwork Approval System](https://github.com/zenvosoft/artwork-approval-system)把修改註記、覆核意見、核可及發行版本分開。摺作採同機雙角色示範。設計端送校後客戶看到當次稿件和價格，具體指出修改位置或核可。後續修改留在新草稿中，不能改寫已經核可的版本。

## 素材觀察

檢視 [my-chai 的原葉、烏龍和沖泡實拍](https://github.com/ljames97/my-chai/tree/HEAD/src/assets/images)、[Premium Teas 的茶品近照](https://github.com/oladiiposaheed/premium-teas-ecommerce/tree/HEAD/backend/products/2026/11/05)和 [Sri Surya 的印製茶包](https://github.com/srisurya99/SriSuryaWebsite/blob/HEAD/src/assets/products/tea-pack.png)。觀察真實茶葉的深綠明暗、鋸齒葉緣、飲品的琥珀色、包材霧面反射與壓線。以新生成的水果和嫩葉實拍做虛構品牌印刷原稿，另排文字和色版。未使用上述網路資產、程式碼或商標。

## 預定驗收

- 平面稿與立體樣品的寬、深、高、糊口、壓線、插舌同源。測量每一階段折線兩端座標吻合，檢查關盒時的端蓋位置、外側圖文正向、內面紙色和外觀遮擋。可拖曳、鍵盤旋轉及拉動折合進度。
- 改尺寸、紙別、印刷、品名字樣和圖案位置。故意讓內容離刀邊太近，查看原因並修正。檢查裁切、出血、糊口留白及印後安全範圍。
- 看試算明細並送校，轉客戶提出指定面修改，設計端回修第二版，核對兩版差異後核可。重整或返回上一頁不會重複核可，也不會把草稿的價格寫進舊版。下載標有示範用途的規格。
- 桌機、平板、手機與鍵盤皆須可操作，兼顧減少動態效果設定。資料只在本機使用，不上傳、不製版、不下單。

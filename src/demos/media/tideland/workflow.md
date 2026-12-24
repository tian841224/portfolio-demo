# 潮間 TIDELAND ・從閱讀自然誌到核對觀察

## 實看過的案例

- [VRSSU 岩岸教學](https://github.com/hkrise/vrssu) 以站位、採樣及物種照片串接調查。檢視[石澳岩岸](https://github.com/hkrise/vrssu/blob/HEAD/src/assets/indexImg/Shore%20photo-01.png)、[青斑藤壺圖](https://github.com/hkrise/vrssu/blob/HEAD/src/assets/speciesID/barnacles/Tetraclita%20squamosa.png)與[小型藤壺圖](https://github.com/hkrise/vrssu/blob/HEAD/src/assets/speciesID/barnacles/Chthamalus%20malayensis.png)時，實拍影像裡殼板、附著面與大小都影響辨識。潮間使用先前為專案生成的示意照片，另提供外型與棲地文字線索，沒有可靠比例尺，不能作精確量測。
- 實看 [Seek 繁中手機版](https://github.com/inaturalist/SeekReactNative/tree/HEAD/fastlane/metadata/android/zh-TW/images/phoneScreenshots) 的五個工作畫面，拍攝現場、物種名稱與別名、當地物種瀏覽、回顧收集量各自分開。對照 [iNaturalist 分類詳情](https://github.com/inaturalist/iNaturalistReactNative/tree/HEAD/src/components/TaxonDetails) 的媒體瀏覽、學名與分類資料，決定把圖鑑記事、閱讀收藏、個人觀察分成獨立紀錄。已看過一篇圖文不代表曾在該地觀察到那一種生物。
- 畫面採台灣海岸自然誌，岩岸照作為一期的開篇。把實地相機改成由讀者自己選擇位置、時間與可見特徵的練習。不索取相機、真實定位或照片，不執行物種自動鑑定。

## 設計路徑

1. 從封面岩岸的三個站位進入，拖動潮位條可查到模擬時刻和各岩層的淹露。主畫面明列模型用途，全年潮汐、安全與天候不能由這個模型推論。
2. 每一帶有代表性的生物。依常見名稱、學名、群別或分帶尋找，從特寫進入全篇、放大照片、翻頁、答題或加入閱讀收藏。回到圖鑑保留篩選。
3. 從岩岸直接記錄，或從圖鑑帶入暫定名稱。填寫觀察站、模擬時刻、外觀線索及描述。可以暫不命名，記下日後需要核對的資料。
4. 同一種生物可以多次記錄。若選的外觀和名稱不符，顯示需核對，可對照兩篇圖鑑再修正。棲地或水位只是提醒，不能單獨證實或否定身分。
5. 從觀察簿返回當時的岩岸，重看相關文章、改正名稱或時間、瀏覽修訂前資料。單筆刪除或清空都會先確認，閱讀收藏不受影響。分頁重整可接續尚未存妥的草稿，刪除或遺失的舊連結要回到可用的觀察簿。

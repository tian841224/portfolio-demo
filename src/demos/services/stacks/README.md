# 川頁圖書館 STACKS

入口 `/#/demos/services/stacks`。這座虛構的單層社區圖書館有六座書架、十八本書與一張示範借閱證。封面、書名、作者、出版者、故事和借閱紀錄皆為本作品設計。所有動作在瀏覽器內模擬，不收集個人資料，重新整理就會還原。

## 體驗動線

- 「館藏書架」可按主題篩選、切換書封與列表、開啟只看在架。搜尋支援書名、作者、索書號、出版者和主題，以空格組合多個詞。按 / 聚焦搜尋欄，Esc 從單書頁返回原畫面。
- 打開《風住的那座島》，沿著館藏位置圖找到 A 架第 2 層。圖上任一書架都可直接切換至該區書單。「館內地圖」顯示入口動線，搭配文字方位和書架層次。
- 選「自助借閱」後可續借。在「我的借閱」找到這本書即可歸還。歸還、取消預約與重設展示資料都需要再確認一次。
- 《街角散步誌》已借出，另有兩人等候。選「預約排隊」成為第三位，再依次點選「模擬前位還書」。輪到自己可直接取書並借閱。過程中可取消，原有等待人數繼續保留。

## 展示假設

模擬日期為 2027 年 5 月 8 日，每本書僅有一冊。可同時借五冊、預約三冊。借期 28 天，可續借一次 14 天。預約到館保留七天。「模擬前位還書」只推進這本書的排隊順序，日期維持不變。

## 線上研究與設計來源

- Koha 的[館藏明細](https://github.com/Koha-Community/Koha/blob/main/koha-tmpl/opac-tmpl/bootstrap/en/modules/opac-detail.tt)、[讀者頁](https://github.com/Koha-Community/Koha/blob/main/koha-tmpl/opac-tmpl/bootstrap/en/modules/opac-user.tt)和[預約流程](https://github.com/Koha-Community/Koha/blob/main/koha-tmpl/opac-tmpl/bootstrap/en/modules/opac-reserve.tt)提供索書號、陳列位置、到期日、續借上限及預約順序的參考。
- [Boston College Libraries Locate](https://github.com/BCLibraries/locate) 的[樓層圖](https://github.com/BCLibraries/locate/blob/main/maps/onl/onl-floor-3.svg)與[書架指向機制](https://github.com/BCLibraries/locate/blob/main/assets/js/placeIndicator.js)用於研究書架對應與位置標示。
- [VuFind 搜尋結果](https://github.com/vufind-org/vufind/blob/dev/themes/bootstrap5/templates/search/results.phtml)提供結果篩選、切換顯示方式的參考。[Open Library 的 Library Explorer](https://github.com/internetarchive/openlibrary/blob/master/openlibrary/components/LibraryExplorer/components/BooksCarousel.vue)提供書封與下方書目資訊的陳列參考。

品牌、十八張插畫書封、紙質紋理、書架與動線圖均用原創 SVG 和 CSS 繪製，未引入外部書影、地圖或程式。字體與操作圖示使用專案內的 Noto Serif TC、Manrope 和 Lucide。預覽取自實際畫面。

## 驗證

執行 `npm test -- --maxWorkers=1 src/demos/services/stacks`。涵蓋查詢、樓層導覽、借閱與預約上限、重複操作、排隊、取消、到館、續借和歸還。

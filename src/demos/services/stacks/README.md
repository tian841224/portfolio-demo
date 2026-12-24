# 川頁圖書館 STACKS

入口 `/#/demos/services/stacks`。十八種書目、四十冊館藏分布於川頁總館一樓和青禾分館二樓。搜尋結果依作品整理，點進書目可對照版別、館別和每一冊的館藏條碼。

## 體驗動線

- 在「館藏書架」搜尋 `沈澄 857.7`，選擇青禾分館與大字版。開啟《風住的那座島》，確認選到 QH-0201。可切回平裝本 CY-0001，比較兩館入口、找書路線和書架層數。地圖上的六座書架都能開啟同架清單。
- 借閱 QH-0201，原館 CY-0001 仍在架。同一張借閱證無法重複借閱或預約同一作品。有人預約時會停止續借，可在「我的借閱」開啟《器之間》查看，歸還後會直接交給下一位讀者。
- 《街角散步誌》的平裝本有兩人排隊。先選青禾分館為取書館，再「預約排隊」。按「模擬前位還書」會前進一位，期間取消再排會依當時的實際順位安排。輪到自己後配送一天，抵達取書館才能取書。其他館的在架書可直接申請跨館調書。
- 在「我的借閱」以一天或一週為單位推進日期，觀察預約保留到期、退回原館與逾期停借。可收藏作品、查看最近 120 筆流通紀錄，或以 `.ics` 下載尚未過期的還書與取書期限。歸還、取消預約與重設示範資料均需確認。
- 按 `/` 聚焦搜尋欄，按 `Esc` 從書目返回原畫面。搜尋欄支援空格分隔的多個詞，涵蓋書名、作者、索書號、條碼、出版資訊、主題、版本、館別及位置。可切換書封和列表並只看在架。

## 展示假設

初始模擬日期為 2027 年 5 月 8 日，可同時借五冊、預約三冊。配送中與待取書仍佔預約名額。借期 28 天，可續借一次 14 天。預約到館後保留至第七天閉館，隔天仍未領取則取消。跨館配送與送回原館各需一天。排隊模擬只推進選定複本的順位，不會改變日期。

以 `?view=books`、`?view=map&site=1&bay=2`、`?view=book&id=200` 和 `?view=loans&tab=2` 等路徑保留書目、分類、分館、架位與讀者頁。借閱、收藏和模擬日期只保存在本分頁的 `sessionStorage`，重新整理可繼續。若瀏覽器禁止儲存，仍可在畫面中操作。所有人物、書籍、期限與圖書館皆為虛構，不接收個人資料，也不對外同步行事曆。

## 線上研究與設計來源

[館藏複本與讀者流通研究](./research.md)記錄 Pinakes 的公開目錄、Koha 的館藏與讀者狀態，以及 Locate 的書架定位與本版採用方式。

- Koha 的[館藏明細](https://github.com/Koha-Community/Koha/blob/main/koha-tmpl/opac-tmpl/bootstrap/en/modules/opac-detail.tt)、[讀者頁](https://github.com/Koha-Community/Koha/blob/main/koha-tmpl/opac-tmpl/bootstrap/en/modules/opac-user.tt)和[預約流程](https://github.com/Koha-Community/Koha/blob/main/koha-tmpl/opac-tmpl/bootstrap/en/modules/opac-reserve.tt)提供索書號、陳列位置、到期日、續借上限及預約順序的參考。
- [Boston College Libraries Locate](https://github.com/BCLibraries/locate) 的[樓層圖](https://github.com/BCLibraries/locate/blob/main/maps/onl/onl-floor-3.svg)與[書架指向機制](https://github.com/BCLibraries/locate/blob/main/assets/js/placeIndicator.js)用於研究書架對應與位置標示。
- [VuFind 搜尋結果](https://github.com/vufind-org/vufind/blob/dev/themes/bootstrap5/templates/search/results.phtml)提供結果篩選、切換顯示方式的參考。[Open Library 的 Library Explorer](https://github.com/internetarchive/openlibrary/blob/master/openlibrary/components/LibraryExplorer/components/BooksCarousel.vue)提供書封與下方書目資訊的陳列參考。

品牌、十八張插畫書封、紙質紋理、書架與動線圖均用原創 SVG 和 CSS 繪製，未引入外部書影、地圖或程式。字體與操作圖示使用專案內的 Noto Serif TC、Manrope 和 Lucide。預覽取自實際畫面。

## 驗證

執行 `npm test -- --maxWorkers=1 src/demos/services/stacks`。涵蓋條碼交叉檢索、分館定位、複本狀態獨立、收藏、借閱及預約上限、排隊、跨館配送、取書與退回、續借限制、日曆內容與重整復原。

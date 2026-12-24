
# 川頁圖書館 STACKS｜館藏複本與讀者流通

## 同業參考

- [Pinakes 公開目錄](https://github.com/fabiodalez-dev/Pinakes/blob/main/README.md#public-catalog-opac) 的[桌機書目](https://github.com/fabiodalez-dev/Pinakes/blob/main/docs/demo/catalogo.jpg)、[單書詳情](https://github.com/fabiodalez-dev/Pinakes/blob/main/docs/demo/libro.jpg)和[手機首頁](https://github.com/fabiodalez-dev/Pinakes/blob/main/docs/demo/home-mobile.jpg)展示書影、搜尋、館藏可用性與行動版不同的閱讀順序。川頁保留實體木架與原創書封，先在書架判讀哪裡能借，再進入詳情核對版本、索書號和各冊狀況。
- [Koha 館藏細節](https://github.com/Koha-Community/Koha/blob/main/koha-tmpl/opac-tmpl/bootstrap/en/modules/opac-detail.tt)把書目和實際館藏分列。[預約流程](https://github.com/Koha-Community/Koha/blob/main/koha-tmpl/opac-tmpl/bootstrap/en/modules/opac-reserve.tt)會檢查取件館是否能接受該筆申請。川頁需要辨別同一作品的版次、館別和複本，依選到的那一冊執行借閱，避免其他館的在架書被同步借走。
- [Koha 讀者頁](https://github.com/Koha-Community/Koha/blob/main/koha-tmpl/opac-tmpl/bootstrap/en/modules/opac-user.tt)列出剩餘續借次數、逾期、已被他人預約等不可續借原因。[預約歷史](https://github.com/Koha-Community/Koha/blob/main/koha-tmpl/opac-tmpl/bootstrap/en/modules/opac-holdshistory.tt)區分等待、取消和取得預約書。讀者需要在借閱頁直接知道哪天到期、不能續借的原因、預約順位和到館後的取書期限。
- [Boston College Libraries 的 Locate](https://github.com/BCLibraries/locate)在[樓層圖](https://github.com/BCLibraries/locate/blob/main/maps/onl/onl-floor-3.svg)上[標記館藏位置](https://github.com/BCLibraries/locate/blob/main/assets/js/placeIndicator.js)。川頁地圖依分館調整入口與書架，搭配樓層和由上往下第幾層的文字指引。已借出時也能查看所屬位置，同時標明現況。

## 操作驗收

先搜尋《風住的那座島》，選擇不同版本與分館，確認書目、定位與借閱按鈕都指向相同的一冊。切換至只看在架，再檢查借還是否立即反映在該館數量。挑一冊已有其他讀者預約的書，嘗試續借、歸還，確認保留給下一位讀者。預約《街角散步誌》後分別測試取消、到館、逾時未取、取書和續借限制。刷新後，保留目前路徑、模擬日期與已完成操作。整體使用虛構帳戶，不連線真實圖書館。

同業畫面用於研究操作順序。書名、作者、出版資料、書影和樓層圖由本作品自行設計，未嵌入外部書影或原站截圖。

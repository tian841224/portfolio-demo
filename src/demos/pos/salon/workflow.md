# LUNE 髮藝的預約與門市動線

## 設計研究

- [Easy!Appointments 顧客時段畫面](https://github.com/alextselegidis/easyappointments/blob/develop/screenshot.png)將月曆和可選時段分開，已選日期一眼可見。閱讀[時段計算程式](https://github.com/alextselegidis/easyappointments/blob/develop/application/libraries/Availability.php)確認服務時長、班表、暫停時間與已存在的占用必須一起計算。改期排除當前這一筆，其他預約仍會保留。
- [OpenSalon 排程與服務紀錄](https://github.com/clawnify/OpenSalon/blob/main/README.md)以及[日曆工作畫面](https://github.com/clawnify/OpenSalon/blob/main/readme-banner.png)把設計師放在不同時間欄，支援占用空檔、指定人員、複合服務與改期。此案將櫃檯今日排程、顧客自行預約、服務履歷分成可直達的入口。未到店和取消保留紀錄，門市不收費也不會繼續占用。
- 原型只用來確認互動流程。Nina、Kai 和 Zoe 使用本專案原有的虛構肖像，不引用網路照片。服務、顧客和結算均為同分頁展示資料。

## 前後場共同條件

1. 顧客先挑服務和日期，再依可約時段或指定設計師決定。確認頁列出人員、總時長、結束時間及費用，預約後可返回改期。門市可以從空白時段排入現場客，保留顧客已有項目和費率。
2. 櫃檯在同一天看多人日程，手機快速切換設計師。可以登記到店、開始服務、未到和取消。班表變更及排休必須先檢查既有占用，服務已開始不能當未到釋出。
3. 設計師依現場需求追加護理，若延長工時會撞到其他預約，須先調整時段或移除衝突加項。記錄使用的配方與偏好，之後可依相同人員和項目安排下次回訪。
4. 收款使用當次價格和人員抽成率，交易、會員、個人業績與交班保留快照。已結清可查原單，不能重複收款。顧客與櫃檯的日程、歷史和回訪操作共用同一份本機狀態。

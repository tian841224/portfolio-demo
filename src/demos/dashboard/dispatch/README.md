# 渡線物流 配送調度台

路徑 `/#/demos/dashboard/dispatch`。模擬台灣市區轉運站的午後班，提供調度人員依指定送達時段安排司機車次，接收送達或異常回報。

## 操作

1. 開啟後已選取一張待派車託運單。可按狀態篩選，用單號、店名、貨物、地址、司機或車牌搜尋，也能從地圖與司機車次切換案件。
2. 按「指派司機」，在尚有空位的司機間切換，比較各車次試排路線、里程及預計送達時間。確認派車後才更新站數。
3. 「配送中」的託運單可以模擬司機回報，成功送達時記錄簽收方式，遇到問題則選擇異常原因。退回待派車的異常單會釋出車位，重新指派後仍可展開調度紀錄。
4. 直接拖曳地圖、調整縮放，或切換為單一車次。手機上方先看路線與交付細節，按「託運單」移至工作清單。重設會還原全部示範資料。

車次從 14:00 出發，路徑使用原創地圖的連通道路，按指定送達期限排序後算出沿路最短路段。每公里以三分鐘估算，每站留六分鐘交付，提早抵達時等候至指定時段。地點、人物、單號及路況皆為模擬，不接收 GPS，也不發送實際通知。

## 設計參考

- [Fleet-Ops](https://github.com/fleetbase/fleetops) 的派車、載量控制、路線順序、簽收憑證及活動歷程。另實際查看其[調度地圖與工作清單](https://github.com/fleetbase/docs/blob/main/docs/guides/fleet-ops/dashboard.md)和[司機資料](https://github.com/fleetbase/docs/blob/main/docs/guides/fleet-ops/drivers.md)畫面。本站將選單與地圖並列，右側僅顯示所選託運單及可執行動作。
- [Fleet Tracking Dashboard](https://github.com/SumanKumar5/fleet-tracking-dashboard) 的車輛軌跡辨識與地圖連動。以較淡線條呈現其他車次，將操作中的車次留在前景。
- 道路、橋梁、區名、河流、公園及站點均為本專案原創 SVG，未下載外部地圖或網站圖片。操作圖示使用專案既有 Lucide 套件。

`npm test -- src/demos/dashboard/dispatch` 檢查試排、交付時段、路網連通、車輛滿載、異常重派、簽收與重設。

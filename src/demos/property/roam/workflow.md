# 近居 ROAM ・ 通勤找房與約看研究

## 租屋者在意的步驟

- [Sublease Surfer 清單](https://github.com/aaron68lee/Sublease-Surfer/blob/HEAD/sublease-surfer/assets/browse.png)、[地圖](https://github.com/aaron68lee/Sublease-Surfer/blob/HEAD/sublease-surfer/assets/map.png)和 [BuildEstate 物件瀏覽頁](https://github.com/AAYUSH412/Real-Estate-Website/blob/HEAD/Images/properties.png)將街區、租金、現況照片和篩選結合。近居規劃讓標價直接定位清單，切到房源頁再回來仍保留剛才看到的路口和篩選。
- [Dallas Transit Nearby 已選路線](https://github.com/cam1911/transit-route-finder/blob/HEAD/docs/screenshots/dallas-selected-route-desktop.png)以地圖和起訖明細呈現同一條路線。[OpenTripPlanner 的通勤時間圖](https://github.com/opentripplanner/OpenTripPlanner/blob/HEAD/doc/user/images/example-isochrone.png)沿交通線形成可達區。近居規劃按站點畫出可步行的街廓，以同一套乘車、步行及候車時間篩房，另讓租客改到班時間與通勤天數。
- 台灣 [Rental Finder](https://github.com/civarry/rental-finder)納入管理費、押金、仲介與生活機能。[租屋決策比較](https://github.com/a303990366/Topsis-apartment-selection)討論不同租客對周遭商家和設備權重的差異。近居希望在同一張比較表就能看見月租、首月要備的資金、交通和可入住日，避免把每月交通或可退押金算兩次。
- [Estate Web](https://github.com/Abol-khls/Estate-Web)將物件、洽詢及帶看分離。[Cal.com 預約操作](https://github.com/calcom/cal.com/blob/HEAD/agents/skills/calcom-api/references/bookings.md)按識別碼查詢、取消及改期，[異動紀錄](https://github.com/calcom/cal.com/blob/HEAD/packages/features/booking-audit/README.md)能追蹤舊值。近居要讓人從房源約看、回查、改期、取消，並在物件下架後看到取消原因。

## 操作與例外

1. 地圖找房。看目的地、房租和通勤上限；試平移、縮放及只看目前街區。修改條件及顯示可達範圍後核對數量。清空條件可以從無結果恢復。
2. 房源頁。看照片、入住條件、區域和路線時間，試不同工作日與到班時間，核對交通費及三項搬入款。回清單要保留地圖狀態。
3. 收藏比較。收藏房源獨立於目前的篩選條件。可改選兩間比較，計算月支出、搬入資金和通勤時間差。下架房源保留歷史但不允許送出預約。
4. 選看屋日期與時段。顯示房東已滿和自己已有看屋的時間，連續兩間需留足移動時間。改期確認前保留舊約，取消前要能返回，歷次異動可回查。
5. 示範情境可模擬屋主下架與重刊，驗證已約時段自動釋出、原約不復活。使用者資料只保留於本分頁，無真實地址、聯絡或媒合。

所有住宅圖片維持原本依實拍研究生成的八張室內照。參考圖只用於研究，城市圖、站牌及交通範圍以本案資料重新繪製。

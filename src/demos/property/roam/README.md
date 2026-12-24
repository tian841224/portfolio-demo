# 近居 ROAM

服務對象是想在台灣港城「青嶼市」租屋、同時考量通勤與搬入成本的租客。所有房源、城市、屋況、租約與約看都是示意。工作流程研究與同業參考見 [workflow.md](./workflow.md)。

## 從街區安排一次看屋

1. 在地圖頁設定通勤目的地、單程時間與月租上限。從「更多條件」選開伙、養貓、電梯、陽台、近超市、免轉乘，也能限制含交通的每月支出、搬入首付與入住期限。
2. 拖曳平移，滾輪、雙指或加減按鈕縮放。鍵盤可用方向鍵、加減鍵與 Home。選擇「只看這區」時僅列出目前範圍內的房子。標籤可切換月租、每月支出或單程分鐘數。點地圖標籤可定位清單，點清單可查看路線。進入房源頁再回來會保留街區與剛才閱讀的位置。
3. 在「詳情」查閱房源條件與照片，修改上班地點、到班時間、每月通勤天數及用電量。可留一則筆記，約看和比較時也看得到。收藏不受查詢條件限制，可比較任兩間，包含坪數、可入住日期、月支出及搬入首付。
4. 從房源頁選「預約看屋」。每次開放明天起一週，每場 30 分鐘。房東已滿、自有預約和轉場時間不足都會顯示原因。核對時間後才成立，可從「行程」回查。改期會保留原約直到確認，取消後保留紀錄。
5. 試選「植栽陽台的老公寓」與「市圖旁的樹景套房」。兩間移動約 34 分，若前者約 10:00，後者的 11:00 就趕不上。在房源頁或「示範設定」可模擬屋主下架。該戶已約時段會取消，保留收藏、筆記和異動原因。重刊後需另約，舊約不會自行恢復。

行程、收藏、偏好與筆記存在目前分頁的 sessionStorage。禁止瀏覽器儲存時只存於當頁記憶體。右上「示範設定」可重設。不會發送預約、聯絡房東或蒐集聯絡資料。

## 試算方式

- 每戶指定一座入口站，沿直角街廓每 30 圖面單位估計 1 分鐘並向上取整。目的地距車站 4 分鐘。捷運每站 3 分、候車 3 分，公車每站 4 分、候車 5 分。轉乘時在中央車站重新計候車時間。同站則全程步行。地圖亮區估算各站最遠可步行的街廓，上限 10 分鐘。實際房源仍以指定站出入。
- 兩房之間的轉場加入各自走到車站的時間及兩站間的交通。從工作地點赴約則依回程等時估算，未計路況變化。
- 捷運單程 20 元、公車 15 元，轉乘各計一次。交通費按每月實際通勤天數計算雙程，以月票 1,200 元為上限。月租上限僅採租金。月支出另加管理費、通勤費，若設定用電，按每度 4 元的情境值另加各戶水費和網路費。這些是假設成本，不代表電價或電費計費規定。
- 搬入首付包含首月房租、首月管理費、一或兩個月的押金，以及仲介物件的半個月服務費。押金於租約結束後依屋況結算，不當作月支出。

## 參考與圖片來源

- [Dallas Transit Nearby](https://github.com/cam1911/transit-route-finder/blob/HEAD/docs/screenshots/dallas-selected-route-desktop.png) 的站點、路線和側欄連動，以及 [Sublease Surfer](https://github.com/aaron68lee/Sublease-Surfer/blob/HEAD/sublease-surfer/assets/map.png) 以地圖查看租屋位置的操作。
- [Rental Finder](https://github.com/civarry/rental-finder) 與 [Soft-apartment-selection](https://github.com/a303990366/Topsis-apartment-selection) 將台灣租屋的租金、交通、坪數和機能納入比較。
- 實拍研究參考 [Claymoss Bond 的房間](https://github.com/Kashyab19/claymoss-bond/blob/HEAD/media/photos/2nd%20Room.JPG)、[客廳](https://github.com/Kashyab19/claymoss-bond/blob/HEAD/media/photos/Living%20Room.JPG)與[廚房](https://github.com/Kashyab19/claymoss-bond/blob/HEAD/media/photos/Kitchen.JPG)，以及 [Jacques Kablé 的書房](https://github.com/Philess/appartement-jacques-kable/blob/HEAD/src/assets/photos/photo-12.jpg)，觀察窗外與室內的曝光差、冷暖光、使用痕跡和家具尺度。
- 八間台灣租屋室內圖以 OpenAI 圖像工具為本專案重新創作，分為 west.webp 與 east.webp 兩組各四張的原創圖。地圖、街區、地標及商標為本案自繪 SVG，操作圖示來自專案既有的 Lucide。目錄兩張預覽擷取自本作品介面。未嵌入外站圖片、地圖圖磚或他人程式碼。

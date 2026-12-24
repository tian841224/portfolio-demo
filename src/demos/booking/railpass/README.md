# 米徑 Railpass

山海線是虛構的六站觀光鐵道，車站、時刻、座號、價格和餘位均為展示資料。票券與變更只保留在本次瀏覽中，不會扣款或傳送訂單。車票碼僅含示範行程。

- 點沿線站名設定到站，或從下拉選單改起迄站。日期範圍是台灣時間明天起的 30 天。可選來回及同日折返，回程須晚於去程到站時間。
- 選擇全票、兒童半票與班次。每筆最多四人，已滿或餘位不足的班次無法購買。座位偏好優先配置，確認前可檢查實際座號。
- 「我的車票」可重開票券。改票先保留原票，確認才換票並結算差額。退票釋出該日同車次搭乘區段的座位。

## 設計參考與素材

- [AB Train](https://github.com/aymanbounaouj/ab-train-ticket-studio) 的站點查詢、模擬旅程和取票情境。米徑把站序直接放進路線選擇，使用者可從沿線站名改變目的地。
- [TrackNova](https://github.com/oveshshaikh786/trackNova) 的餘位、多人訂票與訂單管理。米徑將選座簡化為偏好，訂票前直接顯示配位結果。
- [Railway Management System](https://github.com/zeeshan020dev/Railway-Management-System-Java) 的行動裝置車次清單和電子票流程。

山海線全景、列車與品牌字標為本專案原創 SVG，繪於 `coast.svg` 和 `Railpass.tsx`。目錄縮圖擷取自本作品。未載入外部照片、交通資料或競品素材。

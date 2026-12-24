# 電境 Flux

入口 `/#/demos/dashboard/flux`。模擬配有屋頂太陽能、儲能電池和車位充電器的住宅。所有操作只影響這個畫面，並不控制真實設備。費率是示範假設，並非台電報價。

## 體驗方式

1. 先看正午。電動車占全屋用電 62%。點選住宅上的中文標記或設備清單，可以調整用電方式。開關可直接啟停充電排程、冷氣或讓室內家電待機。
2. 點「夜間」會切換到凌晨一點，看見電池和市電一起供電。按「比較電費」查看全天電量、買電支出、賣電收入和差額。回到「設備控制」可指定開始時刻，或直接採用同一組設定下電費最低的連續四小時。
3. 拖曳用電曲線、點按時間前後鍵或以鍵盤左右鍵檢視每小時讀值。陰影顯示正在排程的充電時段。按「重設」回到原始正午設定。

## 模擬假設

- 每筆資料代表整點起一小時的平均功率，內部使用瓦與瓦時，介面換算為 kW 和度。全屋用電為冷氣、家電、車位充電之和，畫面占比以整數顯示。冷氣與家電的節能模式分別減少 30% 和 25%，家電待機仍保留 0.16 kW。
- 設定變更會試算整天。車位每小時充 3 度，連續四小時充 12 度。可選日間 11–15 時、夜間 01–05 時、暫停，或在 00 至 20 時任選開始時間。建議時段逐一比較 21 種起充時間的全天淨支出，包含其後的電池存量與售電變化。
- 電池容量 15 度，由 40% 開始，保留 10%，每小時充放電上限 2 度。自用優先與尖峰放電都使用剩餘太陽能充電。後者只在 16 至 22 時前放電。電量取該時段結束時的存量。忽略轉換損耗，不補償期末剩餘電量價差。
- 正值市電淨需求代表買電，負值代表賣電。時間電價每度尖峰 NT$ 6、其他 NT$ 2.4，單一費率每度 NT$ 3.6，賣電每度 NT$ 1.8。以全精度加總再顯示兩位小數。
- 初始正午發電 7.58 kW，全屋用電 4.86 kW，電池充電 2 kW，賣回 0.72 kW。初始全日電費 NT$ 2.13，改成夜間充電為 NT$ 9.33，改為 13–17 時則有 NT$ 1.09 淨收入。
- 模型在 06、07、17、18 時使用晨昏光照，08 至 16 時使用日光，其他時段使用夜景。減少動態偏好會停止電流動畫。

## 設計研究和素材

- [Home Assistant Energy cards](https://github.com/home-assistant/home-assistant.io/blob/current/source/_dashboards/energy.markdown) 的用電比較、[各設備用量](https://github.com/home-assistant/home-assistant.io/blob/current/source/images/energy/individual_devices.png)及[能源分布](https://github.com/home-assistant/home-assistant.io/blob/current/source/images/energy/distribution.png)用於設計家電占比和電力去向。
- [evcc 充電計畫](https://github.com/evcc-io/docs/blob/main/src/content/docs/en/features/plans.mdx)、[動態電價](https://github.com/evcc-io/docs/blob/main/src/content/docs/en/features/dynamic-prices.mdx)、[家庭電池](https://github.com/evcc-io/docs/blob/main/src/content/docs/en/features/battery.mdx)以及[充電分布截圖](https://github.com/evcc-io/docs/blob/main/src/assets/features/screenshots/dynamicprice-plan-en-light-1x.webp)，提供排程與成本試算的操作參考。
- [Lumina Energy Card](https://github.com/Giorgio866/lumina-energy-card) 的住宅模型與設備標記提供互動參考。住宅與設備讀值由本頁獨立設計，未引用他方程式、模型或圖像。
- `day.webp`、`dusk.webp`、`night.webp` 為本專案用 OpenAI 圖像工具生成的原創住宅，沿用同一組三種光照狀態。品牌圖形、曲線、電流為自繪 SVG，設備圖示使用 Lucide。索引預覽取自實際畫面。

執行 `npm test -- --maxWorkers=1 src/demos/dashboard/flux` 可驗證電量守恆、計價、排程比較、設備切換、直接開關與重設。

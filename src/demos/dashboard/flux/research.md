# 電境 Flux｜充電、用電與儲能研究

## 先知道哪裡用電，再安排何時充

- [Home Assistant 能源面板](https://github.com/home-assistant/home-assistant.io/blob/current/source/_dashboards/energy.markdown) 的[流向](https://github.com/home-assistant/home-assistant.io/blob/current/source/images/energy/distribution.png)與[設備分布](https://github.com/home-assistant/home-assistant.io/blob/current/source/images/energy/individual_devices.png)用來回答不同問題。前者讓人了解哪裡來的電，後者比較各項設備用量。電境把讀值疊在住宅上，選時間即可連動家電占比、電池和買賣電。
- [evcc 充電計畫](https://github.com/evcc-io/docs/blob/main/src/content/docs/en/features/plans.mdx) 先決定出發時間與目標電量，才能討論便宜的充電時段。[車輛限制](https://github.com/evcc-io/docs/blob/main/src/content/docs/en/features/limits.mdx)與[計畫畫面](https://github.com/evcc-io/docs/blob/main/src/assets/features/screenshots/plan-soc-en-light-1x.webp)讓人能直接讀到充電時數與各小時價格。電境比較可用時段內連續充電的成本，車主可按最省、最晚充完或手選。時間不足時要顯示缺少幾度。
- [evcc 最佳化計畫](https://github.com/evcc-io/docs/blob/main/src/content/docs/en/features/optimizer.mdx) 同時考慮家用負載、發電、電池與電價。[時序畫面](https://github.com/evcc-io/docs/blob/main/src/assets/features/screenshots/optimizer-timeline-en-light-1x.webp)針對多個變量並排顯示。[動態費率圖](https://github.com/evcc-io/docs/blob/main/src/assets/features/screenshots/tariffs-forecast-en-light-1x.webp)讓人看出不同時間的價差。電境採一日、逐時的示範模型，同步計算改價前後的買電、售電和電池用量。
- [家庭電池策略](https://github.com/evcc-io/docs/blob/main/src/content/docs/en/features/battery.mdx)與[保留選項](https://github.com/evcc-io/docs/blob/main/src/assets/features/screenshots/battery-buffer-en-light-1x.webp)將家庭備援與車輛需求分開。電境設定的備援百分比只限制電池放電，不讓車子在儲能低於門檻時擅自使用備援。
- [充電紀錄](https://github.com/evcc-io/docs/blob/main/src/content/docs/en/features/sessions.mdx) 區分當前充電與已完成紀錄，可看[總覽](https://github.com/evcc-io/docs/blob/main/src/assets/features/screenshots/sessions-list-en-light-1x.webp)、[明細](https://github.com/evcc-io/docs/blob/main/src/assets/features/screenshots/sessions-detail-en-light-1x.webp)和匯出。電境會保存每次模擬完成時的參數與成本。未來調價不改寫過去的紀錄。

## 驗收方向

從正午找到用電最多的設備，關掉一項家電並查看一日電費差額。改變插槍與出發時間、目標電量、充電功率、買電與賣電費率、保留電量後，最省選項仍要遵守出發限制。測試只剩一小時、最後一小時只補少量、已達標、暫停與恢復、無日照、電價相同和備援高於初始電量。完成或提前結束一次充電後再調整電價，檢查留存數字與中文 CSV 沒有變動。

以上畫面僅作同業研究。專案沿用原創三種光照的住宅圖片，資料與圖形自行實作。模擬費率是使用者可調的示範值，沒有向台電、實體設備或充電站傳送任何指令。

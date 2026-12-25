# 渡線設計研究與重構計畫

## 看過的同業介面

- [Fleetbase 託運單](https://github.com/fleetbase/docs/blob/main/docs/core-concepts/orders.md)同時追蹤目的地、貨物、站點、派送狀態與交付證明。另參照實際[地圖](https://raw.githubusercontent.com/fleetbase/docs/HEAD/docs/guides/fleet-ops/image-16.png)、[排程](https://raw.githubusercontent.com/fleetbase/docs/HEAD/docs/guides/fleet-ops/image-20.png)與[品項](https://raw.githubusercontent.com/fleetbase/docs/HEAD/docs/guides/fleet-ops/image-27.png)畫面，觀察調度員如何在大地圖與內容密集的清單間切換。
- [Navigator 司機應用程式](https://github.com/fleetbase/navigator-app)把下一站路線、時間、接續工作及交付證明分開處理。司機進站後最常核對的資訊是地址、件數、指定時段與現場交付說明。手機畫面應讓這些資訊和當下可做的動作一起出現。
- [Onfleet 官方 Node SDK](https://github.com/onfleet/node-onfleet)區分託運任務、車次、指定順序、司機及交付清單。只有排入車次的任務才會占用載量，試排、放棄與重派須有明確界線。

## 設計決策

原版在一張地圖兩旁放清單和操作，每次只能看一張單。這次按實際工作拆開區域，讓大張街道圖與交付分工主導調度畫面。用墨藍工作列、白色文件區、鮮明的路線和小面積橙色標出工作進度。交付憑單以票號、地址、印記及逐筆時間呈現。沿用本專案原創的 SVG 道路地形，加上可派送的街口和車次起點。所有研究畫面只供觀察，不打包進網站。

| 區域 | 人員與工作 | 驗收 |
| --- | --- | --- |
| 託運簿 | 站務員開單、核對時窗、貨物與收貨點，派車前可改單或作廢 | 來源為河港站，送件點從有道路可達的虛構商家選。重複未完成的單、過量與無效時段不可送出。 |
| 配送調度 | 調度員從地圖及工作清單指派，對照各車的站數、載重、預估抵達、繞行距離和逾時風險 | 滿載與超重不可選，試排不扣容量。派車後能轉進對應司機車次。已出發的下一站不可因新單被插隊。 |
| 司機任務 | 選車次處理下一站，出發、抵達、依交付條件登記簽收或回報異常 | 後續站點只有預覽，不可跳站簽收。回報無人應門後保留原車保管，回站交接後調度員可重新安排。下一站從前一站位置續行。 |
| 交付紀錄 | 查已送達、退回及作廢的經過，循單號與司機回查，取得簽收憑單 | 憑單留存司機、車號、交付時刻及方式。重派後保留每次異常和處理人，不覆寫原紀錄。 |

四個工作區以網址記住位置，共用本分頁的託運狀態。更新後回上一頁與重新整理都不會重複派送。重設前要求確認。展示使用虛構店家、固定班次與本機路網，不存取實際聯絡資料、定位服務或簽名。

## 轉運站裝車與回站交接

- [Odoo 19 派車管理](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/inventory/shipping_receiving/setup_configuration/dispatch.rst) 以批次安排裝車月台和車輛，依各車上限配載。[三步出貨](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/inventory/shipping_receiving/daily_operations/delivery_three_steps.rst) 區分出貨區與貨物交付。這裡採用已備妥的貨物，由河港站核對同趟件數和總重，司機一次裝車再逐站送件。
- [Odoo 19 退回作業](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/sales/products_prices/returns.rst) 將退回申請與倉庫收到退貨分開。[綠界宅配逆物流範例](https://github.com/ECPay/Logistic_Python/blob/HEAD/sample/sample_create_home_return_order.py) 以原物流編號關聯退件資訊。渡線模擬的是配送失敗後回站，保留同一張託運單上歷次出車、失敗及回站交接時間，不建立真實逆物流託運。

派車時只預留裝車容量，貨仍在河港站。出車前可改派。出車後的臨時新單留在站內排下一趟，先完成原車裝載的送件，試排須多算回站、交接與再出發。未交付的原件繼續占用原車實載，回站交給站務員時才解除保管，能重新派送、修改或作廢。沒有異常件的車也要空車返站才可接下一趟。每台車保留自己的位置及行車時間，站內共同裝車須等到這批所有貨都已回站。

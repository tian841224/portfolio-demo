# 三時茶務的操作與影像研究

## 點餐前要解決的問題

門市自取要先確認地點、時間和供應狀態。辦公室合購時，團員只需要看到自己的選項，主揪要能查到每杯屬於誰，門市則要確定每杯都已完成才叫號。三種工作放在同一張訂單，使用靜態前端模擬選人和接單，不連線外部平台或真實店家。

## 同業功能

- [一起喝](https://github.com/eddiechu1009-bit/peak-tea-order) 記錄信義區兩個真實門市的點餐差異。龜記 A11 店有固定甜度，青山 ATT 店的杯型、加料和品項限制互相影響。開團時設定門市、團名、截止時間，團員能修改自己點的飲料，主揪掌握結單。以此安排單人轉團單、門市固定、分人編輯和手動或到時截止。
- [辦公室飲料餐點訂購](https://github.com/evanchi1111-sys/office-drinks) 用可切換的品項畫面、未點名單和已付金額協助主揪。三時茶務在團單依同事歸戶，未收款和杯數隨刪改更新，取餐後仍可補記收款。
- [飲料團購網站](https://github.com/sandy20060226/drink-group-ordering-mvc) 分開顯示全團和個人訂單。[JOIN 揪飲](https://github.com/ZanZheng914/Join) 以公司內開團、選店與跟團為主。[你訂非官方 SDK](https://github.com/MCP-tw/nidin-mcp) 的公開說明將菜單、選項群組、購物車轉團單、送出與取消分開處理。介面因此明確區別編輯中的飲料和已送出的訂單。

## 單杯攝影觀察

查閱[品項與門市來源對照表](https://github.com/evanchi1111-sys/office-drinks/blob/HEAD/js/photos.js) 和以下實際線上點餐單杯照片，只觀察構圖、茶色和光線。

- [50 嵐龍井中央店珍珠紅茶拿鐵](https://github.com/evanchi1111-sys/office-drinks/blob/HEAD/photos/50lan/108.jpg) 的杯口略呈橢圓，冰塊與茶湯的色澤有自然差異，底部珍珠間有明暗空隙。
- [大苑子翡翠檸檬](https://github.com/evanchi1111-sys/office-drinks/blob/HEAD/photos/dayungs/14.jpg) 與[得正檸檬春烏龍](https://github.com/evanchi1111-sys/office-drinks/blob/HEAD/photos/dejeng/06.jpg) 的果汁和茶湯呈半透明，冰塊在液面，不用螢光綠表現檸檬。
- [得正焙烏龍鮮奶](https://github.com/evanchi1111-sys/office-drinks/blob/HEAD/photos/dejeng/22.jpg)、[華得來鮮奶茶](https://github.com/evanchi1111-sys/office-drinks/blob/HEAD/photos/wal/09.jpg) 與[可不可熟成紅茶](https://github.com/evanchi1111-sys/office-drinks/blob/HEAD/photos/kebuke/01.jpg) 以杯子和淺色檯面建立明確比例和接觸陰影。

菜單採用重新生成的獨立單杯實物圖，保留臺灣茶舖的器皿手感、簡潔日光和生活尺度。加冰、加料時以自製杯身插畫即時預覽配方。沒有將參考照片、標誌、文案或其他網站的頁面放進作品。

## 驗收情境

1. 選門市、可自取時段及單品。確認售罄不能點、固定甜度不能改、加料不超過兩種。加入後修改數量，總額及取餐單須一致。
2. 單點改為團購，切換團員填單並各自修改。主揪核對應收、截止和恢復收單，測試超過截止時間後的處理。
3. 送出後可在接單前取消。門市依杯貼逐杯出杯，全部完成才叫號。使用取餐單核對杯數、歸屬、價格和未付金額，回查舊單和重新開團。

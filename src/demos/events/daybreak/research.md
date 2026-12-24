# DAYBREAK 海岸路跑｜報名、領物與賽事日

## 同業與介面觀察

- [Orani 360 半馬橫幅](https://github.com/warrenchaudhry/orani_360/blob/HEAD/app/assets/images/orani-360-banner.jpg)以跑者動作產生水平動勢，[海報](https://github.com/warrenchaudhry/orani_360/blob/HEAD/app/assets/images/orani-360-poster.jpg)將賽事名稱及日期編排成大字圖形。[Rehabathon 的寬版](https://github.com/vishnupriyan-srithar/rehabathon/blob/HEAD/rehab/assets/hero-early-bird.jpg)與[手機版](https://github.com/vishnupriyan-srithar/rehabathon/blob/HEAD/rehab/assets/hero-early-bird-mobile.jpg)讓同一主體在橫幅及窄長畫面中保留關鍵訊息。海岸路跑沿用原創日出跑者照片與斜體字標，以里程、起跑時間、號碼布為主要辨識。跑者在賽道和領物畫面會看見相同組別代號。
- [RaceDay 賽事詳情](https://github.com/mdkmotsuenyane/RaceDay/blob/HEAD/RaceDay.Mvc/Views/Events/Details.cshtml)先呈現起終點、日期、組別與參賽資格，再選擇組別報名。[參賽者頁](https://github.com/mdkmotsuenyane/RaceDay/blob/HEAD/RaceDay.Mvc/Views/Participant/Dashboard.cshtml)有個人報名編號、目前狀態及撤回。台東沿海多段共用同一補給站，這裡會分辨去回程，讓跑者先用自己的配速試算經過時間、爬升、預計完賽及關門餘裕，再選里程。
- [Running Event Registration System 的登記表](https://github.com/Noerz/Running-Event-Registration-System/blob/HEAD/resources/views/register/create.blade.php)顯示組別費用與可用名額，額滿時關閉報名。[進度頁](https://github.com/Noerz/Running-Event-Registration-System/blob/HEAD/resources/views/check/index.blade.php)獨立顯示報名與繳款狀態，也有[待確認逾期處理](https://github.com/Noerz/Running-Event-Registration-System/blob/HEAD/app/Console/Commands/ExpirePendingRegistrations.php)。在本地示範中，可為內建跑者保留名額，選擇模擬刷卡或稍後繳款。逾期失效後歸還名額和接駁座位，無須輸入個資。
- [pretix 的訂單關係](https://github.com/pretix/pretix/blob/HEAD/doc/api/guides/order_lifecycle.rst)與[訂單狀態圖](https://github.com/pretix/pretix/blob/HEAD/doc/images/order_states.png)分開訂單、項目、付款與退款。[異動規格](https://github.com/pretix/pretix/blob/HEAD/doc/api/resources/orders.rst#changing-order-contents)說明同一筆變更內要同步處理費用及名額。換組前應先顯示實際補退差額。放棄異動、組別或接駁已滿都應保留原報名。
- [pretix 現場檢入](https://github.com/pretix/pretix/blob/HEAD/doc/api/resources/checkin.rst)區別無效、欠款和已檢入的票券。報名成功後才產生有效號碼布，取消、改組後的舊號碼不可用於領物。領物和跑者報到依序進行，避免重覆辦理。

## 驗收情境

測試配速超過關門時間、往返同站的不同時間、三位示範跑者爭取剩餘名額、等待繳費與逾期釋出、異動前後差額、取消重報、舊號碼失效、重複領物和報到。檢查手機返回與重新整理時已完成的紀錄可復原，同一頁可查其他跑者。本頁保留自有生成攝影與原創繪圖，外站圖片僅供比較設計。

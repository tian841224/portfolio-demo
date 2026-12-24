# 光序影院 FRAME ・購票旅程研究

## 觀察

- [繁中影城訂票專案的操作手冊](https://github.com/luyuxuan0414/movie.github.io/blob/HEAD/操作手冊.pdf)第 17 至 29 頁從電影介紹、廳別與時刻、空位、付款一路到紀錄。選位頁仍保留剛才選定的放映資料。訂單同時列出場次、票種、座位及餐點，可以事後查詢。此為公開的同業設計練習。
- [台灣影城特殊廳場次查詢的瀏覽畫面](https://github.com/RabbitKM/cinema-showtime-pipeline/blob/HEAD/docs/assets/browse-platform.png)讓人先看日期與場次。對應本案，同電影、不同日期和廳別的剩餘座位要各自計算，片長應換算到散場時間。
- [CineBook](https://github.com/bhagyabratagantayat/Cine-Book)把影廳預覽、座位鎖定和餐飲合在購票旅程。[Nexura Cinemas](https://github.com/chathunga2007/Nexura-Cinemas-Booking-System-Frontend)讓觀眾從歷次購票找回可出示的入場票。光序使用自行撰寫的相機投影呈現每個座位實際會看到的仰角與遮擋。
- [pretix 座位文件](https://github.com/pretix/pretix/blob/HEAD/doc/api/resources/seats.rst)把座位、場次、封鎖與訂單分開記錄，[訂單生命週期](https://github.com/pretix/pretix/blob/HEAD/doc/api/guides/order_lifecycle.rst)區分已付款、待處理和取消。本案將試坐、結帳暫留、已售與退票分開處理。
- [懸疑片海報的低調側光](https://github.com/luyuxuan0414/movie.github.io/blob/HEAD/cmovie3.jpg)和[台灣青春片的明亮戶外色調](https://github.com/luyuxuan0414/movie.github.io/blob/HEAD/movie9.jpg)用來分析主角比例、暗部輪廓和文字留白。原創畫面使用虛構成人角色、不同情節與攝影構圖。參考圖片僅在研究階段查看。

- 餐飲實拍參考 [Cinemax 爆米花包裝](https://github.com/ianTakumi/Cinemax/blob/HEAD/frontend/public/images/popcorn.jpg)和 [PopcornGo 套餐](https://github.com/malakyazbek-cs/popcorngo-cinema-booking/blob/HEAD/project/app/src/main/res/drawable/combomeal.jpg)。觀察紙桶口緣、爆米花落影、飲料杯高差和單品剪影。光序以朱紅、象牙白和橘紅搭配暖色側光，設計無文字的原創包裝。

## 版面和操作規劃

1. 觀眾先從放映中的三部作品挑片。電影橫幅應保留寬銀幕攝影構圖和獨有片名字樣，日期、場次、語言、級別、散場與剩餘席次在同一頁就能辨認。額滿或已開演需提供其他時刻。
2. 選場後先看大幅的觀影視角。座位圖支援滑鼠、鍵盤、觸控。試坐、建議雙人連座和實際選取互不混淆。換場次避免混用舊的位置和金額。
3. 選妥座位後配票種、餐點、付款，逐項顯示票價與總額。可返回修改。試用保留到期和付款失敗後重試，確認同一筆不能重複扣款或超賣。
4. 成功後產生電子票。觀眾可以從票夾反查單號、場次、各座票種、訂餐及金額。退票前說明退款和座位釋出，退票後原票不得重新出示。清除示範資料要經確認。
5. 本站使用虛構放映日與示範付款。以瀏覽器分頁為範圍保留購票資料，不傳送金流、會員或票證資訊。桌機、平板及小螢幕都要能完成以上流程。

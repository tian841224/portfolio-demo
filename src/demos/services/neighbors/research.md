# 庭間 COURT 的設計研究

社區服務的核心是同一件事情經過不同人，仍能知道現在該誰做什麼。手機上的住戶只需要自己的待領件、下一筆預約及報修進度。值班人員要找得到實物、核對交付資格、知道哪些住戶受停用影響。兩邊都要能看到處理結果。

## 住戶的日常首頁

- 查閱[台灣社區行動服務](https://github.com/ArvinChangz/community_system)的[包裹通知畫面](https://github.com/ArvinChangz/community_system/blob/HEAD/images/bpackage.jpg)、[公設清單](https://github.com/ArvinChangz/community_system/blob/HEAD/images/facility_list.jpg)和[預約確認程式](https://github.com/ArvinChangz/community_system/blob/HEAD/src/publicFacility/ReservationCheck.js)。當中把已領與待領分流，預約保留設施、時段、人數。庭間會將冷藏或逾時的待領件與最近預約直接放上首頁。住戶可由首頁開啟該件的領件憑證或交給特定親友代領。
- 住戶看見的是本戶紀錄。切換體驗對象之後，網址中的舊件號也得重新檢查。職員看見待領人與櫃格，不能把另一戶的預約明細暴露在住戶選時段的畫面。
- 視覺以信箱與門牌為主題。實體櫃格圖用於找東西和登記可用的位置，保留文字和可用狀態。選公設時才需要房間照片，不能用一組通用圖示代替現場的設備。

## 取件人的授權和保管責任

- [Parcel Desk 設計紀錄](https://github.com/hn83320589/Parcel-Desk/blob/HEAD/docs/DESIGN.md)與[驗收情境](https://github.com/hn83320589/Parcel-Desk/blob/HEAD/README.md)區分領取碼、本人、代領人、期限、冷藏提醒與領取完成。庭間以單件為授權範圍。同戶有兩件時只交給親友其中一件，不自動允許領走其他物品。
- 住戶端發出的憑證與管理室最後一次核對分開演示。即使對方還保有一張先前的代領碼，撤回、期限屆滿、更換親友或完成簽收後都不能再用。領件後保留誰簽收、何時取走，釋出櫃格。
- 冷藏、常溫與大型件對應不同空間。冷藏放滿不能改塞常溫櫃。逾時仍可查核取件，或由值班人員催領與退回；不能只將紅色標記消掉。

## 公設預約和排修

- [LibreBooking 暫停開放服務](https://github.com/LibreBooking/app/blob/HEAD/lib/Application/Reservation/ManageBlackoutsService.php)和[排程衝突處理](https://github.com/LibreBooking/app/blob/HEAD/lib/Application/Reservation/ReservationConflictResolution.php)對既有紀錄可採不同處理方式。庭間在停用前列出每筆受影響的預約、可替換的同額時段和應返點數。員工需先選好處理方式，再一次套用。已有其他預約或在停用範圍內的時段均不列為可用。
- [Blok 的維修工作區](https://github.com/janfaris/blok/blob/HEAD/public/tickets-screenshot.png)和[更新紀錄流程](https://github.com/janfaris/blok/blob/HEAD/src/app/api/maintenance/update-status/route.ts)保留待受理、處理中、已排除、結案幾個階段。[Odoo 維修排程](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/maintenance/maintenance_requests.rst)則在排修時保留開始、時長、人員及設備停用。庭間用一筆報修連接兩種情境，從住戶報修、排程與停用、完工、重新開放到住戶確認或退回。保留歷程讓下一班值班員可以接手。

## 影像取材範圍

下列外部資料只供實景與構圖研究。展示不載入或重製原圖、品牌或標誌。房間照片另以影像生成工具製作，人物與住家資訊均虛構。

- [小型閱覽空間](https://github.com/Zenzee7711/library-room-reservation-web/tree/HEAD/public/images)的 Room、Room1 和 StudyRoom 系列，觀察木質桌面的實際尺寸、座椅位置、側窗與投影設備。
- [鋼琴教室實拍](https://github.com/FeanorD/PianoSchool/tree/HEAD/files/img)與[鋼琴近景](https://github.com/CezarDrumea/magic-piano/tree/HEAD/img/background)，觀察自然反光、琴椅與靠牆位置。
- [桌球俱樂部](https://github.com/francoalcaraz25/TableTennisClub/tree/HEAD/images)的 gallery1、3、5、7，觀察網架、桌面和運動地板的對比及周邊活動空間。
- [小型視聽室](https://github.com/Zenzee7711/library-room-reservation-web/blob/HEAD/public/images/MultimediaRoom3.jpg)用來理解入場動線、視線高度和低照度下的座椅間距。

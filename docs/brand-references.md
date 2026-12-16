# 形象網站的同業參考與版面設計

山澗茶席保留獨立設計。其餘 38 站逐一查看同業網站的導覽、首屏與內容順序，再依各品牌的訪客需求設計操作。下表記錄設計取捨，方便日後修改時維持各站的差異。

示範內容在前端切換。地圖、行程、時段、電力與價格皆為示意資料。聲音在使用者操作後由瀏覽器合成。新增照片皆為本專案生成，沒有使用參考網站的圖片或程式碼。

## 桌機版導覽與互動

視窗寬度達 1000 像素時，以下 36 站會載入各自的桌機版。窄螢幕沿用直向內容與觸控操作。霧白、聆 One 和山澗茶席維持原樣。下方原始設計紀錄用於追溯同業參考，桌機的操作以本表為準。

| 類型 | 桌機操作 |
| --- | --- |
| 餐飲 | 溪間並排豆單、咖啡照片與杯數換算。日麥按出爐時間選麵包。鮨凪在板前逐貫選魚料。紅幕從酒吧場景翻開酒單。炭室保留菜單與主廚筆記，向下接生火、長桌、餐茶和店址。左側目錄向中央展開。 |
| 運動 | 緩身展開星期課程，另有呼吸練習。岩點以岩牆熱點選分區。輪界切里程連動海拔軌跡。浪岸從海面時間軸進入各段教學。序速以週課表切換集合資訊及跑步照片。 |
| 企業與建築 | 衡理將法律專欄與實務問答並排。日禾以柱狀圖比較發電量。聯航點選目的港重畫航線。鄰座點平面圖看座位與空間實景。汐序從常駐索引換作品，對照現場手記與材料。 |
| 產品與服飾 | 時敘用放大鏡看面盤、機芯、錶冠。木序以取樣照片與尺寸線查看家具。浮香按前中後調換香材。疊衣展開選中的穿搭。弧線從全景展車切換成三款車並排比較。 |
| 藝文 | 界面點海報進展間。藍調以唱片搭配演出時刻和試聽。頁間點書背試讀。土日點器物看釉面。光座以電影票切換場次與銀幕。 |
| 戶外與旅宿 | 稜行從等高線圖挑路線。帆嶼由羅盤刻度選時間。朝空切換地面與球頂視角。雪線點選雪道站點。澄隅保留側邊房型照片，與主景同步切換。 |
| 生活服務 | 毛球日用毛質圖鑑介紹洗護。誓日按時間翻頁。定格的黑白照片牆可直接跳到頁內大圖，往下滑或按方向鍵都能看下一張。和音提供可試彈的黑白鍵。青禾同時呈現科別、醫師和初診問答。枝日展開花束，背景隨花材換色。 |

### 維護與驗收

- `src/demos/WideView.tsx` 管理螢幕寬度與頁內跳轉。主要介紹和聯絡資訊要能直接捲到，捷徑只移動焦點與閱讀位置。炭室與山澗的目錄不鎖住畫面，點擊外側、捲動、選擇段落或按 Esc 都能收起。
- `collection/wide/Continuation.tsx` 依行業安排專文、項目與實用資訊的先後順序。定格有連續照片與拍攝筆記，緩身有直接播放的呼吸練習，土日陶所可從器物跳到對應釉面。
- `collection/wide/` 的 29 個元件共用品牌、專文、展項和聯絡資料，各自安排主要操作與版面。新增站點要在 `Wide.tsx` 登記對應元件。其餘 6 站在 `identity/`，汐序位於 `studio/`。
- 檢查 1440 × 900、1024 × 768 和 390 × 844。切換主要項目後核對照片、文字與數值，用頁內捷徑移到聯絡資訊，繼續捲動並返回展示中心確認原篩選與焦點。減少動態效果時仍須能完整閱讀及操作。

## 原始設計與同業參考

| 示範品牌 | 同業參考 | 版面 | 觀察與應用 |
| --- | --- | --- | --- |
| 溪間咖啡 | [Blue Bottle Coffee](https://bluebottlecoffee.com/us/eng) | 手沖配方吧台 | 咖啡風味與在家沖煮分開介紹。先從拉花近照進入，點杯數可換算粉量與水量。 |
| 日麥 | [Levain Bakery](https://levainbakery.com/) | 三爐麵包櫥窗 | 品項照片比長篇製程更早出現。三個拱窗按出爐時間排列，手機改成橫向麵包券。 |
| 鮨凪 | [すきやばし次郎](https://www.sushi-jiro.jp/) | 板前逐貫品鑑 | 將焦點留給單貫食材。墨黑背景上點「序、漬、炙」換食材和調味筆記。 |
| 紅幕酒吧 | [The Savoy · American Bar](https://www.thesavoylondon.com/restaurant/american-bar/) | 暗場翻頁酒單 | 先交代夜間氣氛與營業時段。翻開酒單後，按杯瀏覽酒色與風味。 |
| 緩身 | [YogaWorks](https://www.yogaworks.com/) | 每週練習日曆 | 依練習主題找課。首屏的呼吸圓環慢慢張合，下方可按星期切換姿勢、時段和練習方式。 |
| 岩點 | [Brooklyn Boulders](https://www.brooklynboulders.com/) | 岩館分區指標 | 場館與初訪資訊並重。用大寫區碼切換各區的岩壁照片，保留第一次到館入口。 |
| 輪界 | [Rapha](https://www.rapha.cc/) | 騎乘海拔剖面 | 以車隊騎行攝影帶入路線。點里程比較海拔剖面與累積爬升。 |
| 浪岸 | [Corky Carroll’s Surf School](https://www.surfschool.net/) | 浪線與教學時間軸 | 浪況與初學課程放在前面。波浪分隔海景與教學，按三段分鐘數看下水過程。 |
| 衡理法律 | [Baker McKenzie](https://www.bakermckenzie.com/en) | 契約實務專欄 | 由專業議題帶入業務。橫幅建築照片下方可展開合作、授權及合約管理問題。 |
| 日禾能源 | [Enel Green Power](https://www.enelgreenpower.com/) | 太陽能案場觀測 | 以案場和能源數據說明技術。換看工程師巡檢照，再點柱狀圖比較晴天不同時段的示意功率。 |
| 聯航物流 | [Maersk](https://www.maersk.com/) | 港口航線圖 | 按出發港與目的港組織服務。高雄出發的三條線可在示意圖上切換，文字列直達各港說明。 |
| 鄰座 | [WeWork](https://www.wework.com/zh-TW) | 工作空間巡覽 | 空間類型與使用人數放在一起。從全景切換長桌、安靜席和會議室，照片下方解釋用途。 |
| 時敘 | [Rolex](https://www.rolex.com/zh-hant) | 腕錶微距展台 | 從整錶逐步看工藝。墨綠展台可在面盤、機芯與錶冠間切換，規格另外閱讀。 |
| 木序 | [Vitra](https://www.vitra.com/en-us/home) | 家具尺寸圖錄 | 將產品攝影與技術資料相鄰排列。在照片下方開關尺寸標線，也能切到工房照片。 |
| 浮香 | [Diptyque](https://www.diptyqueparis.com/en_us/) | 香材標本籤 | 香水瓶身和原料各有位置。瓶身下的橢圓標本籤隨初、中、尾調換圖及文案。 |
| 疊衣 | [LifeWear Magazine](https://www.uniqlo.com/jp/ja/contents/lifewear-magazine/) | 秋冬穿搭展開頁 | 按穿著情境看整套造型。三套穿搭照並排，選取一套便放大該欄並更新剪裁說明。 |
| 界面美術館 | [MoMA](https://www.moma.org/) | 展覽海報與樓層導覽 | 當期展覽先行。錯位疊字海報下以作品縮圖和樓層連到三處展間。 |
| 藍調現場 | [Blue Note New York](https://www.bluenotejazz.com/nyc/) | 爵士演出海報 | 節目時段是主要入口。演出照下方橫列三場曲目，點唱片聽四個合成和弦。 |
| 頁間書店 | [Shakespeare and Company](https://www.shakespeareandcompany.com/) | 書架試讀頁 | 以選書帶出店員觀點。三本原創封面可翻讀不同摘句，再往下看短評。 |
| 土日陶所 | [Heath Ceramics](https://www.heathceramics.com/) | 器物陳列架 | 同角度比較器形與釉面。點小杯、飯碗或花器，顯示口徑、高度與表面手感。 |
| 光座戲院 | [Metrograph](https://www.metrograph.com/) | 雙片場次看板 | 從場次連到電影。切換影廳與放映室時拉開銀幕，下方的劇照對應日場與晚場。 |
| 稜行 | [Alpine Ascents](https://www.alpineascents.com/) | 山徑行程選圖 | 用山景和行程強度選擇路線。照片上標示時長，點選即可閱讀杉林、稜線或過夜路線。 |
| 帆嶼 | [The Moorings](https://www.moorings.com/) | 航海日誌 | 將航線沿途的活動排成日程。從午後開船到燈塔，時刻、舷窗照片與航程文字一起變換。 |
| 朝空 | [Napa Valley Balloons](https://www.napavalleyballoons.com/) | 晨光弧幕 | 景色先於飛行介紹。弧形天幕可以在縱谷與球頂之間換景，再認識空地勤分工。 |
| 雪線 | [Niseko United](https://www.niseko.ne.jp/en/) | 滑雪場分區圖 | 山區資訊依雪道與設施排列。切換山腳、林間與山頂會標出示意路段，下方連至分區介紹。 |
| 毛球日 | [Scenthound](https://www.scenthound.com/) | 犬種毛質圖鑑 | 從犬隻照護需求進入。三張犬隻肖像分別代表短毛、長毛和捲毛，選取後顯示相應洗護方式。 |
| 誓日婚禮 | [Style Me Pretty](https://www.stylemepretty.com/) | 花園婚禮相冊 | 從婚禮現場和物件細節說故事。照片交疊成相冊，展開迎賓、證婚與茶會時段看對應照片。 |
| 定格寫真 | [Magnum Photos](https://www.magnumphotos.com/) | 黑白人像聯絡印樣 | 攝影作品佔據主畫面。點底片框可放大人像，並讀攝影師對該畫面的筆記。 |
| 和音琴房 | [Yamaha 音樂教育](https://tw.yamaha.com/zh/education/) | 房間與試奏鍵盤 | 先體驗練習再讀課程。黑白琴鍵可實際發聲，用唱名引導彈一段旋律。 |
| 炭室 | [noma](https://www.noma.dk/) | 餐廳內景與晚餐單 | 以用餐空間和當季料理迎賓。紙本菜單疊在室內照片上，切換兩套餐序後再讀主廚說明。 |
| 澄隅 | [Aman](https://www.aman.com/) | 海岸客房畫廊 | 以旅宿地景及房間導覽為主。居中識別下用整幅橫景搭配說明，可用箭頭或房名選圖。 |
| 序速跑團 | [Tracksmith](https://www.tracksmith.com/) | 團練里程號碼布 | 從跑步影像和社群活動開始。號碼布式版面突出距離，里程會連動集合地點及訓練照片。 |
| 青禾牙醫 | [Grand Street Dental](https://www.grandstreetdental.com/) | 診間與科別導覽 | 先介紹照護環境與人。圓弧診間照片可按科別切換，接著看醫師與初診流程。 |
| 枝日花室 | [Nicolai Bergmann](https://www.nicolaibergmann.com/) | 季節花束色票 | 花束從圓心向外展開，選色票時紙張底色跟著花材改變。 |
| 弧線 | [Porsche](https://www.porsche.com/taiwan/zh-tw/) | 車系側欄展間 | 車款是導覽主軸。直式車系列表搭配橫幅車照，座位與驅動資料連動，手機將列表移至圖下。 |
| 汐序建築 | [Snøhetta](https://www.snohetta.com/) | 建築索引與大圖 | 以事務所識別和作品為主。白底側欄呈現地點及年份，右邊是大圖，下方可以圖集或清單瀏覽。 |
| 霧白 | [MAGNOLiA](https://www.hairmake-magnolia.co.jp/) | 沉浸長頁 | 把沙龍識別和形象照留在不同區域。暖白紙面搭配拱窗攝影、三幅手動切換的主視覺及護膚捲動敘事。 |
| 聆 One | [Bowers & Wilkins](https://www.bowerswilkins.com/en-us/category/headphones/) | 耳機試聽台 | 以單品大圖和功能分區說明。耳機與試聽面板左右排列，先比較降噪、續航及連線，再看五張亮點輪播。 |

## 山澗茶席的設計取捨

訪客可以先看茶席的風景，也能從目錄直接找茶。第一次到訪的人能沿著採茶、品茶、沖泡到茶寮的順序往下讀。桌機使用固定直式導覽，手機將導覽收在頂端，讓三杯茶仍能在同一排比較。

| 實際瀏覽的茶品牌官網 | 觀察到的做法 | 在山澗的設計 |
| --- | --- | --- |
| [櫻井焙茶研究所](https://sakurai-tea.jp/) | 滿版室內攝影，主選單縮在角落 | 沖茶、茶園、茶寮三幅風景由訪客自行翻閱。文章入口放在有縮圖的目錄。 |
| [紫藤廬](https://www.wistariateahouse.com/) | 茶室照片後接直書和大片留白 | 直排題字靠著沖茶畫面的暗部，長文改為橫排，讓茶園遠景和手摘特寫交疊。 |
| [琅茶](https://wolftea.com/) | 在同一張桌面上並列茶湯和乾茶 | 春茶、冬茶、焙茶以同一角度拍攝。茶杯本身就是選項，選取後會連動香氣和沖泡時間。 |
| [有記名茶](https://wangtea.com.tw/) | 茶的製造、種類和門市有不同的入口 | 目錄區分茶園手記、四時茶譜、沖泡指南和上山喝茶的時間地址。 |

## 新增或調整版面

1. 先定義使用者一進站要看到的內容，例如本日場次或空間尺寸。選擇最合適的主圖比例與文字位置，記錄在[作品清單](collection.md)。
2. 從資料挑出首頁必須先顯示的段落。首頁索引和正文共用條目，讀者點選後可跳到對應內容，直接捲動也可讀完。
3. 首頁資訊、長文、照片和實用資料可依產業重新排序。檢查網站之間的差異時，同時看手機和桌面尺寸，尤其留意文字與照片主體有無重疊。
4. 新增品牌時，以該產業最需要的互動決定畫面結構。用手機和桌機查核首屏、內文順序、操作結果，以及返回目錄的搜尋條件。

## 從首屏到頁末的閱讀方式

這輪比對同業的次屏與內容頁。每站由各自的 React 元件安排正文、照片與閱讀順序，原先四種共用內文版型已移除。山澗茶席沿用原設計。所有示範站頂端都能返回展示中心，從目錄進入會帶回篩選條件和焦點。

| 類型 | 補充參考 | 改版重點 |
| --- | --- | --- |
| 餐飲 | [Intelligentsia](https://www.intelligentsia.com/)、[鮨 よしたけ](https://www.sushi-yoshitake.com/)、[Death & Co](https://www.deathandcompany.com/) | 溪間依烘焙程度排豆單並附沖煮小抄。日麥把出爐時間和店休放在一起。鮨凪從板前細節進入席間說明。紅幕將酒單印成淺色頁，回到暗色介紹吧台。炭室交錯展示兩套晚餐。 |
| 運動 | [Glo](https://www.glo.com/)、[Touchstone](https://touchstoneclimbing.com/)、[Surfline](https://www.surfline.com/) | 緩身用課程照片安排一週。岩點依岩壁區碼介紹場館。輪界同時比較里程與爬升。浪岸按分鐘讀教學。序速以四天的時間、里程與跑姿並列。 |
| 企業 | [White & Case](https://www.whitecase.com/)、[First Solar](https://www.firstsolar.com/)、[Spaces](https://www.spacesworks.com/) | 衡理從常見問題進入契約專文。日禾從發電圖表接到巡檢與運維。聯航讓航線代號與文件清單相鄰。鄰座按人數與辦公用途比較空間。 |
| 設計產品 | [Herman Miller](https://www.hermanmiller.com/products/seating/office-chairs/aeron-chairs/)、[OMEGA](https://www.omegawatches.com/)、[HASAMI PORCELAIN](https://www.hasami-porcelain.com/) | 時敘以機芯照片為背景，捲動時逐段讀面盤、機芯與錶殼。木序把尺寸線稿與技術資料放在方格紙上。浮香按香調讀三種原料。疊衣在直式刊頭旁展開三套造型。土日隨作品介紹釉色與製程。 |
| 藝文 | [Tate](https://www.tate.org.uk/whats-on)、[Village Vanguard](https://www.villagevanguard.com/)、[Film Forum](https://filmforum.org/)、[Aperture](https://www.aperture.org/) | 界面以作品大小引導參觀。藍調以開演時間編排三場演出。光座將電影劇照對應場次。頁間沿用選書封面配色連接短評。定格讓黑白照片佔主要篇幅。 |
| 戶外旅宿 | [REI](https://www.rei.com/learn/expert-advice/hiking-for-beginners.html)、[Sunsail](https://www.sunsail.com/)、[Whistler Blackcomb](https://www.whistlerblackcomb.com/)、[Rainbow Ryders](https://www.rainbowryders.com/) | 稜行以三段步道影像搭配行前清單。帆嶼以航海日誌串起時間與沿岸景色。雪線以標記區分地點。朝空先提供清晨到訪資訊。澄隅把切換房間的控制留在景觀上。 |
| 生活服務 | [School of Rock](https://www.schoolofrock.com/)，另延續前表各站的同業參考 | 毛球用三種毛質介紹照護。誓日把相冊、時程及分工拆開。和音先試彈再讀課程。枝日依色票換花束。青禾把醫師與科別併排。弧線提供三款車並列比較。 |

### 聆 One

月光銀、深海藍、暖沙三色與五張部件特寫取自以同一張首圖為參照生成的兩組影像，放在 `public/product/finishes/`。輪播、仔細看看與頁尾皆透過 `assets.ts` 讀取相同的 WebP。更新時先核對外殼的徑向髮絲紋、旋鈕和耳墊，再確認三種顏色與順序。產品為虛構，所有圖片為示意。

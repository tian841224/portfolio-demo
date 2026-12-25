# 日向小宅的看屋流程與空間研究

## 先從購屋者的決定出發

[BuildEstate](https://github.com/AAYUSH412/Real-Estate-Website) 把找物件和預約連在一起。[House Planner](https://github.com/egmalt/house-planner) 的平面視圖、尺寸與三維畫面使用相同模型。日向只處理一棟住宅的六戶，逛屋的人需要很快看懂哪間買得起、能否走到想看的位置、要約哪一戶。因此規劃四個能回查的頁面。

- 導覽先看空間照片。六個鏡位連著右側平面圖，支援觸控和鍵盤。自由漫遊可直接走過各房門，從照片進入時使用該房鏡位。短暫切回照片再返回，應保留原本走到的位置。
- 戶別頁依總價、格局與銷售狀態呈現結果。沒有符合條件時可放寬限制。已售戶保留格局可看，無法預約。
- 比較頁以相同頭期比例、年限和利率試算兩戶的自備款、貸款、月付及全部支出，金額隨選取戶別更新。明列試算範圍與單位。
- 看屋預約有可用時段、人數、確認畫面及可回查的異動。改期前舊時間仍有效。取消須確認，取消後原本的戶別不再占用預約。展示資料留在分頁，不收集聯絡資訊。

## 重新核對實際住房

- [新竹住宅 1:50 平面配置圖](https://github.com/acstep/hsinchu-house-3d/blob/HEAD/floorplan_1to50.jpg)的公領域與各房門透過走道銜接，家具擺位同時考慮開門與床邊走道。原先的電視櫃伸入房門約 34 公分，衛浴與書房的入口也容易誤認在主臥內。新配置中媒體櫃在牆面結束前收口，公用走道連到三扇獨立橫拉門。衛浴採雙片連動，避免門扇扇形掃過臉盆。
- [桃園住宅主臥](https://github.com/yulife1289-dev/chihchiehlai-portfolio/blob/HEAD/assets/projects/taoyuan-yaxin/10.jpg)、[新竹住宅](https://github.com/twd040517-a11y/nagi-design/blob/HEAD/Images/zhubei-kunshan-marble-texture-1.jpg)及[國泰住宅臥室](https://github.com/WayneWang-design/waynewang-design.github.io/blob/HEAD/uploads/guotai/09.jpg)在床頭使用固定牆面，以側邊窗採光。兩種戶型改為主臥床頭靠實牆、床腳對衣櫃，次臥床腳對隔間。書架移至內牆，書桌留給側光。
- [永和住宅](https://github.com/twd040517-a11y/nagi-design/blob/HEAD/Images/yonghe-residence-serene-light-5.jpg)和[木柵住宅](https://github.com/yulife1289-dev/chihchiehlai-portfolio/blob/HEAD/assets/projects/muzha-yuanli/15.jpg)的廚房、門面與餐椅尺度作為次序參考。餐桌與椅背之間、玄關門的開啟、爐台前通道均按實際配置核對。

以上圖面與照片僅做研究。兩種住宅、線稿、渲染、可步行模型及相機參數均由本案重設。

## 屋內淨距與尺寸線

- [新竹住宅 1:50 配置圖](https://github.com/acstep/hsinchu-house-3d/blob/HEAD/floorplan_1to50.jpg)的床、櫃與出入口能直接對照旁邊的標註，圖面邊緣另有整體尺寸。手機上保持完整位置圖，一次強調使用者選中的一段，將數字與部位名稱放在圖下，避免壓住房間操作。
- [House Planner 的平面編輯器](https://github.com/egmalt/house-planner/blob/HEAD/docs/screenshots/plan.png)將格局、家具、比例尺與分室讀值一起呈現。[功能介紹](https://github.com/egmalt/house-planner#readme)中平面和立體共用幾何資料。日向以同一戶型的室內坪數換算圖面單位，門距扣除兩側門框，床尾量至櫃面，走道量兩側牆的內緣。
- [Sweet Home 3D 的尺寸工具說明](https://github.com/ralic/sweethome-3d/blob/HEAD/SweetHome3D/src/com/eteks/sweethome3d/viewcontroller/resources/help/en/drawingDimensions.html)可吸附牆或家具邊界，必要時用延伸線移開標註。看屋者無須自己點兩次找邊界。每間房預選兩段有實際用途的距離，點讀值即定位，跟著相片與漫遊換房。開啟尺寸後切換 A、B 型可對照相同位置。所有數值均為虛構模型的公分估算，不能用來決定實屋施工尺寸或作為法規判定。

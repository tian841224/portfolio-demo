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

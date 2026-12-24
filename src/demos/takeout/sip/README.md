# 三時茶務

台灣手搖茶的辦公室團單體驗，路徑 `/#/demos/takeout/sip`。以消費者手機為起點，模擬主揪在中山北店開團自取的一個下午。

## 操作方式

- 選基茶、調味、容量、糖冰與最多兩樣配料。單價依配方即時計算，每份配方可一次點一至九杯。玻璃杯插圖會跟著茶色、冰量與配料變化。
- 開始時同事小晴已點好一杯。可模擬其他同事陸續加入，修改、刪除或加點飲品。共同下單前依人名核對分帳並選擇自取時間。
- 送出後可模擬店員叫號與確認取餐。在每位同事旁勾選收款記號，操作失誤可撤回。主揪自己的飲料會計入總價，無須向自己收款。
- 店名、人物與訂單均為虛構。展示資料只存在頁面記憶體，重設或離開後清空，不呼叫外部服務或實際收付款。

## 線上研究與插畫

- [一起喝](https://github.com/eddiechu1009-bit/peak-tea-order) 的主揪、杯型、糖冰搭配、配料限制及依人彙整。另參考 [JOIN 揪飲](https://github.com/ZanZheng914/Join) 分享的辦公室團購流程。
- [你訂非官方開源 SDK 文件](https://github.com/MCP-tw/nidin-mcp) 的菜單品項、加購、購物車和團購狀態分類。本站未連線至服務。
- [Bubble Tea](https://github.com/Petit-Lutin/bubble-tea) 探索自選口味時改變 SVG 顏色的操作方式。另觀察 ChaCha-BBT 的[冰奶茶](https://github.com/kibapika/ChaCha-BBT/blob/main/src/assets/milkTea.jpg)與[水果茶](https://github.com/kibapika/ChaCha-BBT/blob/main/src/assets/fruitTea.jpg)實拍，參考液面、切片、冰塊與杯緣的透光層次。
- 茶園、印記、杯具、果片與配料為本專案原創向量圖形，由 `Glass.tsx` 和 `Sip.tsx` 即時繪製。未使用網路圖片、商標或既有插圖。採用專案內的 Noto Serif TC 與 Lucide 操作圖示。減少動態偏好下停用液面與落料動效。

## 驗證

`npm test -- src/demos/takeout/sip` 檢查價格、配料上限、多杯分帳、修改與刪除、空單、取餐與收款動線。

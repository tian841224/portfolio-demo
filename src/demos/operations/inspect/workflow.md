# 築點驗收　從施工圖到交屋紀錄

## 同業觀察

- 在 [OpenProject BIM issue management](https://github.com/opf/openproject/blob/HEAD/docs/bim-guide/bim-issue-management/README.md) 查看工項建立、附加視點及返回原視角的畫面。住宅現場平板需要較短的路徑，採單戶 2D 工程圖與固定工作點，選取後直接帶出同位置的施工照。圖面只有標位，照片內再提供可移動的精確圈註。
- [なおしノート施工是正](https://github.com/shunsoco-stack/construction-punch-list)分開工程位置、嚴重度、負責人、期限、確認結果與退回。保留分區與交付阻擋，縮短工班回報路徑。工班提交後，只有監造能作複驗決定。退回原單重新施工，保留每次照片、原因和期限。
- 讀取 [Construction Project Records 的 Punch lists](https://github.com/constructelligence-lab/construction-project-records/blob/HEAD/GUIDE.md#punch-lists)，採一項缺失一張單。回報改善不等同通過，結案必須有確認人和時間。報表須能看出誰仍有待辦，以及阻擋交付的具體原因。
- 查看 [Home Defect Inspection 現場驗屋類別](https://github.com/qmxcore-stack/Home-Defect-Inspection/tree/HEAD/public/images)中的牆面、門框、水管及地坪照片，以及 [Wall Defect Detection 的牆面破損實例](https://github.com/ishahbazhassan/Wall-Defect-Detection-Using-Computer-Vision/tree/HEAD/uploads)。取法相鄰材質的接線、窗光與現場拍攝距離，讓人看得出位置和問題。網站內的三階段證據照另以文字生成，未使用網路照片當素材或底圖。

## 預先規畫的驗收

1. 監造從平面圖定位問題。每區對應相符的近照，可標示照片座標、填寫問題與通過標準、指派工班、設定完成期限和嚴重度。圖面之外另有可用鍵盤和手機操作的清單。相同位置不能重複開單。
2. 工班認領後選擇實際完成程度的回報照片並補充處理內容。監造對照原始照片和回報照片，第一次看見仍有缺口時退回，須記下原因與新期限。工班再次回報，監造第二次確認後結案。禁止以按兩次、重新整理或返回上一頁跳過簽核。
3. 未檢查、阻擋交屋、一般待改善、待複驗及確認完成要能辨識。檢查不同區域和責任篩選的結果。進入分區及全戶交屋報告，即使只查看部分工單，仍按完整範圍判斷交付狀態。結案報告含每次複驗與前後證據，能由瀏覽器列印或存成 PDF。
4. 示範使用虛構住宅和工班。圖片是示範材料，不能據此認定任何實際工程合格。所有操作只存在同一分頁。

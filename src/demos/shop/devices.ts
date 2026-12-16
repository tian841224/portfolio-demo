import type { Product } from './products.ts'

// 分組和規格表共用同一份型錄。陣列欄位表示隨所選版本改變的資料。
type Value = string | string[]
type Device = { kind: string; feature: string; specs: Record<string, Value> }
export const devices: Record<number, Device> = {
  1: {
    kind: '鍵盤',
    feature: '三模連線・音量旋鈕',
    specs: {
      配列: '75% 緊湊',
      鍵軸: ['線性紅軸', '段落茶軸', '靜音軸'],
      連線: '藍牙 / 2.4 GHz / USB-C',
      重量: '760 g',
      背光: '白光',
    },
  },
  2: {
    kind: '滑鼠',
    feature: '靜音微動・左右手通用',
    specs: { 握型: '對稱', 連線: ['2.4 GHz', '藍牙 / 2.4 GHz'], 重量: '68 g', 解析度: '1,600 DPI' },
  },
  3: {
    kind: '耳機',
    feature: '可旋轉耳罩・長效續航',
    specs: {
      類型: '耳罩',
      降噪: ['被動隔音', '主動降噪'],
      續航: ['48 小時', '36 小時'],
      連線: '藍牙 / 3.5 mm',
      重量: ['240 g', '260 g'],
    },
  },
  4: {
    kind: '喇叭',
    feature: '防潑水・雙機串聯',
    specs: { 輸出: ['5 W', '5 W × 2'], 連線: '藍牙', 續航: '12 小時', 重量: '280 g / 顆' },
  },
  5: {
    kind: '擴充座',
    feature: '4K HDMI・SD 讀卡',
    specs: {
      接頭: 'USB-C',
      插槽: ['6 埠', '8 埠'],
      影像輸出: 'HDMI 4K',
      網路埠: ['無', 'Gigabit LAN'],
      重量: ['88 g', '109 g'],
    },
  },
  6: {
    kind: '充電',
    feature: '20W 快充・電量顯示',
    specs: { 類型: '行動電源', 輸出: '20 W', 插槽: 'USB-A / USB-C', 重量: ['195 g', '370 g'] },
  },
  7: {
    kind: '鍵盤',
    feature: '數字鍵區・全鍵熱插拔',
    specs: {
      配列: '98% 含數字區',
      鍵軸: ['段落茶軸', '線性紅軸'],
      連線: '藍牙 / 2.4 GHz / USB-C',
      重量: '980 g',
      背光: 'RGB',
    },
  },
  8: {
    kind: '鍵盤',
    feature: '圓形鍵帽・輕量便攜',
    specs: { 配列: '65% 迷你', 鍵軸: '剪刀腳', 連線: ['藍牙', '藍牙 / 2.4 GHz'], 重量: '328 g', 背光: '無' },
  },
  9: {
    kind: '滑鼠',
    feature: '垂直握姿・拇指支撐',
    specs: { 握型: '右手直立', 連線: ['藍牙', '藍牙 / 2.4 GHz'], 重量: '116 g', 解析度: '4,000 DPI' },
  },
  10: {
    kind: '滑鼠',
    feature: '輕量電競・自訂側鍵',
    specs: { 握型: '右手', 連線: '2.4 GHz / USB-C', 重量: ['59 g', '55 g'], 解析度: ['16,000 DPI', '26,000 DPI'] },
  },
  11: {
    kind: '耳機',
    feature: '奶油白・記憶泡棉',
    specs: { 類型: '耳罩', 降噪: '主動降噪', 續航: '50 小時', 連線: '藍牙 / USB-C', 重量: '218 g' },
  },
  12: {
    kind: '耳機',
    feature: '輕巧入耳・隨身充電盒',
    specs: { 類型: '入耳', 降噪: ['被動隔音', '主動降噪'], 續航: ['8 小時', '6 小時'], 連線: '藍牙', 重量: '5 g / 耳' },
  },
  13: {
    kind: '喇叭',
    feature: '珊瑚紅・戶外防水',
    specs: { 輸出: ['12 W', '12 W × 2'], 連線: '藍牙', 續航: '16 小時', 重量: '420 g / 顆' },
  },
  14: {
    kind: '充電',
    feature: '氮化鎵・三孔輸出',
    specs: { 類型: '充電器', 輸出: ['45 W', '65 W'], 插槽: 'USB-C × 2 / USB-A', 重量: ['96 g', '115 g'] },
  },
  15: {
    kind: '擴充座',
    feature: '輕薄鋁合金・四埠擴充',
    specs: { 接頭: 'USB-C', 插槽: '4 埠 USB-C', 影像輸出: '無', 網路埠: '無', 重量: '46 g' },
  },
}
export function specification(item: Product, variant: number, key: string) {
  const value = devices[item.id].specs[key]
  return (Array.isArray(value) ? value[variant] : value) ?? '—'
}
export function deviceTerms(item: Product, index: number) {
  const device = devices[item.id]
  return [
    device.kind,
    device.feature,
    item.variants[index].name,
    ...Object.keys(device.specs).flatMap((key) => [key, specification(item, index, key)]),
  ].join(' ')
}

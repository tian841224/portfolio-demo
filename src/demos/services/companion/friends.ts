const pictures = import.meta.glob('./photos/*.webp', {eager:true, import:'default'}) as Record<string,string>
export const imageOf = (id:string, play=false) => pictures['./photos/'+id+(play?'-play':'')+'.webp']

export type Pet = {
  id:string, name:string, en:string, kind:'狗狗'|'貓咪', sex:'男生'|'女生', age:string, weight:number,
  image:string[], title:string, story:string, care:string, home:string, habit:string,
  minutes:number, alone:number, friendly:string[],
}

export const friends:Pet[] = [
  {
    id:'rice', name:'米糕', en:'Migo', kind:'狗狗', sex:'男生', age:'2 歲', weight:13,
    image:['一隻耳朵豎起的黃狗米糕，戴著紅色項圈','米糕在草地上叼著網球'],
    title:'愛追球，更愛把球交給你。',
    story:'一聽到鑰匙聲，米糕就會跑去牽繩旁坐好。在公園裡跑夠了，牠會把最心愛的網球輕輕放進你的手心。',
    habit:'早晚各散步 30 分鐘，獨處以 4 小時為限。',
    home:'喜歡和溫和的狗作伴。看到貓會追，建議無貓家庭。',
    care:'已絕育、完成疫苗。散步要用胸背帶，慢慢練習不暴衝。',
    minutes:60, alone:4, friendly:['狗狗'],
  },
  {
    id:'citrus', name:'柑仔', en:'Kan', kind:'貓咪', sex:'男生', age:'10 個月', weight:3.7,
    image:['白手套橘貓柑仔在藍色碎花被上','柑仔伸出前腳拍羽毛逗貓棒'],
    title:'小小一隻，家裡的跳高冠軍。',
    story:'只要逗貓棒一出現，柑仔就會蹲低、扭屁股，接著往空中一躍。玩累了常直接睡在志工的拖鞋上。',
    habit:'早晚各陪玩 20 分鐘，獨處不超過 4 小時。',
    home:'能和親貓的成貓慢慢熟悉，需要穩固跳台和門窗防護。',
    care:'已絕育、完成疫苗。換牙後要開始練習刷牙。',
    minutes:40, alone:4, friendly:['貓咪'],
  },
  {
    id:'coffee', name:'小墨', en:'Inky', kind:'狗狗', sex:'女生', age:'4 歲', weight:11.2,
    image:['黑色米克斯小墨在帆布床上回頭','小墨在草地上專心聞小白花'],
    title:'散步時，每一朵花都值得停留。',
    story:'小墨習慣先從遠處觀察新朋友。見面時先側身坐下，別急著伸手，幾分鐘後牠會用鼻尖悄悄碰你。',
    habit:'每天兩次、各 20 分鐘的嗅聞散步，可獨處 6 小時。',
    home:'怕突然的大聲響，適合安靜的單犬家庭。',
    care:'已絕育、完成疫苗。初期請用雙牽繩，避免受驚走失。',
    minutes:40, alone:6, friendly:[],
  },
  {
    id:'mochi', name:'花卷', en:'Hana', kind:'貓咪', sex:'女生', age:'3 歲', weight:4.6,
    image:['三花貓花卷趴在藤椅上','花卷在木窗台上伸展曬太陽'],
    title:'下午兩點，約好在窗邊見。',
    story:'花卷每天都會跟著陽光移動午睡的位置。牠喜歡坐在你旁邊看書，偶爾也會用尾巴幫你翻一頁。',
    habit:'每天 20 分鐘互動遊戲，可獨處 8 小時。',
    home:'偏好自己住，也能和穩定的狗共處。窗台一定要有防護。',
    care:'已絕育、完成疫苗。需要每週梳毛，定期檢查耳朵。',
    minutes:20, alone:8, friendly:['狗狗'],
  },
  {
    id:'snow', name:'白糖', en:'Sugar', kind:'狗狗', sex:'男生', age:'8 歲', weight:5.1,
    image:['戴著藍領巾的白色捲毛小狗白糖','白糖叼著綠色鱷魚布偶'],
    title:'出門可以，鱷魚也要一起。',
    story:'白糖走路慢條斯理，總叼著綠色小鱷魚到處逛。大門一打開，就會把布偶帶到門口迎接你。',
    habit:'每天 20 分鐘短程慢走，獨處不超過 4 小時。',
    home:'和貓狗都能相處。膝蓋怕爬樓梯，適合有電梯的家。',
    care:'已絕育、完成疫苗。需每半年追蹤膝關節與牙齒。',
    minutes:20, alone:4, friendly:['狗狗','貓咪'],
  },
  {
    id:'mist', name:'霧霧', en:'Misty', kind:'貓咪', sex:'男生', age:'6 歲', weight:5.8,
    image:['灰白色的霧霧趴在沙發旁的紙箱上','霧霧縮成一團在綠色毯子上睡著了'],
    title:'習慣把自己摺成一顆小石頭。',
    story:'霧霧特別喜歡有陽光的毛毯。傍晚會過來找人梳背，脖子一被輕輕搔到就開啟小馬達。',
    habit:'每天 20 分鐘陪玩、梳毛，可獨處 8 小時。',
    home:'可和同樣安靜的成貓分區適應。需要獨立的貓砂盆。',
    care:'已絕育、完成疫苗。需控制體重，避免自由吃到飽。',
    minutes:20, alone:8, friendly:['貓咪'],
  },
]

export type Filter = '全部'|'狗狗'|'貓咪'|'收藏'
export type Home = {daily:number, away:number, other:string}
export const baseHome:Home = {daily:60,away:4,other:'沒有'}
export function matches(pet:Pet, home:Home) {
  return pet.minutes<=home.daily && pet.alone>=home.away && (home.other==='沒有'||pet.friendly.includes(home.other))
}
export function selectFriends(filter:Filter, saved:string[], home?:Home) {
  return friends.filter(pet=>
    (filter==='全部'||(filter==='收藏'?saved.includes(pet.id):filter===pet.kind)) && (!home||matches(pet,home)))
}

export const days = ['04/20（二）','04/22（四）','04/24（六）']
export const times = ['11:00','14:00','16:00']
export const full = (pet:Pet,day:number,time:number) => (friends.indexOf(pet)+day+1)%3===time
export type Meeting = {pet:Pet,day:number,time:number,count:number}
export const slot = (m:Meeting)=>days[m.day]+' '+times[m.time]

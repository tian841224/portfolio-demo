export function Emblem() {
  return <svg width="44" height="42" viewBox="0 0 44 42" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true">
    <path d="M7 23a15 15 0 1 1 30 0M2 24q6-6 20 0t20 0M3 29q6-6 19 0t19 0M6 34q5-5 16 0t16 0M13 38q3-2 9 0t9 0"/>
    <circle cx="22" cy="14" r="4" fill="currentColor" />
  </svg>
}

// 原創海岸插畫，使用幾何分色、山脊和海面的碎光。
export function Coast() {
  return <svg className="td-coast" viewBox="0 0 340 158" preserveAspectRatio="xMidYMid slice" role="img" aria-label="夕照下的泊岸旅宿與海灣">
    <defs>
      <linearGradient id="td-sky" x2="0" y2="1">
        <stop stopColor="#e3ae88"/><stop offset="1" stopColor="#ffe7b4"/>
      </linearGradient>
      <linearGradient id="td-sea" x2=".12" y2="1">
        <stop stopColor="#91b3a5"/><stop offset="1" stopColor="#2d6a63"/>
      </linearGradient>
    </defs>
    <path fill="url(#td-sky)" d="M0 0h340v88H0z"/>
    <circle cx="222" cy="54" r="27" fill="#fff2c4"/>
    <path stroke="#fff1cf" strokeWidth="2" d="M124 31h44m-24-3h47m70 14h36m-59 5h45M19 20h63m-15 3h35" opacity=".75"/>
    <path stroke="#77533a" fill="none" d="M161 51q3-1 6 2 3-4 7-4m-25-6q3-1 5 2 2-4 5-3m18-3q2-1 4 1 2-3 5-3"/>
    <path fill="#b6a286" d="M0 32l45-15 43 20 14-2 22 15 32 9 23 11 12-2 28 12h121v13H0"/>
    <path fill="#7b9180" d="M0 33l43-4 69 26 25 2 34 13 17 3 22 9H0m340-33-34 9-34 17-26 8h94"/>
    <path fill="url(#td-sea)" d="M0 80h340v78H0z"/>
    <path fill="#4f786d" d="M340 64l-26 5-20 9-37 5h83M0 42l92 5 21 15 17 1 24 16 35 4-25 3H0"/>
    {Array.from({length: 44}, (_, i) => <path key={i} d={`M${(i*47)%340} ${85+(i*17)%73}h${7+i%5*5}`} stroke="#c3dbc6" strokeWidth=".7" opacity=".55"/>)}
    {Array.from({length: 22}, (_, i) => <path key={i} d={`M${194+i%3*8+(i*7)%15} ${82+2.7*i}h${i%3*9+11}`} stroke="#ffe7ab" strokeWidth="1.5" opacity={1-i/27}/>)}
    <path fill="#f4ce96" d="M0 72l103 24 56 13-47 6 36 7-92 36H0"/>
    <path fill="#27554b" d="M0 41l43 20 54-15 14 33 45 11 18 10-32 7-51 2 34 13-49 16 5 20H0"/>
    <path fill="#f8d5a2" d="M17 49h49V34h35v32h29v26H17z"/>
    <path fill="#bb724e" d="M16 49L0 59v33h16zm51-15L45 48h22zm63 32 11 9v17h-11z"/>
    <path d="M12 48h50m0-15h43M92 64h41" stroke="#703a2d" strokeWidth="3"/>
    <path stroke="#74513c" strokeWidth="2" fill="none" d="M20 47v-8h42v8M103 64V54h23v10m-50-8h25M76 38v24"/>
    {[23,37,51,65,79,93,107,121].map(x=><path key={x} fill="#245246" d={`M${x} 90V78a4 4 0 0 1 8 0v12z`}/>)}
    <path fill="#305648" d="M82 40h6v11h-6zm9 0h6v11h-6zM22 54h11v12H22zm16 0h11v12H38zm16 0h11v12H54z"/>
    <path fill="#183f36" d="M0 6q45 3 36 20 12 7-4 11l-18 1 8 26q11-12 17 3 9-49 13 10 7-5 16 9 8-38 14 0l20 8 42 1-51 7-47 16-5 40H0"/>
    <path fill="#123e37" d="M0 85l29 8 18 32 34-4 14 11 23-3 29 13 35 16H0m340-5-67 5 33-16 34-12"/>
    <path fill="#fff2d3" d="M270 107l13-24v24zm16 0V90l7 17zM269 110h27l-6 4h-18z"/>
  </svg>
}

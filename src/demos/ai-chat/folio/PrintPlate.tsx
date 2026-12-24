export function PrintPlate() {
  return (
    <svg
      className="fl-figure"
      viewBox="0 0 560 155"
      role="img"
      aria-label="港邊藝術節的專冊、邀請函與摺頁打樣"
    >
      <defs>
        <pattern id="fo-paper" width="3" height="3" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".6" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="560" height="155" fill="currentColor" opacity=".055" />
      <g transform="translate(58 24) skewY(-7)">
        <path fill="#b0a696" d="M-7 2 0 0H82V115L75 118H-7Z" />
        <path fill="#fff" d="M-7 117 0 109H82L75 117Z" />
        <rect width="82" height="109" fill="currentColor" />
        <text x="10" y="21" fill="#ffebca" fontSize="13" letterSpacing="1">
          港邊
        </text>
        <text x="10" y="35" fill="#ffebca" fontSize="8" letterSpacing="3">
          藝術節
        </text>
        <circle cx="52" cy="60" r="24" fill="#ff9069" />
        <path fill="#ffebca" d="M0 89q12-21 41-14t41-8v42H0Z" />
        <path fill="url(#fo-paper)" d="M0 93q12-21 41-14t41-8v38H0Z" />
      </g>
      <g transform="translate(196 37) rotate(5)">
        <rect width="126" height="74" fill="currentColor" />
        <path fill="#eee3ca" d="M0 74V60L35 42Q80 20 126 36V74Z" />
        <text x="9" y="14" fill="#fff" fontSize="7" letterSpacing="2">
          INVITATION
        </text>
        <circle cx="96" cy="39" r="20" fill="#fd8760" />
        <path fill="currentColor" d="M10 60v2h61v-2zm0 6v1h45v-1Z" />
      </g>
      <g transform="translate(365 20)">
        <path fill="#ff9069" d="M0 0 45 13 90 0 135 13V116L90 103 45 116 0 103Z" />
        <path fill="currentColor" d="M0 70 45 83 90 70 135 83V116L90 103 45 116 0 103Z" />
        <path fill="#270e1a" opacity=".19" d="M45 13 90 0V103L45 116Z" />
        {[0, 1, 2].map((i) => (
          <g
            transform={
              'translate(' + 45 * i + ' ' + (i === 1 ? 13 : 0) + ') skewY(' + (i === 1 ? -16 : 16) + ')'
            }
            key={i}
          >
            <text x="6" y="20" fontFamily="Georgia" fontSize="13" fill="currentColor">
              0{i + 1}
            </text>
            <path
              fill="currentColor"
              d="M6 28v1h27v-1zm0 4v1h32v-1zm0 4v1h24v-1zm0 6v1h27v-1zm0 4v1h32v-1zm0 4v1h24v-1Z"
            />
            <circle cx="21" cy="86" r="9" fill="#ffebca" />
          </g>
        ))}
      </g>
    </svg>
  )
}

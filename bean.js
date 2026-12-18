// Dad&Bean UI study. Independent vector redraw, no third-party media.
const cards = [
  ['SNAP A PHOTO', 'They woke up like this.', 'Hair doing its own thing.', '#a23d1a',
    'M0 6H7L10 2H19L22 6H27V22H0ZM18 14a5 5 0 1 1-10 0 5 5 0 1 1 10 0M22 9h2M27 3l3-3M30 6l3-1'],
  ['FILL IN THE BLANK', 'The funniest thing you', 'called me today was…', '#375d52',
    'M1 23L3 16 20 0 25 5 8 22ZM3 16L8 22M17 3L22 8M13 24H29'],
  ['ASK A QUESTION', 'If Dad turned into a', 'giant pancake, who gets', '#66497b',
    'M6 20Q0 18 0 10Q0 0 14 0Q28 0 28 10T12 20L5 25ZM10 7C10 2 19 3 17 8L14 11V12M14 15v1','the first bite?']
]
function phone(x,content,fill) {
  return `<g transform="translate(${x} 0)">
    <path d="M-4 107v36h4m239-28h4v54h-4" fill="none" stroke="#456652" stroke-width=".54"/>
    <path d="M4 42Q6 5 48 2Q124 -2 198 3Q238 5 240 44Q245 200 239 431Q238 473 195 476Q124 479 46 475Q3 473 3 434Q-3 209 4 42Z" fill="${fill}" stroke="#24593f"/>
    <path d="M6 42Q8 7 51 6Q127 4 199 7Q234 9 237 45C238 159 241 391 229 441Q224 473 186 472Q95 477 46 470Q11 467 10 433Q0 250 6 42Z" stroke="#567564" stroke-width=".5" fill="none"/>${content}</g>`
}
function card(i) {
  const [type,a,b,color,path,c=''] = cards[i]
  return `<g class="db-card" fill="${color}">
    <path d="M22 127Q23 88 62 89Q147 90 183 97Q220 102 220 148L218 338Q218 382 177 385Q132 390 76 385Q25 381 24 337Q19 235 22 127Z" fill="#fff" fill-opacity=".08" stroke="${color}" stroke-width=".57"/>
    <text x="44" y="117" font-size="7.6" font-family="monospace">${type} / FOR YOU</text>
    <text x="43" y="161" font-size="13.3">${a}<tspan x="43" dy="15">${b}</tspan><tspan x="43" dy="15">${c}</tspan></text>
    <g fill="none" stroke="${color}" stroke-width=".95">
      <path d="M54 348C47 341 44 350 54 357C65 349 59 342 54 348Z"/>
      <path transform="translate(174 341) scale(.75)" d="${path}"/>
    </g></g>`
}
export function bean(t, mini) {
  const left = phone(9,`<text x="22" y="43" font-size="12.5">Dad&amp;Bean</text>
    <g stroke="#226448" fill="none">
      <path d="M238 47C167 31 97 111 112 182S156 291 239 294"/>
      <path d="M39 286Q29 280 37 270L53 254C62 245 74 251 71 265Q70 279 61 285L63 289H59L57 286Q49 288 43 287L44 290H40Z"/>
    </g>
    <g class="db-eyes"><circle cx="131" cy="183" r="3.9"/><circle cx="148" cy="176" r="3.9"/></g>
    <circle cx="61" cy="258" r="1.2"/><circle cx="66" cy="257" r="1.2"/>
    <text x="22" y="341" font-size="10.7">Growing up happens fast.<tspan x="22" dy="14">Keep some of it.</tspan></text>`, '#f3e9db')
  const right = phone(340,`<g stroke="#496759" stroke-width=".57" fill="none">
    <rect x="22" y="26" width="92" height="27" rx="14"/><path d="M96 37l5 5 5-6"/>
    <rect x="19" y="433" width="165" height="38" rx="20" fill="#edeade" stroke-opacity=".35"/>
    <ellipse cx="82" cy="452" rx="19" ry="12" stroke="none" fill="#f5d6c1"/>
    <path stroke-width=".95" d="M39 458v-7l5-5 5 5v7h-4v-4h-2v4ZM77 457v-6a5 5 0 0 1 10 0v6h-3v-6a2 2 0 0 0-4 0v6ZM116 447h8v10h-8zM118 450h4m-4 3h3M152 456Q150 442 162 447Q170 459 152 456ZM158 450h1m1 0h1"/>
    <circle cx="207" cy="452" r="14" fill="#42594f"/><path stroke="#fff" d="M202 452h10m-5-5v10"/>
    </g><text x="34" y="43" font-size="8">For You</text>${card(0)}`, '#e7e4d9')
  const drawing = `<svg aria-hidden="true" viewBox="0 -2 592 484" fill="#195e40" font-family="Arial,sans-serif" stroke-linejoin="round" stroke-linecap="round">${left}${right}</svg>`
  if(mini) return '<div class="bean">' + drawing + '</div>'
  return `<div class="bean">${drawing}<button class="db-next" aria-label="${t('换一张卡片','Next card')}"></button></div>
    <div class="paging"><button data-dir="-1" aria-label="${t('上一张','Previous card')}">←</button><span aria-live="polite" lang="en"></span><button data-dir="1" aria-label="${t('下一张','Next card')}">→</button></div>`
}
export function bindBean(main,t,state) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  function show(i, dir=0) {
    state.i = (i + cards.length) % cards.length
    const [type,a,b] = cards[state.i]
    const text = [type,a,b,cards[state.i][5]].filter(Boolean).join(' ')
    main.querySelector('.paging span').innerHTML = (state.i+1) + ' / 3<span class="sr">' + text + '</span>'
    main.querySelector('.db-card').outerHTML = card(state.i)
    if(dir && !reduce.matches) {
      main.querySelector('.db-card').animate([{opacity:0,transform:'translateY('+dir*52+'px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})

    }
  }
  show(state.i ?? 0)
  for (const button of main.querySelectorAll('button')) button.onclick = ()=>{
    const dir = Number(button.dataset.dir || 1)
    show(state.i + dir,dir)
  }
}

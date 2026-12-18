function drawing() {
  return `<svg viewBox="0 0 600 350" aria-hidden="true" class="seeds" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <filter id="pencil" x="-5%" y="-8%" width="110%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" result="grain"/>
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="3.3" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs>
    <g filter="url(#pencil)">
      <g stroke-width="1.8">
        <path d="M60 261q9-2 15 0m10 0q88-4 141 0t151-2q37-1 86 1m10 0 33 1m13 0h5M167 269l19-1m114 8 7-1m27-6q20 1 28-1m80-41q5 3 6 11 0-11 8-18m-329 25q-2-9-6-11m10 10 3-4"/>
        <path d="M103 277l3-1m142 12h1m244-10h3M172 147l-7-6m10-3-3-7m247 38 5-5"/>
      </g>
      <g class="bud tall">
        <path d="M225 170Q213 131 238 94"/>
        <path fill="#eef0d6" d="M222 139C192 146 175 111 184 96Q218 103 222 139Z"/>
        <path fill="#cfdbaf" d="M232 104C227 73 268 54 281 66 281 99 250 109 232 104Z"/>
        <path d="M199 115q19 14 22 24m11-35q12-18 32-26"/>
        <path fill="#fffcf0" d="M166 224C163 202 174 168 209 158 251 146 255 182 283 205 311 231 275 261 225 262 194 263 169 252 166 224Z"/>
        <path d="M180 213q2-16 11-23m-13 31v3" stroke-width="1.6"/>
        <g class="eyes" fill="currentColor"><ellipse cx="238" cy="209" rx="2" ry="3"/><ellipse cx="267" cy="208" rx="2" ry="3"/></g>
        <path d="M248 218q5 6 10-1"/>
        <path d="M226 221l-2 4m8-5-2 4" stroke="#b77149"/>
      </g>
      <g class="bud short">
        <path d="M364 206q10-31-6-45"/>
        <path fill="#d4dfbd" d="M366 173Q338 182 327 150 351 144 366 173Z"/>
        <path fill="#eff1d9" d="M368 180Q371 152 399 154 396 176 368 180Z"/>
        <path fill="#fffcf0" d="M315 237C316 218 345 201 361 199 389 195 412 216 403 241 395 266 354 262 337 259 320 256 313 248 315 237Z"/>
        <g class="eyes" fill="currentColor"><circle cx="333" cy="229" r="2"/><circle cx="354" cy="230" r="2"/></g>
        <path d="M340 236q3 4 7 0"/>
        <path d="M364 236l-1 3m6-3-2 4" stroke="#b77149"/>
      </g>
      <g class="drops" fill="#c7e1d9" stroke-width="1.9">
        <path d="M307 85q-16 21-4 24 15 2 4-24Z"/>
        <path d="M385 102q-17 20-5 26 14 0 5-26Z"/>
        <path d="M275 136q-10 13-3 16 8 0 3-16Z"/>
      </g>
    </g>
  </svg>`
}

export function garden(t,small) {
  const label = t('浇水','Water')
  if (small) return `<div class="garden">${drawing()}</div>`
  return `<div class="garden">
    <button aria-label="${t('给两颗芽浇水','Water both sprouts')}">
      ${drawing()}
      <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 2C9 8 4 12 5.5 17a7 7 0 0 0 13-1C19 12 15 7 12 2Z"/></svg>${label}</span>
    </button>
    <div class="sr" role="status"></div>
  </div>`
}

export function bindGarden(root,t) {
  const water = root.querySelector('.garden button')
  let timeout
  water.onclick = () => {
    clearTimeout(timeout)
    water.classList.remove('wet')
    void water.offsetWidth
    water.classList.add('wet')
    root.querySelector('[role=status]').textContent = t('已浇水','Watered')
    timeout = setTimeout(() => {
      water.classList.remove('wet')
      root.querySelector('[role=status]').textContent = ''
    },1500)
  }
  return () => clearTimeout(timeout)
}

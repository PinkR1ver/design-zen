const duration = 240
function sample(x, vertical) {
  return vertical
    ? .45 * Math.sin(x / 22) - .2 * Math.cos(x / 12)
    : .7 * Math.sin(x / 10) + .28 * Math.cos(x / 19) - .11 * Math.sin(x / 4)
}

function graph(vertical = false) {
  const series = axis => Array.from({length:duration+1}, (_, x) =>
    x + ',' + (48 - 27 * sample(x, axis)).toFixed(2))
  const points = series(vertical)
  const accents = [14, 74, 139, 202].map(x =>
    `<path stroke="#167bcc" d="M${points[x-12]} L${points[x]}"/>
     <path stroke="#cc352b" d="M${points[x]} L${points[x+11]}"/>`).join('')
  return `<svg viewBox="0 0 240 94" aria-hidden="true" preserveAspectRatio="none">
    <path stroke="#e2dfdc" d="M0 19H240 M0 47H240 M0 75H240"/>
    <polyline stroke="${vertical?'#1788b6':'#00955b'}" fill="none" stroke-width="2" points="${points.join(' ')}"/>
    ${vertical ? '<polyline stroke="#00955b" stroke-width="1.7" fill="none" points="' +
      series(false).join(' ') + '"/>' : ''}
    <g stroke-width="3" stroke-linecap="round">${vertical?'':accents}</g>
    <path class="cursor" stroke="#38112b" stroke-width="1.4" d="M0 0V94"/>
  </svg>`
}

export function monitor(t, small) {
  const preview = '<div class="target" aria-hidden="true"><i></i></div>'
  const tabs = [t('手机预览','Phone preview'),t('平板复核','Tablet review')]
  const tag = small ? 'span' : 'button'
  const heading = small ? 'div' : 'h1'
  return `<section class="monitor">
    <div class="poster">
      <div class="kicker">${t('合成演示','Synthetic demo')}</div>
      <${heading} lang="en" class="display">Home <br>Nystagmus<br>Monitor</${heading}>
      <div class="views" role="group" aria-label="${t('画面','View')}">${tabs.map((tab,i) => `<${tag} aria-pressed="${!i}">${tab}</${tag}>`).join('')}</div>
      ${small ? '' : `<div class="transport">
        <button class="play"></button>
        <input type="range" min="0" max="${duration}" value="53" aria-label="${t('画面帧','Frame')}">
        <span class="time"></span>
      </div>`}
    </div>
    <div class="devices">
      <div class="phone">
        <div class="screen">
          <div class="pair"><b>9:41</b><b>iOS</b></div>
          <div class="pair app"><b>HOME NYSTAGMUS<br>MONITOR</b><em>${t('信号预览','Signal preview')}</em></div>
          ${preview}
          <div class="pair strip"><b>${t('追踪区域','Tracking area')}</b><strong>${t('已锁定','LOCKED')}</strong></div>
          <div class="metrics">
            <div><b class="frame">053</b>${t('帧','Frame')}</div>
            <div><b>24</b>${t('帧率','FPS')}</div>
            <div><b>10.0</b>${t('秒','Sec')}</div>
          </div>
          <div class="trace"><div class="pair"><b>${t('水平信号','Horizontal signal')}</b>X</div>${graph()}</div>
        </div>
      </div>
      <div class="sheet">
        <div class="pair"><b>${t('双轴信号','Both signals')}</b><b>iPadOS</b></div>
        ${preview}${graph(true)}
        <div class="key">${t('垂直','Vertical')}<span>${t('水平','Horizontal')}</span></div>
      </div>
    </div>
  </section>`
}

export function bindMonitor(root,t,state) {
  const scene = root.querySelector('.monitor')
  const modes = root.querySelectorAll('.views button')
  const play = root.querySelector('.play')
  const slider = root.querySelector('input')
  const frame = root.querySelector('.frame')
  const time = root.querySelector('.time')
  const cursors = root.querySelectorAll('.cursor')
  let timer
  slider.value = state.frame ?? 53
  modes.forEach((button, i) => button.onclick = () => {
    modes.forEach(other => other.setAttribute('aria-pressed',String(button === other)))
    scene.classList.toggle('review',i === 1)
    state.mode = i
  })
  if (state.mode) modes[state.mode].click()
  function paint() {
    const n = slider.valueAsNumber
    state.frame = n
    scene.style.setProperty('--dx', sample(n,false)*15+'%')
    scene.style.setProperty('--dy', -sample(n,true)*15+'%')
    cursors.forEach(line => line.setAttribute('transform','translate('+ n +' 0)'))
    frame.textContent = String(n).padStart(3,'0')
    time.textContent = (n/24).toFixed(1) + t(' 秒',' s')
    slider.setAttribute('aria-valuetext', t('第 ' + n + ' 帧','Frame ' + n) + ', ' + time.textContent)
  }
  function stop() {
    clearInterval(timer)
    timer = null
    play.textContent = t('播放','Play')
  }
  play.onclick = () => {
    if (timer) return stop()
    if (slider.valueAsNumber === duration) slider.value = 0
    paint()
    play.textContent = t('暂停','Pause')
    timer = setInterval(() => {
      slider.stepUp()
      paint()
      if (slider.valueAsNumber >= duration) stop()
    },1000/24)
  }
  slider.oninput = () => { stop(); paint() }
  stop()
  paint()
  return stop
}

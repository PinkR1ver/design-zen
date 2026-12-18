const times = t => [t('晨','Dawn'), t('昼','Day'), t('夜','Night')]

function landscape(crop = false) {
  return `<svg class="scene" aria-hidden="true" viewBox="${crop ? '108 0 96 96' : '0 0 312 102'}">
    <rect width="312" height="102" fill="var(--sky)"/>
    <path class="stars" stroke="#fff3d2" stroke-linecap="round" d="M60 17h1 M115 25h1 M170 9h1 M191 28h1 M86 6h1 M232 15h1 M218 22h1 M37 27h1"/>
    <g class="sun">
      <circle r="11" fill="var(--light)"/>
      <circle class="stars" cx="-5" cy="-4" r="10" fill="var(--sky)"/>
    </g>
    <path fill="var(--far)" d="M0 47L23 33 45 40 79 25 85 27 93 25 127 38 140 34 158 39 193 28 208 30 218 26 239 35 259 38 289 28 312 32V70H0Z"/>
    <path fill="var(--hill)" d="M0 22L22 33 35 36 56 45 83 37 90 38 101 33 116 36 141 46 175 43 211 36 229 40 259 47 286 38 312 33V70H0Z"/>
    <path fill="var(--water)" d="M0 47Q120 50 312 47V102H0Z"/>
    <path stroke="#ffffff88" stroke-width=".8" d="M15 49h42m79 2h40m60 3h12m-148-2h15m14 6h30m12-2h22m-136 1h17m75 5h26"/>
    <path class="birds" stroke="#2b3935" stroke-width="1.2" fill="none" stroke-linecap="round" d="M196 18q4-1 6 2 1-4 6-5m7 9q2-2 5 0 1-3 4-4"/>
    <path fill="#fff8e2" d="M157 54V39l-9 14zM159 45v8h5z"/>
    <path fill="#293b38" d="M146 54h21l-4 3h-13z"/>
    <path fill="var(--shore)" d="M0 39l32 8 32 6 19 2-23 2-11 3 79 5 26 2 63-7 46-3-32-5 36-6 45-14v70H0Z"/>
  </svg>`
}

export function lake(t,small) {
  const tag = small ? 'span' : 'button'
  const choice = `<div class="panorama">${landscape()}
    <div class="choices" role="group" aria-label="${t('选择光线','Choose light')}">
      ${times(t).map((name,i) => `<${tag} aria-pressed="${!i}">${name}</${tag}>`).join('')}
    </div></div>`
  if (small) return `<div class="lake">${choice}</div>`
  return `<section class="lake">
    <div class="row"><div>01　${t('取景','Light')}</div>${choice}<span class="light"></span></div>
    <div class="row"><div>02　${t('显影','Film')}</div>
      <button class="develop">
        <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14"/>
          ${Array.from({length:6},(_,i)=>`<path d="M4 9H20L23 14" transform="rotate(${i*60} 16 16)"/>`).join('')}</svg>
        <span></span><b aria-hidden="true"></b>
      </button><span class="phase"></span>
    </div>
    <div class="row"><div>03　${t('入册','Album')}</div>
      <button class="save"><span class="thumb">${landscape(true)}</span><span class="label"></span>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path/></svg>
      </button><span class="count"></span>
    </div>
    <div class="sr" role="status"></div>
  </section>`
}

export function bindLake(root,t,state) {
  const get = selector => root.querySelector(selector)
  const panel = get('.lake'), choices = root.querySelectorAll('.choices button')
  const develop = get('.develop'), save = get('.save')
  const progress = state.progress ??= [0,0,0]
  const saved = state.saved ??= new Set()
  let selected = state.selected ?? 0, request, start
  const value = () => progress[selected]
  function paint() {
    develop.style.setProperty('--progress',value())
    const percent = Math.floor(value()*100) + '%'
    const readout = get('.develop b')
    if (readout.textContent !== percent) {
      readout.textContent = percent
    }
    develop.setAttribute('aria-description', times(t)[selected] + ' · ' + percent)
    get('.thumb').style.filter = 'grayscale(' + (1-value())*.95 + ')'
  }
  function refresh(feedback = '') {
    const name = times(t)[selected], done = saved.has(selected)
    panel.dataset.light = selected
    choices.forEach((button,i) => button.setAttribute('aria-pressed',String(i===selected)))
    get('.light').textContent = name
    develop.classList.toggle('running',!!request)
    get('.develop span').textContent = request ? t('暂停','Pause') :
      value() === 1 ? t('重新显影','Develop again') : value() ? t('继续','Resume') : t('开始显影','Develop')
    const phase = request ? t('显影中','Developing') :
      value() === 1 ? t('已完成','Complete') : value() ? t('已暂停','Paused') : t('待显影','Ready')
    get('.phase').textContent = phase
    save.setAttribute('aria-pressed',String(done))
    get('.save path').setAttribute('d',done?'M7 3L2 8L7 13 M2 8H12a5 5 0 0 1 0 10H9':'M3 10H17 M10 3V17')
    get('.label').textContent = done ? t('撤回入册','Undo save') : t('收入相册','Add to album')
    save.setAttribute('aria-label', get('.label').textContent + ' · ' + name)
    const count = '0' + saved.size + ' / 03'
    get('.count').textContent = (feedback || (done ? t('已入册','Saved') : '')) + '  ' + count
    get('[role=status]').textContent = [name,feedback || phase,Math.floor(value()*100)+'%',t('相册','Album'),count].join(' · ')
    paint()
  }
  function pause() {
    cancelAnimationFrame(request)
    request = null
  }
  function tick(now) {
    progress[selected] = Math.min(1,Math.max(0,(now-start)/3600))
    if (value() === 1) {
      request = null
      refresh()
    } else {
      paint()
      request = requestAnimationFrame(tick)
    }
  }
  choices.forEach((button,i) => button.onclick = () => {
    if (selected === i) return
    pause()
    state.selected = selected = i
    refresh()
  })
  develop.onclick = () => {
    if (request) pause()
    else {
      if (value() === 1) progress[selected] = 0
      start = performance.now() - value()*3600
      request = requestAnimationFrame(tick)
    }
    refresh()
  }
  save.onclick = () => {
    if (saved.delete(selected)) refresh(t('已撤回','Removed'))
    else {
      saved.add(selected)
      refresh(t('已入册','Saved'))
    }
  }
  refresh()
  return pause
}

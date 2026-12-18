const screens = [
  ['home0', '服务入口', 'Service portal'],
  ['home1', '患者访问', 'Patient access'],
  ['home2', '医生登录', 'Doctor sign-in'],
  ['home3', '医生注册', 'Doctor registration'],
  ['home4', '管理员登录', 'Admin sign-in'],
  ['phone-02-capture', '视频采集', 'Video capture'],
  ['phone-04-preview', '确认视频', 'Video preview'],
  ['desktop-02-record', '医生回看', 'Record review']
]

export function gallery(t, mini) {
  if (mini) return '<div class="hn-cover"><img src="screens/home0.png" alt=""></div>'
  return `<div class="hn">
    <div class="hn-picker">${screens.map(([,zh,en],i)=>
      `<button data-page="${i}">${t(zh,en)}</button>`).join('')}</div>
    <div class="hn-frame"></div>
    <div class="paging">
      <button data-dir="-1" aria-label="${t('上一张','Previous screen')}">←</button>
      <span aria-live="polite"></span>
      <button data-dir="1" aria-label="${t('下一张','Next screen')}">→</button>
    </div>
  </div>`
}

export function bindGallery(main,t,state) {
  const frame = main.querySelector('.hn-frame')
  const buttons = [...main.querySelectorAll('[data-page]')]
  const status = main.querySelector('.paging span')
  function show(i, focus = false) {
    state.i = (i + screens.length) % screens.length
    const [file,zh,en] = screens[state.i]
    const type = state.i < 5 ? t('线上截图','Live site capture') : t('合成样例','Synthetic sample')
    status.textContent = type + ' · ' + (state.i + 1) + ' / ' + screens.length
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed', String(j === state.i)))
    const spots = state.i === 0 ? [1,2,4].map(j=>
      `<button class="hot" data-go="${j}" aria-label="${buttons[j].textContent}"></button>`).join('') : ''
    frame.innerHTML = `<div class="shot ${state.i === 7 ? 'wide' : ''}"><img src="screens/${file}.png" alt="${t(zh,en)} · ${type}">${spots}</div>`
    if(focus) buttons[state.i].focus({preventScroll:true})
  }
  main.querySelector('.hn').onclick = e=>{
    const b = e.target.closest('button')
    if (!b) return
    if (b.hasAttribute('data-dir')) show(state.i + Number(b.dataset.dir))
    else if (b.hasAttribute('data-go')) show(Number(b.dataset.go),true)
    else if (b.hasAttribute('data-page')) show(Number(b.dataset.page))
  }
  show(state.i ?? 0)
}

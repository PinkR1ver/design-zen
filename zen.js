import {gallery, bindGallery} from './gallery.js'
import {lake, bindLake} from './lake.js'
import {bean, bindBean} from './bean.js'

const main = document.querySelector('main')
const back = document.querySelector('.back')
const languages = document.querySelectorAll('nav a')
const current = new URL(location.href)
let lang = current.searchParams.get('lang')
try {
  if (!['en','zh'].includes(lang)) lang = localStorage.getItem('lang')
} catch {}
const t = (zh, en) => lang === 'en' ? en : zh
const states = {}
const entries = () => [
  ['home-nystagmus', 'Home Nystagmus Web', gallery, bindGallery],
  ['lake', t('一湖三时', 'One Lake, Three Lights'), lake, bindLake],
  ['dad-bean', 'Dad&Bean', bean, bindBean]
]
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M1 12H22M15 5L22 12L15 19"/></svg>'
let previous, release
function render(translate = false) {
  release?.()
  if (location.hash === '#sprouts') history.replaceState(null, '', location.pathname + location.search + '#dad-bean')
  const entry = entries().find(([slug]) => '#' + slug === location.hash)
  if (!entry && location.hash) history.replaceState(null, '', location.pathname + location.search)
  document.documentElement.lang = t('zh-CN','en')
  document.title = entry ? entry[1] + ' · Design Zen' : 'Design Zen'
  document.querySelector('.skip').textContent = t('跳至内容','Skip to content')
  document.querySelector('nav').ariaLabel = t('语言','Language')
  for (const a of languages) {
    a.href = '?lang=' + a.hreflang + location.hash
    a.setAttribute('aria-current', String(a.hreflang === t('zh','en')))
  }
  back.hidden = !entry
  document.querySelector('header h1').hidden = !!entry
  back.innerHTML = arrow + t('返回目录','All works')
  back.href = location.pathname + location.search
  main.className = entry ? 'detail' : 'index'
  if (entry) {
    const [slug, title, view, setup] = entry
    const credit = {
      lake: t('艺术总监原创练习','Original study by the art director'),
      'home-nystagmus': '<a href="https://home-nystagmus.pinktalk.online/">home-nystagmus.pinktalk.online ↗</a>',
      'dad-bean': t('界面临摹','UI study') + ' · <a href="https://dadandbean.com/">Justin LaBaw-Rivers ↗</a>'
    }[slug]
    main.innerHTML = '<div class="title"><h1>' + title + '</h1><small>' + credit + '</small></div>' + view(t, false)
    release = setup(main, t, states[slug] ??= {})
    if (slug !== 'lake') {
      const zoom = document.createElement('button')
      zoom.className = 'zoom'
      zoom.textContent = t('放大','Enlarge')
      const dialog = document.createElement('dialog')
      dialog.setAttribute('aria-label',title)
      dialog.innerHTML = '<button autofocus>' + t('关闭','Close') + '</button><div></div>'
      main.querySelector('.paging').append(zoom)
      dialog.onclose = () => dialog.remove()
      dialog.querySelector('button').onclick = () => dialog.close()
      zoom.onclick = () => {
        const copy = main.querySelector('.shot img, .bean svg').cloneNode(true)
        dialog.querySelector('div').replaceChildren(copy)
        main.append(dialog)
        dialog.showModal()
        dialog.querySelector('div').scrollLeft = 0
        dialog.querySelector('div').scrollTop = 0
      }
    }
    if (!translate) {
      main.focus({preventScroll:true})
      window.scrollTo(0,0)
    }
  } else {
    main.innerHTML = document.querySelector('#principles').innerHTML + entries().map(([slug, title, view], i) => `
      <a href="#${slug}">
        <div class="print" aria-hidden="true" inert>${view(t, true)}</div>
        <div class="caption"><i>0${i+1}</i>${title}${arrow}</div>
      </a>`).join('')
    release = undefined
    if (!translate && previous) main.querySelector('a[href="#' + previous + '"]').focus()
  }
  previous = entry?.[0]
}
document.querySelector('.skip').onclick = event => {
  event.preventDefault()
  main.focus()
}
back.onclick = event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  try { history.pushState(null, '', back.href) } catch { return }
  event.preventDefault()
  render()
}
for (const link of languages) link.onclick = event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (link.hreflang === lang) return event.preventDefault()
  try { history.replaceState(null, '', link.href) } catch { return }
  event.preventDefault()
  lang = link.hreflang
  try { localStorage.setItem('lang',lang) } catch {}
  render(true)
}
window.addEventListener('hashchange', () => {
  const url = new URL(location.href)
  if (url.searchParams.has('lang') && url.searchParams.get('lang') !== lang) {
    url.searchParams.set('lang', t('zh','en'))
    try { history.replaceState(null, '', url) } catch {}
  }
  render()
})
render()
try { if (current.searchParams.has('lang')) localStorage.setItem('lang',t('zh','en')) } catch {}

'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));

const urlLanguage = new URL(location.href).searchParams.get('lang');
let preference;
try { preference = localStorage.getItem('lang'); } catch { /* Storage is optional. */ }
let lang = ['en', 'zh'].includes(urlLanguage) ? urlLanguage : preference === 'en' ? 'en' : 'zh';
const t = (zh, en) => lang === 'en' ? en : zh;
const copy = $$('[data-en]').map(node => [node, node.textContent]);
const description = $('meta[name="description"]');
const zhDescription = description.content;
const articles = $$('article');
const languages = $$('nav a');
const links = $$('.catalogue a');
let selected;

const media = matchMedia('(prefers-reduced-motion: reduce)');
const animation = $('#animation');
function motion(on) {
  document.body.classList.toggle('still', !on);
  animation.setAttribute('aria-pressed', String(on));
  animation.querySelector('small').textContent = on ? t('开', 'On') : t('关', 'Off');
}
motion(!media.matches);
media.addEventListener('change', () => motion(!media.matches));
animation.onclick = () => motion(document.body.classList.contains('still'));

const zhTurns = [
  ['山里的雨，会先落在哪里？', '在最高处的树梢。走进林子，听见叶片上沙沙作响，石阶却还是干的。等水珠攒得足够重，才一颗一颗地落下来。'],
  ['从哪条路上山？', '沿着溪流走一段，在第一座石桥前左拐。路口有一棵斜长的松树，松枝垂下来，刚好搭在亭子的檐角。'],
  ['亭子里能听见什么？', '近处是檐下的雨，远一点是溪水。等风小了，偶尔还能听见谷底有人收伞，竹柄碰到木栏杆，轻轻地响了一下。'],
  ['山腰那一片白，是云吗？', '看它往哪边走。刚才还遮住了半山的茶园，一转眼又从两棵树的空隙里穿过去。人走进去，连袖口也潮了。'],
  ['雨停以后，还有多远？', '数过三道弯，就能望见山脊。那边的路铺着细碎的白石子，和来时青灰的台阶不同。'],
  ['到了山顶，往回看呢？', '来时的路藏在树影里。只有河面上两道窄窄的光，把石桥的位置标了出来。再远处，山和天只剩一条细线。']
];
const enTurns = [
  ['Where does the rain fall first on the mountain?', 'On the highest treetops. In the woods you can hear the leaves rustle while the stone steps are still dry. Only when the drops grow heavy enough do they fall, one by one.'],
  ['Which way do we go up?', 'Follow the stream for a while, then turn left just before the first stone bridge. A pine leans over the fork in the path. Its branches rest on the corner of the pavilion roof.'],
  ['What can you hear from the pavilion?', 'Rain on the eaves, then the stream a little farther off. When the wind dies down, you can sometimes hear someone folding an umbrella in the valley, its bamboo handle tapping the wooden rail.'],
  ['Is that white patch halfway up a cloud?', 'Watch where it goes. A moment ago it covered the tea fields. Now it slips between two trees. Walk into it and even your cuffs get damp.'],
  ['How far will we have to go once the rain stops?', 'Three bends and you’ll see the ridge. The path there is paved with small white stones, quite different from the blue-grey steps we took on the way up.'],
  ['What if we look back from the summit?', 'Our path is hidden in the shadows of the trees. Two narrow strips of light on the river mark the stone bridge. Beyond it the mountains and sky meet in a fine line.']
];
const pane = $('.scroll');
const field = $('#search');
const ruler = $('#ruler');
const count = $('.count');
const previous = $('.prev');
const next = $('.next');
let active = 0;
let matches = [];
let term = '';

const rows = zhTurns.map((_, i) => {
  const row = document.createElement('div');
  row.append(document.createElement('h2'), document.createElement('p'));
  pane.append(row);
  const tick = document.createElement('button');
  tick.textContent = String(i + 1).padStart(2, '0');
  tick.onclick = () => jump(i);
  ruler.append(tick);
  return row;
});
const ticks = $$('#ruler button');

function update() {
  const position = matches.indexOf(active);
  ticks.forEach((tick, i) => tick.setAttribute('aria-current', String(i === active)));
  const label = !matches.length ? t('未找到', 'No hits') : position < 0 ? t('共' + matches.length + '轮', matches.length + ' total') : (position + 1) + ' / ' + matches.length;
  count.textContent = label;
  count.setAttribute('aria-label', (term ? t('匹配轮次 ', 'Matches ') : t('当前轮次 ', 'Question ')) + label);
  [previous, next].forEach((button, i) => {
    const action = t((i ? '下一' : '上一') + (term ? '匹配轮次' : '轮'),
      (i ? 'Next ' : 'Previous ') + (term ? 'match' : 'question'));
    button.setAttribute('aria-label', action);
    button.title = action;
    button.disabled = !matches.length;
  });
}
function topOf(row) {
  return row.offsetTop - rows[0].offsetTop;
}
function jump(i) {
  active = i;
  pane.scrollTop = topOf(rows[i]);
  const hit = rows[i].querySelector('mark');
  if (hit && hit.offsetTop + hit.offsetHeight > pane.scrollTop + pane.clientHeight) {
    pane.scrollTop = hit.offsetTop - pane.clientHeight / 2;
  }
  update();
}
function step(n) {
  if (!matches.length) return;
  let i = matches.indexOf(active);
  if (i === -1) {
    const ordered = n > 0 ? matches : matches.slice().reverse();
    jump(ordered.find(x => (x - active) * n > 0) ?? ordered[0]);
  } else jump(matches[(i + n + matches.length) % matches.length]);
}
function search(preserve = false) {
  const turns = t(zhTurns, enTurns);
  term = field.value.trim();
  const pattern = term && new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
  matches = [];
  rows.forEach((row, i) => {
    turns[i].forEach((line, j) => {
      const block = row.children[j];
      block.replaceChildren();
      (term ? line.split(pattern) : [line]).forEach((part, k) => {
        if (k % 2) {
          const mark = document.createElement('mark');
          mark.textContent = part;
          block.append(mark);
        } else block.append(part);
      });
    });
    const found = !term || !!row.querySelector('mark');
    if (found) matches.push(i);
    ticks[i].disabled = !found;
  });
  if (preserve && pane.clientHeight) jump(active);
  else if (term && matches.length) jump(matches[0]);
  else update();
}
field.oninput = event => { if (!event.isComposing) search(); };
field.oncompositionend = () => search();
field.onkeydown = event => {
  if (!event.isComposing && event.key === 'Enter') step(event.shiftKey ? -1 : 1);
};
previous.onclick = () => step(-1);
next.onclick = () => step(1);
pane.onscroll = () => {
  if (!pane.clientHeight) return;
  const i = rows.reduce((idx, row, j) => topOf(row) <= pane.scrollTop + 2 ? j : idx, 0);
  if (i !== active) {
    active = i;
    update();
  }
};

const prompts = ['如果风会说话，\n它会对你说什么？', '如果能把云带回家，\n你想把它放在哪儿？', '给今天取个名字，\n你会叫它什么？'];
const enPrompts = ['If the wind could talk,\nwhat would it tell you?', 'If you brought a cloud home,\nwhere would you put it?', 'If you could name today,\nwhat would you call it?'];
const question = $('.question');
const promptText = $('#prompt');
const start = $('#start');
const change = $('#change');
const timer = $('time');
let current = 0;
let interval;
let started;
function tickTime() {
  const seconds = Math.floor((performance.now() - started) / 1000);
  const pad = n => String(n).padStart(2, '0');
  timer.textContent = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
  timer.dateTime = 'PT' + seconds + 'S';
}
function renderCard() {
  const state = question.dataset.state;
  $('#number').textContent = t('亲子一问', 'Family question') + '　/　0' + (current + 1);
  promptText.textContent = t(prompts, enPrompts)[current];
  const recording = state === 'recording';
  const ready = state === 'ready';
  timer.hidden = ready;
  start.lastElementChild.textContent = ready ? t('开始录音', 'Record') : recording ? t('停止录音', 'Stop') : t('重新模拟', 'Try again');
  change.lastElementChild.textContent = ready ? t('换一题', 'Next question') : t('重置', 'Reset');
  $('#status').textContent = ready ? '' : recording ? t('模拟录音中', 'Simulating recording') : t('模拟已停止', 'Simulation stopped');
}
function mode(state) {
  clearInterval(interval);
  question.dataset.state = state;
  renderCard();
  if (state === 'recording') {
    started = performance.now();
    tickTime();
    interval = setInterval(tickTime, 250);
  } else if (state === 'stopped') tickTime();
}

start.onclick = () => mode(question.dataset.state === 'recording' ? 'stopped' : 'recording');
change.onclick = () => {
  if (question.dataset.state === 'ready') {
    current = (current + 1) % prompts.length;
    if (!document.body.classList.contains('still')) {
      promptText.getAnimations().forEach(a => a.cancel());
      promptText.animate([{opacity:.2, transform:'translateY(5px)'}, {opacity:1, transform:'none'}], 240);
    }
  }
  mode('ready');
};
mode('ready');


function pathFor(language, hash = location.hash) {
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  url.hash = hash;
  return url.href;
}
function syncLinks() {
  languages.forEach(link => {
    link.href = pathFor(link.hreflang);
    link.setAttribute('aria-current', String(lang === link.hreflang));
  });
  links.forEach((link, i) => link.href = pathFor(lang, articles[i].dataset.slug));
  $('.back').href = pathFor(lang, '');
  const title = selected ? selected.querySelector('h1').textContent : t('交互设计手记', 'Interaction design notes');
  document.title = selected ? title + ' · Design Zen' : 'Design Zen · ' + title;
}
function translate() {
  document.documentElement.lang = t('zh-CN', 'en');
  description.content = t(zhDescription, 'Design Zen interaction design notes. Explore a long conversation or try a simulated recording with a question in view.');
  copy.forEach(([node, zh]) => node.textContent = t(zh, node.dataset.en));
  const label = (selector, zh, en) => $(selector).setAttribute('aria-label', t(zh, en));
  label('nav', '语言', 'Language');
  label('.reading', '对话定位演示', 'Conversation navigation demo');
  label('#search', '搜索对话', 'Search the conversation');
  label('.scroll', '山行问答，可滚动阅读', 'On the trail, scrollable conversation');
  label('#ruler', '点刻度定位', 'Jump to a question');
  label('.pond', '亲子提问卡模拟录音', 'Family question card with simulated recording');
  field.placeholder = t('试搜「雨」', 'Try “rain”');
  if (['雨', 'rain'].includes(field.value.trim().toLowerCase())) field.value = t('雨', 'rain');
  ticks.forEach((tick, i) => {
    tick.title = t(zhTurns, enTurns)[i][0];
    tick.setAttribute('aria-label', tick.textContent + ' ' + tick.title);
  });
  search(true);
  renderCard();
  motion(!document.body.classList.contains('still'));
  syncLinks();
}

// Keep the same paragraph in view even when its translation wraps differently.
function bookmark() {
  const y = scrollY;
  if (!selected || !y) return { y };
  const line = $('header').offsetHeight + 16;
  const blocks = selected.querySelectorAll('.intro, .demo, .notes h2, .notes p, .notes li');
  const block = Array.from(blocks).find(node => node.getBoundingClientRect().bottom > line);
  if (!block) return { y };
  const { top, height } = block.getBoundingClientRect();
  return { y, block, line, fraction: (line - top) / height };
}
function restore({ y = 0, block, line, fraction } = {}) {
  if (block) {
    const { top, height } = block.getBoundingClientRect();
    y = scrollY + top + height * fraction - line;
  }
  scrollTo(0, y);
}
const positions = new Map();
history.scrollRestoration = 'manual';
window.addEventListener('scroll', () => positions.set(selected, bookmark()));
function route(restorePosition = false) {
  const last = selected;
  selected = articles.find(item => '#' + item.dataset.slug === location.hash);
  if (last?.contains(question) && last !== selected && question.dataset.state === 'recording') mode('stopped');
  document.body.classList.toggle('detail', !!selected);
  $('#home').hidden = $('header h1').hidden = !!selected;
  $('.back').hidden = animation.hidden = !selected;
  articles.forEach(item => item.hidden = item !== selected);
  syncLinks();
  const focus = selected ? selected.querySelector('h1') : links[articles.indexOf(last)];
  focus?.focus({ preventScroll: true });
  if (restorePosition && positions.has(selected)) restore(positions.get(selected));
  else if (!selected && last) focus.scrollIntoView({ block: 'nearest' });
  else scrollTo(0, 0);
}
function remember() {
  try { localStorage.setItem('lang', lang); } catch { /* The URL still works. */ }
}
document.addEventListener('click', event => {
  const link = event.target.closest('nav a, .catalogue a, .back, .skip');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.matches('.skip')) {
    $('#content').focus();
    scrollTo(0, 0);
    return;
  }
  const position = bookmark();
  positions.set(selected, position);
  if (link.hreflang) {
    lang = link.hreflang;
    remember();
    history.replaceState(history.state, '', link.href);
    translate();
    restore(position);
  } else if (link.matches('.back')) {
    if (history.state?.fromIndex) history.back();
    else {
      history.replaceState(null, '', link.href);
      route(true);
    }
  } else {
    history.replaceState({ index: true }, '', location.href);
    history.pushState({ fromIndex: true }, '', link.href);
    route();
  }
});
window.onpopstate = () => {
  // Keep language changes across the index and its browser-history entries.
  if (history.state?.index || history.state?.fromIndex) {
    history.replaceState(history.state, '', pathFor(lang));
  }
  route(true);
};
if (['en', 'zh'].includes(urlLanguage)) remember();
translate();
route();

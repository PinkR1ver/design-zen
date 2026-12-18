'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));

const media = matchMedia('(prefers-reduced-motion: reduce)');
const animation = $('#animation');
function motion(on) {
  document.body.classList.toggle('still', !on);
  animation.setAttribute('aria-pressed', String(on));
  animation.querySelector('span').textContent = on ? '开' : '关';
}
motion(!media.matches);
media.addEventListener('change', () => motion(!media.matches));
animation.onclick = () => motion(document.body.classList.contains('still'));

const turns = [
  ['山里的雨，会先落在哪里？', '在最高处的树梢。走进林子，听见叶片上沙沙作响，石阶却还是干的。等水珠攒得足够重，才一颗一颗地落下来。'],
  ['从哪条路上山？', '沿着溪流走一段，在第一座石桥前左拐。路口有一棵斜长的松树，松枝垂下来，刚好搭在亭子的檐角。'],
  ['亭子里能听见什么？', '近处是檐下的雨，远一点是溪水。等风小了，偶尔还能听见谷底有人收伞，竹柄碰到木栏杆，轻轻地响了一下。'],
  ['山腰那一片白，是云吗？', '看它往哪边走。刚才还遮住了半山的茶园，一转眼又从两棵树的空隙里穿过去。人走进去，连袖口也潮了。'],
  ['雨停以后，还有多远？', '数过三道弯，就能望见山脊。那边的路铺着细碎的白石子，和来时青灰的台阶不同。'],
  ['到了山顶，往回看呢？', '来时的路藏在树影里。只有河面上两道窄窄的光，把石桥的位置标了出来。再远处，山和天只剩一条细线。']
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

const rows = turns.map(([title], i) => {
  const row = document.createElement('div');
  row.append(document.createElement('h3'), document.createElement('p'));
  pane.append(row);
  const tick = document.createElement('button');
  tick.textContent = String(i + 1).padStart(2, '0');
  tick.setAttribute('aria-label', tick.textContent + '，' + title);
  tick.title = title;
  tick.onclick = () => jump(i);
  ruler.append(tick);
  return row;
});
const ticks = $$('#ruler button');

function update() {
  const position = matches.indexOf(active);
  ticks.forEach((tick, i) => tick.setAttribute('aria-current', String(i === active)));
  const label = !matches.length ? '未找到' : position < 0 ? '共' + matches.length + '轮' : (position + 1) + ' / ' + matches.length;
  count.textContent = label;
  count.setAttribute('aria-label', term ? '匹配轮次 ' + label : '当前轮次 ' + label);
  [previous, next].forEach((button, i) => {
    const action = (i ? '下一' : '上一') + (term ? '匹配轮次' : '轮');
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
function search() {
  term = field.value.trim();
  matches = [];
  rows.forEach((row, i) => {
    turns[i].forEach((line, j) => {
      const block = row.children[j];
      block.replaceChildren();
      (term ? line.split(term) : [line]).forEach((part, k) => {
        if (k) {
          const mark = document.createElement('mark');
          mark.textContent = term;
          block.append(mark);
        }
        block.append(part);
      });
    });
    const found = !term || !!row.querySelector('mark');
    if (found) matches.push(i);
    ticks[i].disabled = !found;
  });
  if (term && matches.length) jump(matches[0]);
  else update();
}
field.oninput = event => { if (!event.isComposing) search(); };
field.oncompositionend = search;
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
search();

const prompts = ['如果风会说话，\n它会对你说什么？', '如果能把云带回家，\n你想把它放在哪儿？', '给今天取个名字，\n你会叫它什么？'];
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
function mode(state) {
  clearInterval(interval);
  const recording = state === 'recording';
  const ready = state === 'ready';
  question.dataset.state = state;
  timer.hidden = ready;
  start.lastElementChild.textContent = ready ? '开始录音' : recording ? '停止录音' : '重新模拟';
  change.lastElementChild.textContent = ready ? '换一题' : '重置';
  $('#status').textContent = ready ? '' : recording ? '模拟录音中' : '模拟已停止';
  if (recording) {
    started = performance.now();
    tickTime();
    interval = setInterval(tickTime, 250);
  } else if (!ready) tickTime();
}
function ask() {
  $('#number').textContent = '亲子一问　/　0' + (current + 1);
  promptText.textContent = prompts[current];
  mode('ready');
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
  ask();
};
ask();

const menu = $('#contents');
const opener = $('#index');
function toggle(open) {
  opener.setAttribute('aria-expanded', String(open));
  menu.hidden = !open;
}
opener.onclick = () => toggle(menu.hidden);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    toggle(false);
    opener.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && !opener.contains(event.target)) toggle(false);
});

const articles = $$('article');
const homeTitle = document.title;
let selected;
history.scrollRestoration = 'manual';
function route() {
  toggle(false);
  const last = selected;
  selected = articles.find(item => '#' + item.dataset.slug === location.hash);
  if (selected && !selected.contains(question) && question.dataset.state === 'recording') mode('stopped');
  document.body.classList.toggle('detail', !!selected);
  articles.forEach(item => item.hidden = !!selected && item !== selected);
  document.title = selected ? selected.querySelector('h2').textContent + ' · Design Zen' : homeTitle;
  if (selected) {
    scrollTo(0, 0);
    selected.querySelector('h2').focus({preventScroll:true});
  } else if (last) {
    const state = history.state;
    if (state?.from === last.dataset.slug) scrollTo(0, state.y);
    else last.scrollIntoView({block:'start'});
    last.querySelector('.read').focus({preventScroll:true});
  }
}
document.addEventListener('click', event => {
  if (!opener.contains(event.target)) toggle(false);
  const link = event.target.closest('.read, .back, nav a, footer a, .skip');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.matches('footer a, .skip')) {
    if (link.matches('.skip')) $('#content').focus();
    else { scrollTo(0, 0); opener.focus({preventScroll:true}); }
    return;
  }
  if (link.matches('.back')) {
    if (history.state?.fromIndex) history.back();
    else {
      history.replaceState(null, '', location.pathname);
      route();
    }
    return;
  }
  if (!selected) history.replaceState({from:link.hash.slice(1), y:scrollY}, '', location.href);
  const fromIndex = !selected || !!history.state?.fromIndex;
  if (selected) history.replaceState({fromIndex}, '', link.hash);
  else history.pushState({fromIndex}, '', link.hash);
  route();
});
window.onpopstate = route;
route();

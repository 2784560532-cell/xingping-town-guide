'use strict';
const $ = id => document.getElementById(id);
const intro = $('intro');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
function showMap() {
  intro.hidden = true;
  intro.pause();
}
function playIntro() {
  if (reduceMotion.matches || intro.error) return showMap();
  intro.muted = true;
  intro.play().catch(showMap);
}
intro.addEventListener('ended', showMap);
intro.addEventListener('error', showMap);
reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) showMap(); });
playIntro();

// Coordinates refer to the 390 × 844 illustration. Distances are for the walking demo.
const start = [302, 601];
const bank = 'M302 601 Q254 574 231 565 Q165 535 189 507 Q201 492 224 474 Q269 438 282 408';
const bridge = bank + ' L288 394 C262 388 233 369 209 374';
const west = bridge + ' C183 375 166 388 140 394';
const spots = [
  {
    name:'青城前山-上清宫祈福', tags:'上清宫 祈福 古镇 山前 院落 道观 qingcheng shangqinggong',
    meters:350, bounds:[203,142,158,123], photo:null,
    description:'从临江亭南侧沿河向北，在石拱桥东侧继续往前。穿过松树旁的小路，白墙青瓦的院落就在左手边。',
    path:bank + ' Q298 377 304 354 Q318 292 361 245 L345 239',
    steps:[[0,'沿河向石拱桥前行'],[.52,'沿桥东小路继续向北'],[.84,'左转前往上清宫']]
  },
  {
    name:'临江亭', tags:'观景亭 亭子 竹林 河边 日落 休息 linjiangting', meters:80,
    bounds:[270,455,94,98], photo:[315,504,117],
    description:'沿竹林边的小路向北，金色屋顶下就是临江亭。站在亭前望向河湾，能看到对岸的古松。',
    path:'M302 601 L311 605 Q322 581 345 560 L316 554',
    steps:[[0,'沿竹林边的小路前行'],[.62,'左转进入临江亭']]
  },
  {
    name:'石拱桥', tags:'古桥 石桥 河湾 过桥 景点 shigongqiao', meters:230,
    bounds:[141,355,149,72], photo:[214,390,161],
    description:'从临江亭南侧沿河岸走到桥头，左转上桥。桥中央能同时望见两岸的民居和下游的临江亭。',
    path:bridge, steps:[[0,'沿河向石拱桥前行'],[.7,'左转走上石拱桥']]
  },
  {
    name:'桥西民居', tags:'民居 民宅 房子 桃花 桥头 qiaoxi minju', meters:290,
    bounds:[47,365,94,99], photo:[94,410,111],
    description:'穿过石拱桥，在西侧桥头就能看到两座小屋。靠河的白墙边有一株粉色花树。',
    path:west + ' L139 418', steps:[[0,'沿河向石拱桥前行'],[.55,'左转过桥'],[.86,'前往桥西民居']]
  },
  {
    name:'兴坪古镇老街', tags:'古街 老街 老房子 古镇 街巷 xingping guzhen laojie', meters:420,
    bounds:[17,211,120,108], photo:[76,265,136],
    description:'走过石拱桥后向北，绕过桥头的民居和松树，沿岔路向左走。木门旁的小巷就是老街入口。',
    path:west + ' Q163 374 192 351 Q204 344 187 338 L126 322 L95 306',
    steps:[[0,'沿河向石拱桥前行'],[.38,'左转过桥'],[.65,'过桥后右转'],[.83,'向左进入老街']]
  }
];
let selected = 0;
let walking = false;
let toastTimer;
const marker = $('marker'), positionDot = $('position');
function place(el, x, y) {
  el.style.left = x / 390 * 100 + '%';
  el.style.top = y / 844 * 100 + '%';
}
function thumbnail(el, spot) {
  el.classList.toggle('palace', !spot.photo);
  if (!spot.photo) return;
  const [x,y,size] = spot.photo;
  el.style.setProperty('--crop', (x-size/2)/(390-size)*100 + '% ' +
    (y-size/2)/(844-size)*100 + '% / ' + 390/size*100 + '% auto');
}
function notify(text) {
  clearTimeout(toastTimer);
  $('toast').hidden = !text;
  $('toast').textContent = text;
  if (text) toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2400);
}
function selectSpot(index, highlight = true) {
  selected = index;
  const spot = spots[index];
  const [x,y,w,h] = spot.bounds;
  if (highlight) showMap();
  notify('');
  positionDot.hidden = true;
  marker.hidden = !highlight;
  place(marker, x+w/2, y+h*.37);
  thumbnail($('photo'), spot);
  $('name').textContent = spot.name;
  $('distance').textContent = '距你' + spot.meters + 'm';
  $('photo').setAttribute('aria-label', '查看' + spot.name + '详情');
  [...$('places').children].forEach((btn,i) => btn.setAttribute('aria-pressed', i === index));
}
spots.forEach(({name,bounds},i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', name);
  btn.title = name;
  const [x,y,w,h] = bounds;
  place(btn,x,y);
  btn.style.width = w/390*100 + '%';
  btn.style.height = h/844*100 + '%';
  btn.onclick = () => {
    if (selected === i && !marker.hidden) openDetails();
    else selectSpot(i);
  };
  $('places').append(btn);
});
selectSpot(0, false);
$('locate').onclick = () => {
  showMap();
  marker.hidden = true;
  place(positionDot, ...start);
  positionDot.hidden = false;
  notify('导览起点 · 临江亭南侧');
};
function openDetails() {
  const spot = spots[selected];
  $('title').textContent = spot.name;
  $('description').textContent = spot.description;
  $('estimate').textContent = '距起点 ' + spot.meters + 'm · 步行约 ' + Math.ceil(spot.meters/75) + ' 分钟';
  thumbnail($('detailPhoto'), spot);
  $('details').showModal();
}
$('photo').onclick = $('about').onclick = openDetails;
$('dismiss').onclick = () => $('details').close();
$('details').onclick = event => {
  if (event.target !== $('details')) return;
  const box = $('details').getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) $('details').close();
};

// Horizontal swipes on the destination card change the selected landmark.
let origin;
$('card').addEventListener('touchstart', event => { origin = event.touches[0]; }, {passive:true});
$('card').addEventListener('touchend', event => {
  if (!origin) return;
  const dx = event.changedTouches[0].clientX - origin.clientX;
  const dy = event.changedTouches[0].clientY - origin.clientY;
  origin = null;
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)*1.4) {
    if (event.cancelable) event.preventDefault();
    selectSpot((selected + (dx < 0 ? 1 : -1) + spots.length) % spots.length);
  }
}, {passive:false});

const query = $('query'), results = $('results'), matches = $('matches');
window.visualViewport?.addEventListener('resize', () => {
  results.style.setProperty('--available', window.visualViewport.height + 'px');
});
let active = -1;
function closeSearch() {
  query.blur();
  query.value = '';
  query.setAttribute('aria-expanded','false');
  query.removeAttribute('aria-activedescendant');
  $('cancel').hidden = results.hidden = $('shade').hidden = $('clear').hidden = true;
  $('locate').hidden = false;
  $('map').inert = $('card').inert = false;
}
function updateSearch() {
  const term = query.value.toLowerCase().replace(/[\s-]/g,'');
  $('clear').hidden = !query.value;
  active = -1;
  query.removeAttribute('aria-activedescendant');
  matches.replaceChildren();
  spots.forEach((spot, index) => {
    if (!(spot.name + spot.tags).replace(/[\s-]/g,'').includes(term)) return;
    const option = document.createElement('button');
    option.className = 'option';
    option.id = 'match-' + index;
    option.setAttribute('role','option');
    option.innerHTML = '<span class="thumb"></span><span></span><small></small><svg class="icon"><use href="#chevron"/></svg>';
    thumbnail(option.firstElementChild, spot);
    option.children[1].textContent = spot.name;
    option.children[2].textContent = spot.meters + 'm';
    option.onclick = () => { closeSearch(); selectSpot(index); };
    matches.append(option);
  });
  results.scrollTop = 0;
  $('resultHeading').textContent = !matches.childElementCount ? '没找到景点，试试“石拱桥”或“老街”' : term ? '搜索结果' : '古镇景点';
}
function openSearch() {
  if (!results.hidden) return;
  notify('');
  $('cancel').hidden = results.hidden = $('shade').hidden = false;
  $('locate').hidden = true;
  $('map').inert = $('card').inert = true;
  query.setAttribute('aria-expanded','true');
  updateSearch();
}
query.onfocus = openSearch;
query.oninput = updateSearch;
$('clear').onclick = () => { query.value = ''; updateSearch(); query.focus(); };
$('shade').onclick = $('cancel').onclick = closeSearch;
$('lookup').onsubmit = event => {
  event.preventDefault();
  matches.children[Math.max(0,active)]?.click();
};
query.onkeydown = event => {
  if (!['ArrowUp','ArrowDown'].includes(event.key) || event.isComposing || !matches.childElementCount) return;
  event.preventDefault();
  const options = [...matches.children];
  const down = event.key === 'ArrowDown';
  active = active < 0 ? (down ? 0 : options.length-1) : (active + (down ? 1 : -1) + options.length) % options.length;
  options.forEach((option,i) => option.setAttribute('aria-selected', i === active));
  query.setAttribute('aria-activedescendant',options[active].id);
  options[active].scrollIntoView({block:'nearest'});
};

// The preview follows the same SVG path used for drawing the route.
let distance, duration, elapsed, lastTime, frame, paused;
function playbackLabel(text, symbol) {
  $('toggle').querySelector('span').textContent = text;
  $('toggle').querySelector('use').setAttribute('href','#' + symbol);
}
function paintWalk() {
  const spot = spots[selected];
  const ratio = Math.min(1, elapsed / duration);
  const { x, y } = $('route').getPointAtLength(distance * ratio);
  place(positionDot,x,y);
  $('traveled').style.strokeDasharray = distance*ratio + ' ' + distance;
  $('progress').style.width = ratio*100 + '%';
  $('remaining').textContent = '剩余 ' + Math.ceil(spot.meters*(1-ratio)) + 'm';
  $('instruction').textContent = spot.steps.filter(([at]) => ratio >= at).at(-1)[1];
  if (ratio === 1) {
    $('remaining').textContent = '已到达目的地';
    $('instruction').textContent = '全程 ' + spot.meters + 'm';
    $('stop').textContent = '返回地图';
    playbackLabel('重新演示','play');
  }
}
function advance(time) {
  elapsed += Math.max(0, Math.min(100, time-lastTime));
  lastTime = time;
  paintWalk();
  if (elapsed < duration) frame = requestAnimationFrame(advance);
}
function beginWalk() {
  cancelAnimationFrame(frame);
  showMap();
  notify('');
  $('details').close();
  const spot = spots[selected];
  walking = true;
  $('card').hidden = $('toolbar').hidden = true;
  $('places').inert = true;
  $('trace').removeAttribute('hidden');
  $('navigation').hidden = false;
  marker.hidden = positionDot.hidden = false;
  $('destination').textContent = spot.name;
  $('route').setAttribute('d',spot.path);
  $('traveled').setAttribute('d',spot.path);
  distance = $('route').getTotalLength();
  const end = $('route').getPointAtLength(distance);
  place(marker,end.x,end.y);
  duration = 5000 + spot.meters * 28;
  elapsed = 0;
  paused = false;
  $('stop').textContent = '结束导航';
  playbackLabel('暂停演示','pause');
  paintWalk();
  lastTime = performance.now();
  frame = requestAnimationFrame(advance);
}
function endWalk() {
  walking = false;
  cancelAnimationFrame(frame);
  $('card').hidden = $('toolbar').hidden = false;
  $('places').inert = false;
  $('trace').setAttribute('hidden','');
  $('navigation').hidden = true;
  selectSpot(selected,false);
}
$('go').onclick = $('detailGo').onclick = beginWalk;
$('stop').onclick = endWalk;
$('toggle').onclick = () => {
  if (elapsed >= duration) return beginWalk();
  paused = !paused;
  if (paused) {
    cancelAnimationFrame(frame);
    playbackLabel('继续演示','play');
  } else {
    playbackLabel('暂停演示','pause');
    lastTime = performance.now();
    frame = requestAnimationFrame(advance);
  }
};
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing || $('details').open) return;
  if (!results.hidden) { event.preventDefault(); closeSearch(); }
  else if (walking) endWalk();
  else { marker.hidden = positionDot.hidden = true; notify(''); }
});

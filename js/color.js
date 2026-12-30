/* 配色工作室（模組 7）。用 OKLCH 計算，明度比較接近眼睛實際看到的明暗。概念對應課本第六課第 164–165 頁。 */
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
const toLch = x => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(hex(x).slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return { l: .2104542553 * l + .793617785 * m - .0040720468 * s, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 }; };
const rgbOf = (L, C, H) => { const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
const inG = v => v.every(x => x > -.0005 && x < 1.0005);
const maxC = (L, H) => { let a = 0, b = .4; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (inG(rgbOf(L, m, H))) a = m; else b = m; } return a; };
const lchHex = (L, C, H) => '#' + rgbOf(L, Math.min(C, maxC(L, H)), H).map(v => Math.round(gam(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('');
const AREA = [.5, .25, .15, .1]; /* 預覽房間裡大約的面積 */
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

/* 說明目前配色：只描述看得到的特徵和課本的說法，不打分數 */
const palRead = p => {
  const v = p.map(toLch), avg = k => v.reduce((s, x, i) => s + x[k] * AREA[i], 0), L = avg('l'), C = avg('c'), col = v.filter(x => x.c > .035);
  let gap = 0; col.forEach(a => col.forEach(b => gap = Math.max(gap, hueGap(a.h, b.h))));
  const warm = v.reduce((s, x, i) => s + x.c * AREA[i] * Math.cos((x.h - 55) * Math.PI / 180), 0);
  const o = [['冷暖', Math.abs(warm) < .012 ? ['不明顯', '冷暖差不多，或顏色都很淡。'] : warm > 0 ? ['偏暖色', '暖色系讓人感到暖意舒適。'] : ['偏冷色', '冷色系會製造清涼感。']],
    ['色相', col.length < 2 ? ['幾乎沒有差異', '大多是接近黑、灰、白的顏色。'] : gap < 50 ? ['差異小', '顏色相近，產生簡潔、統一的整體感。'] : gap > 100 ? ['差異大', '顯得大膽、活潑。'] : ['差異中等', '有變化，也還有整體感。']],
    ['明度', L > .8 ? ['高', '讓人覺得輕快、有活力、開朗。'] : L < .55 ? ['低', '產生沉重、嚴謹的效果。'] : ['中等', '不特別輕，也不特別重。']],
    ['彩度', C > .1 ? ['高', '華麗、醒目。'] : C < .055 ? ['低', '樸素、沉穩。'] : ['中等', '有顏色，但不搶眼。']]];
  const near = Math.abs(v[2].l - v[0].l) < .1, pop = Math.max(...[0, 1, 2].map(i => 1 - Math.min(1, Math.abs(v[3].l - v[i].l) * 2 + Math.hypot(v[3].c * Math.cos(v[3].h / 57.3) - v[i].c * Math.cos(v[i].h / 57.3), v[3].c * Math.sin(v[3].h / 57.3) - v[i].c * Math.sin(v[i].h / 57.3)) * 4)));
  const ask = near ? '家具和牆面的明度很接近，家具會像融進牆裡。這是你想要的嗎？' : pop > .72 ? '點綴色和其他顏色很像，不太會跳出來。你想要整體一致，還是想讓眼睛停在某個地方？' : '點綴色面積最小，卻容易先被看到。你想讓它幫你說什麼？';
  return { o, ask };
};
const COLIDEA = [ /* 課本第 165 頁的說法，色塊為本網站示意 */
  ['色相', '相近', '簡潔、統一', ['#c98d5a', '#c9a25a', '#c0705c'], '差很多', '大膽、活潑', ['#c0584a', '#e0b541', '#3f7f95']],
  ['明度', '高', '輕快、活力、開朗', ['#f2ead9', '#dfe8dd', '#f1d9cd'], '低', '沉重、嚴謹', ['#3b4447', '#4a3d35', '#33403a']],
  ['彩度', '高', '華麗、醒目', ['#d9402f', '#f0b400', '#0a7fa8'], '低', '樸素、沉穩', ['#a89c92', '#b8b2a0', '#8f9a9c']],
  ['冷暖', '冷色系', '清涼', ['#8fb8c4', '#5b8ba0', '#a9c4bd'], '暖色系', '溫暖、舒適', ['#e3b78a', '#c9694a', '#edd2a0']]];
const FEELS = ['放鬆', '溫暖', '安靜', '專心', '有活力', '清爽', '沉穩', '被保護'];
const mini = c => `<i>${c.map(x => `<b style="background:${x}"></b>`).join('')}</i>`;
const palView = () => `<div class="cstep"><h4><i>1</i>先想感覺，再選顏色</h4><p>你希望走進這個房間的人，感覺到什麼？</p>
<div class="q"><label for="p_feel">${Q.p_feel[0]}</label><input id="p_feel" data-f="p_feel" value="${esc(D.p_feel || '')}" placeholder="${Q.p_feel[1]}" autocomplete="off"><div class="opts">${FEELS.map(f => `<button type="button" class="opt" data-feel="${f}">${f}</button>`).join('')}</div></div>
<div class="cidea">${COLIDEA.map(c => `<div><b>${c[0]}</b><p>${mini(c[3])}<span>${c[1]}</span>${c[2]}</p><p>${mini(c[6])}<span>${c[4]}</span>${c[5]}</p></div>`).join('')}</div>
<p class="note">說法整理自課本第 164–165 頁，色塊是本網站的示意。每個人對顏色的感受，也會受到文化和自己的經驗影響。你的感覺不一樣，也可以。</p></div>
<div class="cstep"><h4><i>2</i>配出自己的顏色</h4><div class="pal"><div class="palroom"><div id="room"></div><div class="arow" id="arow" aria-hidden="true"></div><div class="row"><button type="button" class="btn" data-c="gray" aria-pressed="false">只看明暗</button><button type="button" class="btn" data-c="undo" disabled>上一步</button></div></div>
<div><p class="cl">先選一個要調整的地方</p><div class="opts" id="cpart" role="radiogroup" aria-label="要調整的地方"></div><div id="cslide"></div>
<details class="cmore"><summary>不知道從哪裡開始？</summary><p class="cl">從家具的顏色長出其他顏色</p><div class="opts"><button type="button" class="opt" data-grow="near">相近的顏色</button><button type="button" class="opt" data-grow="far">加一個對比的點綴</button><button type="button" class="opt" data-grow="same">同一個顏色的深淺</button></div>
<p class="cl">或從一組現成的配色開始，再改成你的</p><div class="palp">${PALS.map((p, i) => `<button type="button" class="palb" data-preset="${i}"><span>${p[1].map(c => `<i style="background:${c}"></i>`).join('')}</span>${p[0]}</button>`).join('')}</div></details>
<div id="cwork"></div></div></div>
<div class="cread" id="cread" aria-live="polite"></div>
<p class="cl">整組一起調，看看感覺怎麼變</p><div class="opts"><button type="button" class="opt" data-all="l+">明度調高</button><button type="button" class="opt" data-all="l-">明度調低</button><button type="button" class="opt" data-all="c+">彩度調高</button><button type="button" class="opt" data-all="c-">彩度調低</button></div></div>
<div class="cstep"><h4><i>3</i>做兩個方案，比一比</h4><p>配好第一組就存成方案 A。再故意改一件事，例如把冷色換成暖色，存成方案 B。</p><div class="cab" id="cab"></div>${q('p_cmp')}</div>
<div class="cstep"><h4><i>4</i>說出你的選擇</h4>${q('p_why')}</div>`;

const ColorLab = root => {
  let part = 2, gray = false, past = [], drag = 0; const el = s => $(s, root), start = PALS[0][1];
  const cur = () => (Array.isArray(D.pal) ? D.pal : start).map(hex), st = cur().map(toLch); /* 調到灰色時仍記得色相，滑桿不會亂跳 */
  const sync = () => cur().forEach((x, i) => { const n = toLch(x); st[i] = { ...n, h: n.c < .012 ? st[i].h : n.h }; });
  const save = p => { set('pal', p); };
  const push = () => { past.push(cur()); if (past.length > 40) past.shift(); };
  const put = p => { push(); save(p); sync(); all(); };
  const room = () => { el('#room').innerHTML = roomSvg(cur()); el('#room').classList.toggle('gray', gray); el('#arow').innerHTML = cur().map((c, i) => `<i style="background:${c};flex:${AREA[i]}"></i>`).join(''); el('[data-c=undo]').disabled = !past.length;
    const r = palRead(cur()); el('#cread').innerHTML = `<b>你的配色現在是</b><dl>${r.o.map(x => `<div><dt>${x[0]}</dt><dd><b>${x[1][0]}</b>${x[1][1]}</dd></div>`).join('')}</dl><p>想一想：${r.ask}</p>`; };
  const parts = () => { el('#cpart').innerHTML = PALN.map((n, i) => `<button type="button" class="opt cp ${i === part ? 'on' : ''}" role="radio" aria-checked="${i === part}" data-part="${i}"><i style="background:${cur()[i]}"></i>${n}</button>`).join(''); };
  const grad = k => { const s = st[part], n = 13; return `linear-gradient(90deg,${Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return k === 'h' ? lchHex(Math.min(.8, Math.max(.6, s.l)), .12, t * 360) : k === 'l' ? lchHex(.18 + t * .8, s.c, s.h) : lchHex(s.l, t * maxC(s.l, s.h), s.h); }).join(',')})`; };
  const pct = () => { const s = st[part], m = maxC(s.l, s.h); return m < .004 ? 0 : Math.min(100, Math.round(s.c / m * 100)); };
  const V = { h: () => Math.round(st[part].h), l: () => Math.round((st[part].l - .18) / .8 * 100), c: pct };
  const LB = { h: ['色相', '是哪一種顏色'], l: ['明度', '左邊暗，右邊亮'], c: ['彩度', '左邊灰，右邊鮮豔'] };
  const slide = () => { el('#cslide').innerHTML = ['h', 'l', 'c'].map(k => `<label class="csl"><span><b>${LB[k][0]}</b>${LB[k][1]}</span><input type="range" min="0" max="${k === 'h' ? 360 : 100}" value="${V[k]()}" data-k="${k}" style="--g:${grad(k)}"></label>`).join('') + `<div class="cex"><label>直接選色<input type="color" value="${cur()[part]}" data-pick></label><label>色碼<input value="${cur()[part]}" maxlength="7" data-hex spellcheck="false" autocomplete="off"></label></div>`; };
  const soft = k => { $$('[data-k]', root).forEach(e => { e.style.setProperty('--g', grad(e.dataset.k)); if (e.dataset.k !== k) e.value = V[e.dataset.k](); }); el('[data-pick]').value = el('[data-hex]').value = cur()[part]; };
  const plans = () => { const now = cur().join(), any = Array.isArray(D.pal); el('#cab').innerHTML = ['A', 'B'].map(k => { const p = D['pal' + k], on = Array.isArray(p) && any && p.join() === now; return `<figure class="${on ? 'on' : ''}">${Array.isArray(p) ? roomSvg(p) : '<div class="ph">還沒有存</div>'}<figcaption><b>方案 ${k}</b>${on ? '這是我現在的選擇' : ''}</figcaption><div class="row"><button type="button" class="btn" data-keep="${k}">${Array.isArray(p) ? '用現在的配色取代' : `把現在的配色存成 ${k}`}</button>${Array.isArray(p) && !on ? `<button type="button" class="btn pri" data-use="${k}">選 ${k}</button>` : ''}</div></figure>`; }).join(''); };
  const all = () => { room(); parts(); slide(); plans(); };
  const one = (i, x) => cur().map((c, j) => j === i ? x : c);
  root.addEventListener('pointerdown', e => { if (e.target.dataset.k) drag = 0; });
  root.addEventListener('input', e => { const t = e.target, k = t.dataset.k;
    if (k) { if (!drag) { push(); drag = 1; } const s = st[part], r = k === 'c' ? 0 : s.c; if (k === 'h') s.h = +t.value; if (k === 'l') s.l = .18 + t.value / 100 * .8; if (k === 'c') s.c = t.value / 100 * maxC(s.l, s.h); save(one(part, lchHex(s.l, s.c, s.h))); room(); parts(); soft(k); plans(); }
    if ('pick' in t.dataset) { if (!drag) { push(); drag = 1; } save(one(part, t.value)); sync(); room(); parts(); soft(); plans(); } });
  root.addEventListener('change', async e => { const t = e.target; drag = 0;
    if ('hex' in t.dataset) { const v = t.value.trim().replace(/^#?/, '#').toLowerCase(); if (/^#[0-9a-f]{6}$/.test(v)) put(one(part, v)); else { t.value = cur()[part]; toast('色碼是 # 加上六個英文或數字，例如 #c9694a。'); } } });
  root.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.feel) { const v = val(D, 'p_feel'), l = v ? v.split('、') : [], n = l.includes(d.feel) ? l.filter(x => x !== d.feel) : [...l, d.feel]; set('p_feel', n.join('、')); $('#p_feel').value = D.p_feel; }
    if (d.part) { part = +d.part; parts(); slide(); el(`[data-part="${part}"]`).focus({ preventScroll: true }); }
    if (d.preset) put([...PALS[+d.preset][1]]);
    if (d.sw) put(one(part, d.sw));
    if (d.c === 'gray') { gray = !gray; b.classList.toggle('on', gray); b.setAttribute('aria-pressed', gray); room(); }
    if (d.c === 'undo' && past.length) { save(past.pop()); sync(); all(); }
    if (d.all) { const k = d.all[0], g = d.all[1] === '+' ? 1 : -1; put(st.map(s => k === 'l' ? lchHex(Math.min(.97, Math.max(.2, s.l + g * .06)), s.c, s.h) : lchHex(s.l, Math.max(0, g > 0 ? s.c * 1.3 + .008 : s.c * .7), s.h))); }
    if (d.grow) { const s = st[2], c = Math.max(s.c, .06), h = s.h, f = cur()[2]; put(d.grow === 'near' ? [lchHex(.93, .03, h + 25), lchHex(.72, .06, h - 25), f, lchHex(.78, .12, h + 40)] : d.grow === 'far' ? [lchHex(.93, .02, h), lchHex(.74, .05, h + 20), f, lchHex(.72, .14, h + 180)] : [lchHex(.94, c * .3, h), lchHex(.76, c * .6, h), f, lchHex(Math.max(.3, s.l - .22), c, h)]); }
    if (d.keep) { if (Array.isArray(D['pal' + d.keep]) && !await confirmBox(`取代方案 ${d.keep}？`, '原本存的這個方案會被現在的配色取代。', '取代')) return; if (!Array.isArray(D.pal)) save(cur()); set('pal' + d.keep, cur()); plans(); toast(`已存成方案 ${d.keep}。`); }
    if (d.use) put([...D['pal' + d.use]]); });
  all();
  /* 從學生自己的作品取色 */
  (async () => {
    const words = topSyms(D).filter(s => String(s.col || '').trim()), src = D.aiPick && D['img_' + D.aiPick] ? D.aiPick : D.img_sketch ? 'sketch' : '', u = src && await imgUrl(src); let sw = [];
    if (u) try { const i = await loadImg(u), c = document.createElement('canvas'); c.width = c.height = 60; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, 60, 60); const a = x.getImageData(0, 0, 60, 60).data, m = new Map();
      for (let j = 0; j < a.length; j += 4) { const h = '#' + [a[j], a[j + 1], a[j + 2]].map(v => v.toString(16).padStart(2, '0')).join(''), v = toLch(h), k = [Math.round(v.l * 7), Math.round(v.c * Math.cos(v.h / 57.3) * 18), Math.round(v.c * Math.sin(v.h / 57.3) * 18)].join(); const o = m.get(k) || { n: 0, w: 0, r: 0, g: 0, b: 0 }; o.n++; o.w += 1 + v.c * 40; o.r += a[j]; o.g += a[j + 1]; o.b += a[j + 2]; m.set(k, o); }
      for (const o of [...m.values()].sort((p, q) => q.w - p.w)) { const h = '#' + [o.r, o.g, o.b].map(v => Math.round(v / o.n).toString(16).padStart(2, '0')).join(''), v = toLch(h); if (sw.every(s => { const z = toLch(s); return Math.hypot(z.l - v.l, (z.c - v.c) * 2, z.c * v.c > .002 ? hueGap(z.h, v.h) / 200 : 0) > .1; })) sw.push(h); if (sw.length === 6) break; } } catch (e) { sw = []; }
    if (!root.isConnected || (!sw.length && !words.length)) return;
    el('#cwork').innerHTML = `<p class="cl">從你的作品找顏色</p>${words.length ? `<p class="note">你在模組 4 寫過：${words.map(s => `${esc(s.v)}是${esc(s.col)}`).join('、')}。</p>` : ''}${sw.length ? `<div class="opts csw">${sw.map((c, i) => `<button type="button" data-sw="${c}" style="background:${c}" aria-label="作品裡的顏色 ${i + 1}，${c}"></button>`).join('')}</div><p class="note">這些顏色取自你的${src === 'sketch' ? '草圖' : ' AI 成果'}。點一下，套用到上面選的地方。</p>` : ''}`;
  })();
};

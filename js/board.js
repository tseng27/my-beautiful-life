/* 簡易畫板，三個圖層由下到上：照片底圖（可隱藏、移動、縮放）、底稿外框、手繪。筆畫以向量紀錄，才能復原與重做；橡皮擦和清除只影響手繪，草圖預設不含底圖。 */
function Board(root, { w, h, guide, draft, onDraft, onUse, name, under, onUnder, onUnderSt }) {
  root.innerHTML = `<div class="bdtools" role="toolbar" aria-label="畫板工具">
<button type="button" class="btn on" data-t="pen" aria-pressed="true">畫筆</button><button type="button" class="btn" data-t="erase" aria-pressed="false">橡皮擦</button>
<span class="sw">${['#2b2e2c', '#4f7390', '#6f7d4a', '#b5813a', '#a2604a', '#6e6486', '#e3c766', '#ffffff'].map((c, i) => `<button type="button" data-c="${c}" style="background:${c}" aria-label="顏色 ${['深灰', '石板藍', '苔綠', '赭黃', '陶紅', '灰紫', '淺黃', '白'][i]}"></button>`).join('')}<input type="color" value="#2b2e2c" aria-label="自選顏色"></span>
<label class="rng">粗細 <input type="range" min="2" max="60" value="6" data-w></label>
<button type="button" class="btn" data-a="undo">復原</button><button type="button" class="btn" data-a="redo">重做</button><button type="button" class="btn" data-a="clear">清除</button>
<label class="btn"><span data-imgt>加入底圖</span><input type="file" accept="image/*" hidden data-img></label></div>
<div class="bdunder" hidden><div class="row"><b>底圖</b><button type="button" class="btn" data-a="move" aria-pressed="false">移動底圖</button><button type="button" class="btn" data-a="vis">隱藏底圖</button><button type="button" class="btn" data-a="fit">放回中間</button><button type="button" class="btn" data-a="drop">移除底圖</button></div>
<p class="bdhint" aria-live="polite"></p>
<div class="row"><label class="rng">濃淡 <input type="range" min="10" max="100" data-o></label><label class="rng">大小 <input type="range" min="10" max="400" data-s></label><label class="rng">旋轉 <input type="range" min="-180" max="180" data-r></label></div>
<label class="bdinc"><input type="checkbox" data-inc>存成草圖和下載時，也放進底圖</label></div>
<div class="bdstage" style="aspect-ratio:${w}/${h}"><canvas class="u" width="${w}" height="${h}" aria-hidden="true"></canvas><canvas class="g" width="${w}" height="${h}" aria-hidden="true"></canvas><canvas class="k" width="${w}" height="${h}" tabindex="0" role="img" aria-label="${name}畫板，用手指、觸控筆或滑鼠畫圖"></canvas></div>
<div class="row"><button type="button" class="btn pri" data-a="use">把這張畫存成我的草圖</button><button type="button" class="btn" data-a="save">下載草圖</button></div>`;
  const uc = $('.u', root), gc = $('.g', root), kc = $('.k', root), k = kc.getContext('2d'), buf = document.createElement('canvas'); buf.width = w; buf.height = h; const b = buf.getContext('2d');
  let ops = [], redo = [], cur = null, tool = 'pen', color = '#2b2e2c', size = 6, base = null, pic = null, st = null, move = false, stT, pen = false, dirtyT, alive = true, touched = !!draft; const pts = new Map();
  const setGuide = async s => { const i = await loadImg(svgUrl(s)); const c = gc.getContext('2d'); c.clearRect(0, 0, w, h); c.drawImage(i, 0, 0, w, h); };
  const stroke = (c, o) => { c.save(); c.globalCompositeOperation = o.e ? 'destination-out' : 'source-over'; c.strokeStyle = c.fillStyle = o.c; c.lineCap = c.lineJoin = 'round'; const p = o.p; if (p.length < 2) { c.beginPath(); c.arc(p[0][0], p[0][1], o.w * p[0][2] / 2, 0, 7); c.fill(); } for (let i = 1; i < p.length; i++) { c.lineWidth = o.w * p[i][2]; c.beginPath(); const a = p[i - 1], z = p[i]; if (i > 1) { const y = p[i - 2]; c.moveTo((y[0] + a[0]) / 2, (y[1] + a[1]) / 2); c.quadraticCurveTo(a[0], a[1], (a[0] + z[0]) / 2, (a[1] + z[1]) / 2); } else { c.moveTo(a[0], a[1]); c.lineTo((a[0] + z[0]) / 2, (a[1] + z[1]) / 2); } c.stroke(); } c.restore(); };
  /* 底圖：st.x、st.y 是中心位置，st.s 是大小（100＝剛好放進畫面） */
  const fit = () => Math.min(w / pic.width, h / pic.height), clampS = v => Math.min(400, Math.max(10, v));
  const image = c => { c.save(); c.globalAlpha = st.o / 100; c.translate(st.x, st.y); c.rotate(st.r * Math.PI / 180); const q = st.s / 100 * fit(); c.drawImage(pic, -pic.width * q / 2, -pic.height * q / 2, pic.width * q, pic.height * q); c.restore(); };
  const showU = () => { const c = uc.getContext('2d'); c.clearRect(0, 0, w, h); if (pic && st.v) image(c); };
  const panel = () => { $('.bdunder', root).hidden = !pic; $('[data-imgt]', root).textContent = pic ? '換一張底圖' : '加入底圖'; kc.classList.toggle('mv', move); if (!pic) return;
    const m = $('[data-a=move]', root); m.textContent = move ? '完成，開始描圖' : '移動底圖'; m.classList.toggle('pri', move); m.setAttribute('aria-pressed', move); $('[data-a=vis]', root).textContent = st.v ? '隱藏底圖' : '顯示底圖';
    $('[data-o]', root).value = st.o; $('[data-s]', root).value = st.s; $('[data-r]', root).value = st.r; $('[data-inc]', root).checked = st.inc; $('[data-inc]', root).disabled = !st.v;
    $('.bdhint', root).textContent = move ? '拖曳可以移動。平板和手機用兩指縮放，電腦用滑鼠滾輪縮放。' : !st.v ? '底圖已隱藏，現在看到的就是你的手繪線條。' : st.inc ? '存成草圖時，會連底圖一起放進去。' : '底圖只給你描圖參考，存成草圖時只留下手繪線條。'; };
  const saveSt = () => { clearTimeout(stT); stT = setTimeout(() => { stT = 0; onUnderSt(st && { ...st }); }, 300); };
  const chg = o => { Object.assign(st, o); st.x = Math.min(w, Math.max(0, st.x)); st.y = Math.min(h, Math.max(0, st.y)); showU(); panel(); saveSt(); };
  const zoomAt = (s2, x, y) => { const n = clampS(s2), f = n / st.s; chg({ s: n, x: x + (st.x - x) * f, y: y + (st.y - y) * f }); };
  const apply = o => o.t === 'clear' ? b.clearRect(0, 0, w, h) : stroke(b, o);
  const rebuild = () => { b.clearRect(0, 0, w, h); if (base) b.drawImage(base, 0, 0); ops.forEach(apply); show(); };
  const show = () => { k.clearRect(0, 0, w, h); k.drawImage(buf, 0, 0); if (cur) stroke(k, cur); $('[data-a=undo]', root).disabled = !ops.length; $('[data-a=redo]', root).disabled = !redo.length; };
  const composite = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); if (pic && st.v && st.inc) image(x); x.drawImage(gc, 0, 0); x.drawImage(buf, 0, 0); return new Promise(r => c.toBlob(r, 'image/jpeg', .9)); };
  const inked = () => { const a = b.getImageData(0, 0, w, h).data; for (let i = 3; i < a.length; i += 4) if (a[i]) return true; return false; };
  const flush = () => { if (stT) { clearTimeout(stT); stT = 0; onUnderSt(st && { ...st }); } clearTimeout(dirtyT); if (!dirtyT) return Promise.resolve(); dirtyT = 0; return new Promise(r => buf.toBlob(r, 'image/png')).then(bl => bl && onDraft(bl)); };
  const dirty = () => { touched = true; clearTimeout(dirtyT); dirtyT = setTimeout(flush, 900); };
  const push = o => { ops.push(o); redo = []; apply(o); /* 筆畫太多時併入底圖，避免平板變慢 */ if (ops.length > 150) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (base) x.drawImage(base, 0, 0); const old = ops.splice(0, 60), keep = b.getImageData(0, 0, w, h); b.clearRect(0, 0, w, h); if (base) b.drawImage(base, 0, 0); old.forEach(apply); x.clearRect(0, 0, w, h); x.drawImage(buf, 0, 0); base = c; b.putImageData(keep, 0, 0); } show(); dirty(); };
  const pos = e => { const r = kc.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height, e.pointerType === 'pen' && e.pressure ? .4 + e.pressure * 1.1 : 1]; };
  const two = () => { const [p, q] = [...pts.values()]; return { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, d: Math.max(1, Math.hypot(p[0] - q[0], p[1] - q[1])) }; };
  kc.addEventListener('pointerdown', e => {
    if (e.button) return; if (move) { if (pts.size > 1) return; e.preventDefault(); kc.setPointerCapture(e.pointerId); pts.set(e.pointerId, pos(e)); return; }
    if (e.pointerType === 'pen') pen = true; else if (pen && e.pointerType === 'touch') return; /* 用過觸控筆後忽略手掌 */
    if (cur) return; e.preventDefault(); kc.setPointerCapture(e.pointerId);
    cur = { t: 's', id: e.pointerId, e: tool === 'erase', c: color, w: size * w / 700, p: [pos(e)] }; show();
  });
  kc.addEventListener('pointermove', e => {
    if (pts.has(e.pointerId)) { const p = pos(e), o = pts.get(e.pointerId);
      if (pts.size === 1) { pts.set(e.pointerId, p); return chg({ x: st.x + p[0] - o[0], y: st.y + p[1] - o[1] }); }
      const a = two(); pts.set(e.pointerId, p); const z = two(); st.x += z.x - a.x; st.y += z.y - a.y; return zoomAt(st.s * z.d / a.d, z.x, z.y); }
    if (!cur || cur.id !== e.pointerId) return; const l = e.getCoalescedEvents?.() || []; (l.length ? l : [e]).forEach(v => cur.p.push(pos(v))); show();
  });
  const up = e => { if (pts.delete(e.pointerId)) return; if (!cur || cur.id !== e.pointerId) return; const o = cur; cur = null; push(o); };
  kc.addEventListener('pointerup', up); kc.addEventListener('pointercancel', up);
  kc.addEventListener('wheel', e => { if (!move) return; e.preventDefault(); const p = pos(e); zoomAt(st.s * Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * .0016), p[0], p[1]); }, { passive: false });
  kc.addEventListener('keydown', e => { if (!move) return; const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (d) { e.preventDefault(); chg({ x: st.x + d[0], y: st.y + d[1] }); } if (e.key === '+' || e.key === '=') zoomAt(st.s * 1.08, st.x, st.y); if (e.key === '-') zoomAt(st.s / 1.08, st.x, st.y); });
  const setMove = on => { move = on && !!pic; pts.clear(); if (move && !st.v) { st.v = true; showU(); saveSt(); } pick(); panel(); };
  const pick = () => { $$('[data-t]', root).forEach(x => { const on = !move && x.dataset.t === tool; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); $$('[data-c]', root).forEach(x => x.classList.toggle('on', x.dataset.c === color)); };
  root.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.t) { tool = t.dataset.t; setMove(false); } if (t.dataset.c) { color = t.dataset.c; tool = 'pen'; setMove(false); }
    const a = t.dataset.a; if (!a) return;
    if (a === 'undo' && ops.length) { redo.push(ops.pop()); rebuild(); dirty(); }
    if (a === 'redo' && redo.length) { const o = redo.pop(); ops.push(o); apply(o); show(); dirty(); }
    if (a === 'clear') { push({ t: 'clear' }); toast(`已清除手繪${pic ? '，底圖還在' : ''}。按「復原」可以找回來。`); }
    if (a === 'move') setMove(!move);
    if (a === 'vis') { const v = !st.v; if (!v && move) setMove(false); chg({ v }); }
    if (a === 'fit') chg({ x: w / 2, y: h / 2, s: 100, r: 0 });
    if (a === 'drop' && await confirmBox('移除底圖？', '只會拿掉這張照片，手繪線條不受影響。', '移除')) { clearTimeout(stT); stT = 0; pic = st = null; setMove(false); showU(); onUnder(null); onUnderSt(null); }
    if (a === 'save') download(await composite(), name + '.jpg');
    if (a === 'use') { if (!touched || !inked()) return toast(pic ? '目前只有底圖，先描幾筆再存。' : '畫板還是空的，先畫幾筆再存。'); await flush(); onUse(await composite(), w, h); }
  });
  root.addEventListener('input', e => {
    const t = e.target; if (t.type === 'color') { color = t.value; tool = 'pen'; setMove(false); } if ('w' in t.dataset) size = +t.value;
    if (!pic) return; if ('s' in t.dataset) chg({ s: +t.value }); if ('r' in t.dataset) chg({ r: +t.value }); if ('o' in t.dataset) chg({ o: +t.value }); if ('inc' in t.dataset) chg({ inc: t.checked });
  });
  $('[data-img]', root).addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { const s = await shrink(f, 1400), i = await loadImg(URL.createObjectURL(s.blob)); if (!alive) return; pic = i; st = { x: w / 2, y: h / 2, s: 100, r: 0, o: 60, v: true, inc: false }; showU(); setMove(true); saveSt(); onUnder(s.blob); } catch (x) { toast(x.message); }
  });
  (async () => { setGuide(guide); pick(); panel();
    if (under?.blob) try { const i = await loadImg(URL.createObjectURL(under.blob)); if (alive && !pic) { pic = i; st = { x: w / 2, y: h / 2, s: 100, r: 0, o: 60, v: true, inc: false, ...under.st }; showU(); panel(); } } catch (e) { /* 底圖讀不出來時，手繪仍可使用 */ }
    if (draft) { const u = URL.createObjectURL(draft); try { base = await loadImg(u); if (alive) rebuild(); } finally { URL.revokeObjectURL(u); } } show(); })();
  return { setGuide, flush, destroy() { alive = false; } };
}

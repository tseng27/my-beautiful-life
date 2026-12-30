/* 八面向幸福輪：實心扇形＝目前，粗虛線＝理想 */
const DIMS = [
  ['physical', '身體健康', 'Physical', '睡眠、飲食、運動', '#6f7d4a'], ['emotional', '情緒健康', 'Emotional', '認識與照顧自己的情緒', '#b5813a'],
  ['social', '人際社交', 'Social', '家人、朋友、同學', '#a2604a'], ['intellectual', '知識與學習', 'Intellectual', '好奇、思考、學新東西', '#4f7390'],
  ['spiritual', '精神與價值', 'Spiritual', '信念、意義、內心平靜', '#6e6486'], ['occupational', '生涯與職業', 'Occupational', '興趣、志向、未來想做的事', '#3f6b63'],
  ['financial', '財務與資源', 'Financial', '零用錢、時間與資源的運用', '#8a7a3c'], ['environmental', '環境與生活空間', 'Environmental', '房間、教室、住的地方', '#5b7f87']];
const wheelSvg = (w, o = {}) => {
  const R = 150, C = 215, pt = (r, a) => `${(C + r * Math.cos(a)).toFixed(1)} ${(C + r * Math.sin(a)).toFixed(1)}`, S = Math.PI / 4, A = i => -Math.PI / 2 + i * S;
  let g = '';
  for (let k = 2; k <= 10; k += 2) g += `<circle cx="${C}" cy="${C}" r="${R * k / 10}" fill="none" stroke="#cfcabd" stroke-width="${k === 10 ? 1.4 : .7}"/><text x="${C + 3}" y="${C - R * k / 10 + 10}" font-size="9" fill="#6b6d68">${k}</text>`;
  DIMS.forEach((d, i) => {
    const v = w?.[d[0]] || {}, a = A(i), b = A(i + 1), m = (a + b) / 2, sec = r => `M${C} ${C}L${pt(r, a)}A${r} ${r} 0 0 1 ${pt(r, b)}Z`;
    if (!v.s && v.c) g += `<path d="${sec(R * v.c / 10)}" fill="${d[4]}" fill-opacity=".82" stroke="#f5f2ea" stroke-width="1.5"/>`;
    if (!v.s && v.i) { const r = R * v.i / 10; g += `<path d="M${pt(r, a + .02)}A${r} ${r} 0 0 1 ${pt(r, b - .02)}" fill="none" stroke="#2b2e2c" stroke-width="3" stroke-dasharray="6 4"/>`; }
    if (v.s) g += `<text x="${pt(R * .6, m).split(' ')[0]}" y="${pt(R * .6, m).split(' ')[1]}" text-anchor="middle" font-size="11" fill="#6b6d68">不作答</text>`;
    g += `<path d="M${C} ${C}L${pt(R, a)}" stroke="#cfcabd" stroke-width=".8"/>`;
    const [lx, ly] = pt(R + 32, m).split(' ').map(Number), t = d[1].length > 5 ? ['環境與', '生活空間'] : [d[1]];
    t.forEach((s, j) => g += `<text x="${lx}" y="${ly + j * 15 - (t.length - 1) * 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#2b2e2c">${s}</text>`);
    if (!v.s && (v.c || v.i)) g += `<text x="${lx}" y="${ly + 15 + (t.length - 1) * 10}" text-anchor="middle" font-size="11" fill="#4c4f4b">${v.c || '–'} → ${v.i || '–'}</text>`;
  });
  return `<svg viewBox="0 0 430 430" role="img" aria-label="八面向幸福輪，${DIMS.map(d => { const v = w?.[d[0]] || {}; return d[1] + (v.s ? '不作答' : `目前${v.c || '未填'}、理想${v.i || '未填'}`); }).join('；')}">${g}</svg>`;
};
/* 說明用的八面向圖：每個面向一個圖示，圖示與文字並列，不只靠顏色分辨 */
const DIMI = {
  physical: '<path d="M3 12H21M6 7V17M18 7V17M3 9.5V14.5M21 9.5V14.5"/>',
  emotional: '<path d="M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 7A4.5 4.5 0 0 1 21 8.5C21 11.5 19 15 12 20Z"/>',
  social: '<circle cx="8" cy="8" r="3.2"/><circle cx="16.5" cy="9" r="2.7"/><path d="M2 20C2 15.500 4.500 13.500 8 13.500S14 15.500 14 20M14.500 14.300C18.500 13.300 22 15.200 22 19.500"/>',
  intellectual: '<path d="M12 6C9.500 4.200 6 4 3 4.800V19C6 18.200 9.500 18.400 12 20.200C14.500 18.400 18 18.200 21 19V4.800C18 4 14.500 4.200 12 6ZM12 6V20"/>',
  spiritual: '<path d="M19.500 14.500A8.500 8.500 0 1 1 9.500 4.500A7 7 0 0 0 19.500 14.500Z"/><path d="M17 3V7M15 5H19"/>',
  occupational: '<circle cx="12" cy="12" r="9"/><path d="M15.800 8.200L13.600 13.600L8.200 15.800L10.400 10.400Z"/>',
  financial: '<ellipse cx="12" cy="6.500" rx="7.500" ry="3"/><path d="M4.500 6.500V12C4.500 13.700 7.900 15 12 15S19.500 13.700 19.500 12V6.500M4.500 12V17.500C4.500 19.200 7.900 20.500 12 20.500S19.500 19.200 19.500 17.500V12"/>',
  environmental: '<path d="M3 11.500L12 4L21 11.500M5.500 9.800V20H18.500V9.800M10 20V14H14V20"/>'
};
const dimsSvg = () => {
  const R = 142, C = 215, S = Math.PI / 4, pt = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)].map(n => n.toFixed(1)).join(' ');
  return `<svg viewBox="0 0 430 430" role="img" aria-label="幸福輪的八個面向：${DIMS.map(d => d[1]).join('、')}">${DIMS.map((d, i) => {
    const a = -Math.PI / 2 + i * S, [x, y] = pt(92, a).split(' ').map(Number), [lx, ly] = pt(R + 14, a).split(' ').map(Number), c = Math.cos(a), t = d[1].length > 5 ? [d[1].slice(0, 3), d[1].slice(3)] : d[1].length > 4 ? [d[1].slice(0, 3), d[1].slice(3)] : [d[1]];
    return `<path d="M${C} ${C}L${pt(R, a - S / 2)}A${R} ${R} 0 0 1 ${pt(R, a + S / 2)}Z" fill="${d[4]}" stroke="#f6f3eb" stroke-width="4"/><g transform="translate(${x - 21} ${y - 21}) scale(1.75)" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${DIMI[d[0]]}</g>${t.map((w, k) => `<text x="${lx}" y="${ly + 5 + (k - (t.length - 1) / 2) * 18 + Math.sin(a) * 8}" text-anchor="${Math.abs(c) < .1 ? 'middle' : c > 0 ? 'start' : 'end'}" font-size="15" font-weight="700" fill="#2b2e2c">${w}</text>`).join('')}`; }).join('')}<circle cx="${C}" cy="${C}" r="30" fill="#f6f3eb"/><text x="${C}" y="${C + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="#2b2e2c">我</text></svg>`;
};

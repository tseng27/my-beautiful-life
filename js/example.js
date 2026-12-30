/* 範例頁和「看範例」視窗：借用學習歷程的內容區塊，換成適合螢幕閱讀的排版 */
const exSwap = async f => { const d = D; D = EXAMPLE; try { return await f(); } finally { D = d; } }; /* 範例圖片是固定網址，中間不會等待，不影響學生的資料 */
const exHtml = l => `<div class="exb">${l.map(b => { if (b.t === 'h') return ''; const e = blockEl(b); $$('img', e).forEach(i => { i.removeAttribute('style'); i.loading = 'lazy'; i.dataset.zoom = ''; }); return e.outerHTML; }).join('')}</div>`;
const EXNOTE = '這是虛構的學生作品，讓你知道可以做到什麼程度。請寫你自己真的發生過的事，不要照抄。';
const exSection = n => exSwap(async () => `${exHtml(exPick(n, await buildBlocks()))}<p class="exwhy"><b>這樣寫好在哪裡？</b>${EXWHY[n]}</p>`);
const openEx = async n => { const h = await exSection(n); return dialog({ title: `範例：${exTitle(n)}`, wide: true, body: `<p class="exn">${EXNOTE}</p>${h}<div class="row"><a class="btn" href="${EXHASH}" target="_blank" rel="noopener">看完整範例</a></div>` }); };
const exView = async () => {
  const s = []; for (const n of Object.keys(EXWHY).map(Number)) s.push(`<section class="exs"><h2><small>${exStep(n)}</small>${exTitle(n)}</h2>${await exSection(n)}</section>`);
  return `<article class="expage"><header><h1 tabindex="-1">作品範例</h1><p class="exn">${EXNOTE}</p><blockquote>${esc(EXAMPLE.m_motto)}</blockquote><div class="exh"><figure><img src="${EXAMPLE.img_sketch.url}" alt="${EXALT.sketch}" data-zoom><figcaption>草圖</figcaption></figure><figure><img src="${EXAMPLE['img_' + EXAMPLE.aiPick].url}" alt="${EXALT.art}" data-zoom><figcaption>請 AI 照草圖畫的成果</figcaption></figure></div><div class="row"><a class="btn pri" href="example.pdf" target="_blank" rel="noopener">看範例的學習歷程 PDF</a><button type="button" class="btn" data-a="start">開始做我的</button></div></header>${s.join('')}<section class="exs"><p class="note">${EXMADE}</p><div class="row"><button type="button" class="btn pri" data-a="start">開始做我的</button><a class="btn" href="${EXHOME}">回首頁</a></div></section></article>`;
};

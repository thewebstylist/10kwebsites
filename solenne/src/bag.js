// The bag. "demo" keeps everything in the page; "woo" is the real WooCommerce cart.
import { FINISHES } from './headphone.js';
import { CFG, esc } from './config.js';

export function createBag({ onChange }) {
  const money = (n) => `${CFG.symbol || '$'}${n.toLocaleString(CFG.locale || 'en-US')}`;

  if (CFG.mode !== 'woo') {
    const bag = {};
    const draw = () => {
      const ids = Object.keys(bag).filter((k) => bag[k]);
      const count = ids.reduce((n, k) => n + bag[k], 0);
      onChange({ count, total: money(count * CFG.price), lines: ids.map((k) => ({ key: k, qty: bag[k], title: CFG.product, note: FINISHES[k].name, metal: FINISHES[k].metal, skin: FINISHES[k].skin })) });
    };
    return {
      async add(id) { bag[id] = (bag[id] || 0) + 1; draw(); },
      async change(key, step) { bag[key] = Math.max(0, bag[key] + step); draw(); },
      async checkout() { return CFG.said; },
      start: draw,
    };
  }

  const W = CFG.woo; let state = { count: 0, lines: [], nonce: '' };
  async function call(name, data) {
    const r = await fetch(W.ajax.replace('%%endpoint%%', name), { method: 'POST', credentials: 'same-origin', body: new URLSearchParams(data) });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || j.error) throw new Error(j?.message || W.failed);
    return j;
  }
  const take = (j) => { state = j; onChange({ ...j, lines: j.lines.map((l) => ({ ...l, title: l.title, metal: FINISHES[l.finish]?.metal || '#8d8882', skin: FINISHES[l.finish]?.skin || '#3a3938' })) }); };
  return {
    async add(id) { take(await call('solenne_add', { finish: id })); },
    async change(key, step) {
      const line = state.lines.find((l) => l.key === key); if (!line) return;
      take(await call('solenne_qty', { key, qty: Math.max(0, line.qty + step), nonce: state.nonce }));
    },
    async checkout() { location.href = W.checkout; return ''; },
    // Page caches serve everyone the same page, so the real cart is always asked for afterwards.
    start() { onChange(state); if (/woocommerce_items_in_cart=[1-9]/.test(document.cookie)) call('solenne_bag', {}).then(take).catch(() => {}); },
  };
}

export const lineHTML = (l) => `<li><i style="--m:${l.metal};--k:${l.skin}"></i><div><b>${esc(l.title)}</b><br>${esc(l.note)}</div><div class="qty"><button type="button" data-less="${esc(l.key)}" aria-label="Remove one ${esc(l.note || l.title)}">−</button><span>${l.qty}</span><button type="button" data-more="${esc(l.key)}" aria-label="Add one ${esc(l.note || l.title)}">+</button></div></li>`;

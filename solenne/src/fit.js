// Some in-app browsers enlarge text regardless of text-size-adjust, and not evenly.
// Measure what each element really renders at, then bring it back to the designed size.
const ctx = document.createElement('canvas').getContext('2d');
const WORD = 'Solenne Hamburg';

// designed size x this = most we allow. Reading text may grow a little, display type may not.
const ROLES = [
  ['.tools b, .giant, .big, .mid, .hush, .beat h2, .part-note b, .logo, .price b, .sheet h2', 1],
  ['.lede, .beat p, .hush-d, .part-note span, .terms, .colophon, .finish-note, .price > span, .pill, .bag, .parts button span, .finishes label span, .cue', 1.08],
];

function probe(el, css, text = '') {
  const p = document.createElement('span');
  p.textContent = text;
  p.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;display:block;padding:0;margin:0;min-width:0;max-width:none;translate:none;transform:none;${css}`;
  el.append(p); const w = p.getBoundingClientRect().width; p.remove(); return w;
}
// Layout lengths are never inflated, so a box --fs wide gives the designed size.
const designed = (el) => probe(el, 'width:calc(var(--fs) * 10)') / 10;
function rendered(el) {
  const cs = getComputedStyle(el);
  ctx.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
  return (probe(el, 'width:auto;white-space:nowrap;letter-spacing:0;word-spacing:0', WORD) / ctx.measureText(WORD).width) * 100;
}

export function fitText(scope = document) {
  for (const [sel, allow] of [...ROLES].reverse()) for (const el of scope.querySelectorAll(sel)) {
    el.style.fontSize = '';
    if (!el.getClientRects().length) continue;
    const want = designed(el) * allow; let set = designed(el);
    for (let i = 0; i < 4; i++) {
      const real = rendered(el);
      if (!(real > want * 1.02)) break;
      set *= want / real; el.style.fontSize = `${set}px`;
    }
  }
  // One line display words never run off the screen.
  const room = document.documentElement.clientWidth * 0.9;
  for (const el of document.querySelectorAll('.live .word, .live .final, .live .finish-name')) {
    if (el.offsetWidth > room) el.style.fontSize = `${((parseFloat(el.style.fontSize) || designed(el)) * room) / el.offsetWidth}px`;
  }
}

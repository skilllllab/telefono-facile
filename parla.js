'use strict';
/* La voce delle app. Sceglie la migliore che c'è sul dispositivo e chi usa l'app può cambiarla.
   Alcune voci (Google in Chrome, quelle «Online» in Edge) leggono il testo sui server di chi le fa:
   con i testi scritti da chi usa l'app si passa privata: true e si usano solo se le ha scelte lui. */
const Parla = (() => {
  const K = 'lab.voce.v1', c = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  let turno = 0, fine = null, viva = null, usate = {};
  const lingua = l => l.slice(0, 2).toLowerCase(), scelte = () => { try { const x = JSON.parse(localStorage.getItem(K)); return x && typeof x === 'object' ? x : {}; } catch { return {}; } };
  const VECCHIE = /\b(elsa|cosimo|david|mark|zira|hazel|george|susan|desktop|espeak|pico|eddy|flo|grandma|grandpa|nonna|nonno|reed|rocko|sandy|shelley|albert|bahh|bells|boing|bubbles|cellos|fred|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox)\b|bad news|good news|compact/i;
  function voto(v, sigla) {
    let n = 0; const t = v.name + ' ' + v.voiceURI;
    if (/natural|neural/i.test(t)) n += 60; if (/enhanced|premium|siri|migliorat|ottimizzat|avanzat/i.test(t)) n += 50; if (/google/i.test(v.name)) n += 35; if (VECCHIE.test(t)) n -= 40;
    if (v.lang.replace('_', '-') === sigla) n += 8; if (v.default) n += 1; return n;
  }
  /* tutte le voci di una lingua, dalla migliore */
  const voci = sigla => !c ? [] : speechSynthesis.getVoices().filter(v => lingua(v.lang) === lingua(sigla)).map((v, i) => [v, voto(v, sigla), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
  function ordine(sigla, privata) {
    const l = voci(sigla), mia = l.find(v => v.voiceURI === scelte()[lingua(sigla)]), altre = l.filter(v => v !== mia && (!privata || v.localService)); return mia ? [mia, ...altre] : altre;
  }
  const pronte = () => new Promise(ok => { if (!c || speechSynthesis.getVoices().length) return ok(); const t = setTimeout(ok, 500); speechSynthesis.addEventListener('voiceschanged', () => { clearTimeout(t); ok(); }, { once: true }); });
  /* a pezzi: le voci di Google si fermano da sole dopo una quindicina di secondi */
  function pezzi(t) {
    const r = []; for (const f of t.replace(/\s+/g, ' ').trim().match(/[^.!?…:;]+[.!?…:;]*["»”)]*\s*/g) || []) for (let x = f; x;) {
      let q = x; if (x.length > 170) { const s = Math.max(x.lastIndexOf(', ', 170), 0) || x.lastIndexOf(' ', 170); q = x.slice(0, s > 20 ? s + 1 : 170); }
      x = x.slice(q.length); if (!/[\p{L}\p{N}]/u.test(q)) continue; if (r.length && (r[r.length - 1] + q).length <= 170) r[r.length - 1] += q; else r.push(q);
    } return r;
  }
  const uno = (testo, v, sigla, vel, mio) => new Promise(ok => {
    const u = viva = new SpeechSynthesisUtterance(testo); let partita = false, chiuso = false; const via = x => { if (chiuso) return; chiuso = true; clearTimeout(a); clearTimeout(b); ok(x); };
    u.lang = v ? v.lang.replace('_', '-') : sigla; if (v) u.voice = v; u.rate = vel;
    const a = setTimeout(() => { if (!partita && mio === turno) { speechSynthesis.cancel(); via('muta'); } }, v && !v.localService ? 3500 : 6000), b = setTimeout(() => via('ok'), 6000 + testo.length * 130 / vel);
    u.onstart = () => { partita = true; }; u.onend = () => via('ok'); u.onerror = e => via(/interrupted|canceled/.test(e.error) && mio !== turno ? 'ferma' : partita ? 'ok' : 'muta'); speechSynthesis.speak(u);
  });
  /* true: letto tutto. false: qui non c'è una voce che funzioni. null: interrotta */
  async function di(testo, { lingua: sigla = 'it-IT', vel = .95, privata = false } = {}) {
    zitta(); const mio = turno; if (!c) return false;
    if (!speechSynthesis.getVoices().length) { await pronte(); if (mio !== turno) return null; }
    const vv = ordine(sigla, privata); if (privata && !vv.length && voci(sigla).length) return false; // ci sono solo voci con internet: le sceglie lui
    const buona = usate[sigla + privata]; let i = Math.max(0, vv.indexOf(buona)); if (scelte()[lingua(sigla)] && !buona) i = 0;
    for (const p of pezzi(testo)) for (;;) { const e = await uno(p, vv[i] || null, sigla, vel, mio); if (mio !== turno) return null; if (e === 'ok') { usate[sigla + privata] = vv[i]; break; } if (++i >= Math.max(1, vv.length)) return false; }
    return true;
  }
  function zitta() { turno++; if (c) try { speechSynthesis.cancel(); } catch { } }
  const nome = v => { let n = v.name.replace(/^Microsoft /, '').replace(/ Online \(Natural\)/, ', naturale').replace(/ - .*$/, '').replace(/ Desktop$/, ''); if (/^google/i.test(n)) n = 'Google' + (/female/i.test(n) ? ', donna' : /male/i.test(n) ? ', uomo' : ''); return n + (v.lang.length > 3 && lingua(v.lang) !== 'it' ? ' (' + ({ GB: 'inglese britannico', US: 'inglese americano' }[v.lang.slice(-2)] || v.lang.slice(-2)) + ')' : '') + (v.localService ? '' : ', con internet'); };
  /* riquadro per «Altro»: scegli la voce e la ascolti */
  function riquadro(sigla = 'it-IT', prova = 'Ciao! Se ti piace questa voce, la uso io.', privata = false) {
    if (!c) return null; const E = (t, a = {}, ...f) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v); e.append(...f); return e; };
    const id = 'voce-' + lingua(sigla), s = E('select', { id, onchange: () => { const x = scelte(); if (s.value) x[lingua(sigla)] = s.value; else delete x[lingua(sigla)]; try { localStorage.setItem(K, JSON.stringify(x)); } catch { } usate = {}; senti(); } }), nota = E('p', { class: 'mut', role: 'status' }), senti = async () => { nota.textContent = ''; if (await di(prova, { lingua: sigla, privata }) === false) nota.textContent = 'Questa voce qui non parte. Provane un\'altra.'; };
    const f = E('div', { class: 'foglio' }, E('h2', { style: 'margin-top:0' }, 'La voce'), E('label', { for: id }, 'Chi legge'), s, E('div', { class: 'fila', style: 'margin-top:10px' }, E('button', { type: 'button', onclick: senti }, 'Fammela sentire')), nota, E('p', { class: 'mut' }, 'La scelta vale per tutte le app di Suite Lab. ' + (privata ? 'Se ne scegli una «con internet», quello che fai leggere passa da Google o Microsoft.' : 'Quelle «con internet» leggono il testo sui server di Google o Microsoft.')));
    const riempi = () => { const l = voci(sigla), mia = scelte()[lingua(sigla)]; s.replaceChildren(E('option', { value: '' }, 'La migliore che trovo'), ...l.map(v => E('option', { value: v.voiceURI }, nome(v)))); s.value = l.some(v => v.voiceURI === mia) ? mia : ''; f.hidden = !l.length; }; riempi(); pronte().then(riempi); return f;
  }
  if (c) speechSynthesis.getVoices(); // alcune arrivano dopo
  return { di, zitta, voci, ordine, riquadro, pezzi, c };
})();

"use strict";
const CHIAVE = "telefonofacile.v1";
const vuoto = () => ({ v: 1, os: null, grande: false, pagina: 0, punti: 0, presi: [], finita: null, giorni: { ultimo: "", serie: 0 }, corrente: { id: "", n: 0 }, liv: null, nome: "" });
let stato = leggi();
let vista = !stato.os ? "benvenuto" : stato.liv ? "casa" : "domande";
let sotto = 0;          // passo dentro una prova
let storia = [];
let avviso = "";

function pulisci(d) {
  const s = vuoto();
  if (!d || d.v !== 1) return null;
  if (d.os === "android" || d.os === "iphone") s.os = d.os;
  s.grande = d.grande === true;
  if (Number.isInteger(d.pagina) && d.pagina >= 0) s.pagina = d.pagina;
  if (Number.isInteger(d.punti) && d.punti >= 0) s.punti = d.punti;
  if (Array.isArray(d.presi)) s.presi = d.presi.filter(x => typeof x === "string");
  if (Number.isFinite(d.finita)) s.finita = d.finita;
  if (d.corrente && typeof d.corrente.id === "string" && Number.isInteger(d.corrente.n) && d.corrente.n >= 0) s.corrente = { id: d.corrente.id, n: d.corrente.n };
  // Le lezioni con la prova finta hanno una pagina in più: un numero salvato prima non deve far saltare niente.
  if (s.corrente.n > 0 && PROVE[s.corrente.id] && !(d.corrente && d.corrente.p === 2))
    s.corrente.n = s.presi.includes("lez-" + s.corrente.id) ? s.corrente.n + 1 : 1;
  if (s.corrente.id) s.corrente.p = 2;
  if (typeof d.nome === "string") s.nome = d.nome.slice(0, 40);
  if (["Base", "Intermedio", "Avanzato"].includes(d.liv)) s.liv = d.liv;
  if (d.giorni && typeof d.giorni.ultimo === "string" && Number.isInteger(d.giorni.serie)) s.giorni = { ultimo: d.giorni.ultimo, serie: d.giorni.serie };
  return s;
}
function leggi() {
  try { return pulisci(JSON.parse(localStorage.getItem(CHIAVE))) || vuoto(); } catch { return vuoto(); }
}
function salva() {
  try { localStorage.setItem(CHIAVE, JSON.stringify(stato)); }
  catch { avviso = "Questo telefono non riesce a salvare i progressi."; }
}
function punti(nome, quanti) {
  if (!stato.presi.includes(nome)) { stato.presi.push(nome); stato.punti += quanti; fumetto("+" + quanti + " punti! 👏"); }
}

function provaFinta(metti, id, fatto) {
  const passi = PROVE[id](stato.os);
  if (sotto >= passi.length) {
    punti("prova-" + id, 10); salva();
    metti(el("h1", "Ottimo! 🎉"), arte("spunta"), el("p", "Prova superata.", "grosso"), tasto("Avanti", fatto));
    festa();
    return;
  }
  const s = passi[sotto];
  const prosegui = () => { sotto++; avviso = ""; disegna(); };
  metti(el("h1", "Prova qui (è tutto finto)"), el("p", s.t, "scheda"));
  const tel = el("div", null, "finto");
  if (s.scena) tel.append(el("p", s.scena, "scena"));
  if (s.cursore) {
    const r = el("input");
    r.type = "range"; r.min = 0; r.max = 100; r.value = 0;
    r.setAttribute("aria-label", "Trascina a destra per rispondere");
    r.onchange = () => { if (+r.value > 85) prosegui(); else r.value = 0; };
    tel.append(r, el("p", "➡️ trascina"));
  } else s.tasti.forEach((t, i) => { const b = tasto(t, () => {
    if (i === s.g) prosegui();
    else { avviso = "Non è quello, ma non succede niente. Cerca il pulsante che lampeggia."; disegna(); }
  }, ((s.colori && s.colori[i]) || "chiaro") + (i === s.g ? " qui" : "")); if (ICONE[t]) b.prepend(icona(t)); if (s.tieni) tienePremuto(b, prosegui); tel.append(b); });
  metti(tel);
}

/* Per il vocale: il dito deve restare sul pulsante. Un tocco veloce spiega cosa fare. */
function tienePremuto(b, riuscito) {
  let inizio = 0;
  b.classList.add("tieni");
  b.onpointerdown = () => { inizio = Date.now(); };
  b.oncontextmenu = e => e.preventDefault();
  b.onclick = e => {
    if (e.detail === 0 || (inizio && Date.now() - inizio >= 700)) return riuscito();   // detail 0 = tastiera
    avviso = "Tieni il dito fermo sul pulsante un po' di più, poi alzalo."; disegna();
  };
}

/* Le pagine della lezione, nell'ordine */
function pagine() {
  const p = [{ tipo: "tocco" }, { tipo: "serve" },
    { tipo: "prova", id: "chiama" }, { tipo: "prova", id: "rispondi" }, { tipo: "prova", id: "salva" },
    { tipo: "ora" }];
  LEZIONE.veri[stato.os || "android"].forEach(([titolo, passi]) =>
    passi.forEach((testo, i) => p.push({ tipo: "vero", titolo, testo, n: i + 1, tot: passi.length })));
  p.push({ tipo: "riuscito" }, { tipo: "controllo" }, { tipo: "fine" });
  return p;
}

/* Testata colorata delle schermate interne. Il titolo ci entra da solo (vedi disegna). */
function testata(tono, ...pezzi) { const s = el("section", null, "testata " + tono); s.append(...pezzi); return s; }

/* Disegni fissi, fatti da noi: nessun testo scritto da chi usa il corso finisce qui dentro. */
const TRATTO = 'fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"';
const ARTE = {
  spunta: '<circle cx="50" cy="50" r="46" fill="#1b7a3a"/><path d="M28 51l15 15 30-32" ' + TRATTO + ' stroke-width="11"/>',
  no: '<circle cx="50" cy="50" r="46" fill="#c0392b"/><path d="M33 33l34 34M67 33L33 67" ' + TRATTO + ' stroke-width="11"/>',
  coppa: '<circle cx="50" cy="50" r="48" fill="#fff"/><path d="M31 22h38v18c0 13-8 21-19 21s-19-8-19-21zM45 59h10v11H45zM33 70h34v10H33z" fill="#e8a400"/><path d="M31 28H20c0 13 6 18 14 19M69 28h11c0 13-6 18-14 19" fill="none" stroke="#e8a400" stroke-width="6"/>',
  iphone: '<rect x="24" y="4" width="52" height="92" rx="12" fill="#444c5a"/><circle cx="38" cy="18" r="7" fill="#c9d1dc"/><path d="M50 46c14-9 24 4 18 18-4 10-10 15-18 10-8 5-14 0-18-10-6-14 4-27 18-18z" fill="#fff"/><path d="M50 43c0-8 5-12 11-12 0 7-4 11-11 12z" fill="#fff"/>',
  android: '<rect x="24" y="4" width="52" height="92" rx="12" fill="#1b7a3a"/><circle cx="38" cy="18" r="7" fill="#fff"/><circle cx="38" cy="36" r="7" fill="#fff"/><circle cx="38" cy="54" r="7" fill="#fff"/>',
  scritte: '<path d="M14 76l18-48 18 48M20 62h24" ' + TRATTO + ' stroke-width="8"/><path d="M58 76l12-30 12 30M62 66h16" ' + TRATTO + ' stroke-width="7"/>',
  domanda: '<path d="M36 36c0-19 30-19 30 0 0 13-16 11-16 26" ' + TRATTO + ' stroke-width="11"/><circle cx="50" cy="79" r="7" fill="#fff"/>',
  cambia: '<path d="M20 38h56l-14-14M80 62H24l14 14" ' + TRATTO + ' stroke-width="9"/>',
  salva: '<path d="M50 18v42M32 44l18 18 18-18M22 80h56" ' + TRATTO + ' stroke-width="9"/>',
  carica: '<path d="M50 64V22M32 40l18-18 18 18M22 80h56" ' + TRATTO + ' stroke-width="9"/>',
  capo: '<path d="M30 34a27 27 0 1 1-6 24M24 18v20h20" ' + TRATTO + ' stroke-width="9"/>'
};
function arte(nome, classe) {
  const c = document.createElement("div");
  c.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true" class="' + (classe || "segno") + '">' + ARTE[nome] + "</svg>";
  return c.firstChild;
}

const el = (tag, testo, classe) => {
  const e = document.createElement(tag);
  if (testo != null) e.textContent = testo;
  if (classe) e.className = classe;
  return e;
};
const tasto = (testo, fai, classe) => {
  const b = el("button", testo, "tasto " + (classe || ""));
  b.type = "button";
  b.onclick = fai;
  return b;
};

// Il tasto Indietro del telefono fa come «Indietro» in alto, invece di chiudere il corso.
let passi = 0;
function segna() { try { history.pushState({ corso: 1 }, ""); passi++; } catch (e) { } }
function indietroTelefono() {
  passi = Math.max(0, passi - 1);
  if ((vista === "casa" || vista === "benvenuto") && !storia.length) { if (passi) history.back(); return; }
  indietro();
}
window.addEventListener("popstate", indietroTelefono);
function vai(nuova) {
  segna();
  storia.push([vista, stato.pagina]);
  vista = nuova; sotto = 0; avviso = "";
  disegna();
}
function avanti() {
  segna();
  storia.push([vista, stato.pagina]);
  stato.pagina = Math.min(stato.pagina + 1, pagine().length - 1);
  sotto = 0; avviso = ""; salva(); disegna();
}
function indietro() {
  if (vista === "lezione" && stato.pagina > 0) { stato.pagina--; salva(); }
  else if (vista === "altra" && stato.corrente.n > 0) { stato.corrente.n--; salva(); }
  else { const prima = storia.pop(); vista = prima ? prima[0] : (stato.os ? "casa" : "benvenuto"); }
  sotto = 0; avviso = ""; disegna();
}

function disegna() {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  giorno();
  document.documentElement.classList.toggle("grande", stato.grande);
  const m = document.getElementById("schermo");
  m.replaceChildren();
  const metti = (...x) => m.append(...x);
  VISTE[vista](metti);
  const cima = m.querySelector(".testata");
  if (cima) cima.append(...m.querySelectorAll(":scope>h1, :scope>.passo"));
  let a = null;
  if (avviso) { a = el("p", avviso, "aiuto"); a.setAttribute("role", "alert"); metti(a); }
  document.getElementById("indietro").style.visibility = vista === "benvenuto" || vista === "casa" ? "hidden" : "visible";
  document.getElementById("casa").style.visibility = stato.os && vista !== "casa" ? "visible" : "hidden";
  window.scrollTo(0, 0);
  if (a) a.scrollIntoView({ block: "nearest" });
}

/* fascia colorata in alto: le parole e un disegno grande */
function fascia(parole, arte) { const s = el("section", null, "fascia"), d = el("div", null, "detto"), a = el("div", null, "arte"); d.append(...parole); a.append(arte); s.append(d, a); return s; }
function strada(tappe, qui) {
  const X = t => 46 + t * 500, Y = t => 236 - Math.min(t, 1) * 96 + 46 * Math.sin(t * 8), punti = Array.from({ length: 121 }, (_, i) => { const t = -.15 + i * 3 / 120; return X(t).toFixed(0) + " " + Y(t).toFixed(0); }).join("L");
  const cerchi = tappe.map((ok, i) => { const t = tappe.length > 1 ? i / (tappe.length - 1) : .5, x = X(t), y = Y(t), ora = i === qui;
    return ora ? '<path d="M' + x + " " + y + "c-34-40-46-58-46-82a46 46 0 0 1 92 0c0 24-12 42-46 82z" + '" fill="#d8452e"/><circle cx="' + x + '" cy="' + (y - 82) + '" r="32" fill="#fff"/><text x="' + x + '" y="' + (y - 67) + '" font-size="42" fill="#0b2a4d">' + (i + 1) + "</text>"
      : '<circle cx="' + x + '" cy="' + y + '" r="24" fill="' + (ok ? "#1b7a3a" : "#fff") + '" stroke="#0b2a4d" stroke-width="5"/>' + (ok ? '<path d="M' + (x - 10) + " " + y + 'l7 8 14-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' : '<text x="' + x + '" y="' + (y + 9) + '" font-size="25" fill="#0b2a4d">' + (i + 1) + "</text>"); });
  if (qui >= 0) cerchi.push(cerchi.splice(qui, 1)[0]);
  const c = document.createElement("div");
  c.innerHTML = '<svg viewBox="0 0 600 330" aria-hidden="true"><path d="M-1200 330V250Q-300 190 60 214T420 130 760 150 2200 190v140z" fill="#7cc48a"/><path d="M-1200 330v-30Q-200 262 160 292T760 262 2200 290v40z" fill="#4fa364"/><path d="M' + punti + '" fill="none" stroke="#3c4754" stroke-width="58" stroke-linejoin="round" stroke-linecap="round"/><path d="M' + punti + '" fill="none" stroke="#ffd84d" stroke-width="5" stroke-dasharray="20 18"/><g text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-weight="800">' + cerchi.join("") + "</g></svg>";
  return c.firstChild;
}

const VISTE = {
  benvenuto(metti) {
    const img = el("img"); img.src = "manifesto.svg"; img.alt = ""; img.width = 600; img.height = 400;
    metti(fascia([el("h1", "Il telefono, un passo alla volta"),
      el("p", "Qui puoi provare tutto, tanto non rompi niente."),
      el("p", "Per andare avanti, tocca una volta il pulsante blu."),
      tasto("Cominciamo", () => vai("telefono"), "qui")], img),
      el("p", "Un corso gratuito di SkillllLab.", "tenue"));
    rigaInstalla(metti);
  },
  telefono(metti) {
    metti(testata("blu"));
    const forse = /iPhone|iPad/.test(navigator.userAgent) ? "iphone" : /Android/.test(navigator.userAgent) ? "android" : null;
    metti(el("h1", "Che telefono hai?"));
    if (forse) metti(el("p", "Mi sembra " + (forse === "iphone" ? "un iPhone" : "un Android") + ". Tocca quello giusto.", "aiuto"));
    else metti(el("p", "Se sul retro c'è il disegno di una mela, è un iPhone. Altrimenti di solito è Android."));
    const scegli = os => {
      if (stato.os !== os) stato.pagina = 0;
      stato.os = os;
      salva();
      if (stato.liv) vai("casa"); else inizioDomande();
    };
    const scelta = (testo, os) => { const b = tasto("", () => scegli(os), "scelta " + (forse === os ? "" : "chiaro")); b.append(arte(os, "sagoma"), el("span", testo)); return b; };
    const g = el("div", null, "scelte");
    g.append(scelta("iPhone (Apple)", "iphone"), scelta("Android (tutti gli altri)", "android"));
    metti(g);
  },
  casa(metti) {
    if (!stato.liv) metti(tasto("❓ Da dove comincio? (4 domande)", inizioDomande, "verde"));
    const p = prossima(), mio = p ? p.liv : stato.liv || "Base";   // la strada è quella della lezione proposta
    const inizia = () => { if (stato.pagina >= pagine().length - 1) stato.pagina = 0; salva(); vai("lezione"); };
    const nome = stato.finita ? "Ripassa: " : stato.pagina > 0 ? "Continua: " : "Inizia: ";
    /* la strada: una tappa per ogni lezione del suo livello, la prossima è quella grande */
    const tappe = (mio === "Base" ? [!!stato.finita] : []).concat(ALTRE.filter(l => l.liv === mio).map(l => fatta(l.id)));
    const prima = mio === "Base" && !stato.finita, qui = tappe.indexOf(false);
    metti(fascia([el("p", qui < 0 ? "Livello " + mio.toLowerCase() + " finito" : "Tappa " + (qui + 1) + " di " + tappe.length + " · livello " + mio.toLowerCase(), "tappa"),
      el("h1", prima ? LEZIONE.titolo : p ? p.titolo : "Hai finito il tuo corso! 🎓"),
      prima ? tasto(stato.pagina > 0 ? "Continua" : "Inizia", inizia) : p ? tasto(stato.corrente.id === p.id && stato.corrente.n > 0 ? "Continua" : "Inizia", () => apri(p.id)) : tasto("Rivedi le lezioni", () => { tuttiLivelli = true; vai("corsi"); })], strada(tappe, qui)));
    if (stato.finita && Date.now() - stato.finita > 3 * 864e5)
      metti(el("p", "È passato qualche giorno. Un ripasso ti aiuta a ricordare.", "aiuto"));
    if ((stato.liv || "Base") === "Base" && stato.finita) metti(tasto("▶️ " + nome + LEZIONE.titolo, inizia, "chiaro"));
    const quante = MEDAGLIE.filter(m => stato.presi.includes(m[0])).length, g = el("div", null, "mattoni");
    const mattone = (segno, testo, fai, colore) => { const b = tasto("", fai, "mattone " + colore), s = el("span", segno); s.setAttribute("aria-hidden", "true"); b.append(s, el("b", testo)); g.append(b); };
    mattone("📚", "Le lezioni", () => { tuttiLivelli = false; vai("corsi"); }, "m-blu");
    mattone("🕵️", "Gioco: truffa o vero?", () => { truffa = nuovaTruffa(); vai("truffa"); }, "m-viola");
    if (lezioniFinite().length >= 2) mattone("🔁", "Ripasso: 5 domande", inizioRipasso, "m-verde");
    mattone("🏅", "Medaglie: " + quante + " di " + MEDAGLIE.length, () => vai("medaglie"), "m-giallo");
    mattone("⚙️", "Altro", () => vai("altro"), "m-grigio");
    metti(g);
    cruscotto(metti);
    rigaInstalla(metti);
  },
  altro(metti) {
    const voce = (segno, colore, testo, fai) => { const b = tasto("", fai, "chiaro voce-lez " + colore), s = el("span"); s.append(arte(segno)); b.append(s, el("b", testo)); return b; };
    metti(testata("grigio"), el("h1", "Altro"),
      voce("scritte", "a-blu", stato.grande ? "Scritte normali" : "Scritte più grandi", () => { stato.grande = !stato.grande; salva(); disegna(); }),
      voce("domanda", "a-verde", "Rifai le 4 domande", inizioDomande),
      voce("cambia", "a-viola", "Cambia telefono", () => vai("telefono")),
      voce("salva", "a-grigio", "Salva una copia dei progressi", scarica),
      voce("carica", "a-grigio", "Ricarica una copia", () => document.getElementById("file").click()),
      voce("capo", "a-rosso", "Ricomincia da capo", () => {
        if (confirm("Cancello punti e progressi e ricomincio. Va bene?" + (window.ContoLab ? ContoLab.anche() : ""))) {
          stato = vuoto(); storia = []; salva(); vista = "benvenuto"; disegna();
        }
      }),
      ...[window.ContoLab ? ContoLab.riquadro() : null].filter(Boolean),
      el("p", (window.ContoLab && ContoLab.dentro() ? "I progressi sono su questo telefono e nel tuo account." : "I progressi restano solo su questo telefono.") + " Il corso non ti chiede mai i codici della banca o quelli che arrivano per messaggio: non darli a nessuno.", "tenue"));
  },
  lezione(metti) {
    const tutte = pagine();
    stato.pagina = Math.min(stato.pagina, tutte.length - 1);
    const p = tutte[stato.pagina];
    metti(testata("blu", barra(stato.pagina + 1, tutte.length, "Avanzamento della lezione"), el("p", "Pagina " + (stato.pagina + 1) + " di " + tutte.length, "quale")));
    PAGINE[p.tipo](metti, p);
  }
};

const PAGINE = {
  tocco(metti) {
    metti(el("h1", "Prima prova: toccare e scorrere"),
      el("p", "Appoggia il dito sul riquadro e spingilo verso l'alto, piano. Si chiama «scorrere». Cerca il pulsante in fondo."));
    const box = el("div", null, "scorri");
    ["Uno", "Due", "Tre", "Quattro", "Cinque", "Sei"].forEach((t, i) => box.append(el("p", t, "t" + i % 5)));
    box.append(tasto("Trovato! Toccami", () => { punti("tocco", 5); avanti(); }, "verde"));
    metti(box, el("p", "In alto c'è «Indietro»: se sbagli, toccalo.", "tenue"));
  },
  serve(metti) {
    const quadro = el("div", null, "quadro");
    quadro.append(icona("Telefono"));
    metti(el("h1", LEZIONE.titolo), quadro, el("p", LEZIONE.serve, "scheda"), tasto("Avanti", avanti));
  },
  prova(metti, p) { provaFinta(metti, p.id, avanti); },
  ora(metti) {
    metti(el("h1", "Ora sul tuo telefono"),
      el("p", "Adesso fai le stesse cose sul tuo telefono. Leggi un passo, esci da qui e fallo. Quando torni, il corso è rimasto dov'eri.", "scheda"),
      el("p", "Chiama solo un parente. Non fare prove con i numeri di emergenza (112, 118, 115…).", "aiuto"),
      tasto("Sono pronto", avanti));
  },
  vero(metti, p) {
    metti(el("h1", p.titolo), el("p", "Passo " + p.n + " di " + p.tot, "passo"), el("p", p.testo, "scheda"), disegno(PASSI_DISEGNATI[p.titolo][p.n - 1], stato.os));
    const nota = LEZIONE.notaRispondi;
    if (stato.os === "android" && p.titolo === "Rispondere" && p.n === 2) metti(el("p", nota, "tenue"));
    finePasso(metti, avanti);
  },
  riuscito(metti) {
    metti(el("h1", "Ci sei riuscito?"),
      tasto("Sì, ho fatto tutto", () => { punti("vero", 20); avanti(); }, "verde"),
      coppia(tasto("Non lo trovo", () => aiuto("nontrovo"), "chiaro"),
        tasto("È andata diversamente", () => aiuto("diverso"), "chiaro")),
      tasto("Vado avanti lo stesso", avanti, "chiaro"));
  },
  controllo(metti) {
    const c = LEZIONE.controllo;
    metti(el("h1", "Ultima domanda"), el("p", c.domanda, "scheda"));
    c.risposte.forEach((r, i) => metti(tasto(r, () => {
      if (i === c.giusta) { punti("controllo", 10); avanti(); }
      else { avviso = "Guarda ancora. " + c.spiega; disegna(); }
    }, "chiaro")));
  },
  fine(metti) {
    if (!stato.finita) { stato.finita = Date.now(); salva(); }
    festa();
    metti(el("h1", "Lezione finita! 🏆"), traguardo(), el("p", LEZIONE.controllo.spiega),
      el("p", "Tra qualche giorno riaprimi per un ripasso."),
      tasto("Torna all'inizio", () => { stato.finita = Date.now(); stato.pagina = 0; salva(); storia = []; vai("casa"); }));
  }
};

const coppia = (...x) => { const c = el("div", null, "coppia"); c.append(...x); return c; };
/* sotto il disegno: il pulsante per andare avanti, poi gli aiuti più piccoli */
function finePasso(metti, dopo) {
  metti(tasto("Fatto, avanti", dopo, "verde"),
    coppia(tasto("Non lo trovo", () => aiuto("nontrovo"), "chiaro"), tasto("È andata diversamente", () => aiuto("diverso"), "chiaro")),
    el("p", "È un disegno: il tuo telefono può essere un po' diverso.", "tenue"));
}
/* coppa e punti grandi alla fine di una lezione */
function traguardo() {
  const s = el("div", null, "traguardo"), p = el("p");
  p.append(el("b", String(stato.punti)), " punti");
  s.append(arte("coppa"), p);
  return s;
}

/* Come mettere l'app sulla schermata principale: solo online e se non è già installata */
function rigaInstalla(metti) {
  if (!location.protocol.startsWith("http") || navigator.standalone || matchMedia("(display-mode: standalone)").matches) return;
  const ua = navigator.userAgent, os = stato.os || (/iPhone|iPad/.test(ua) ? "iphone" : "android");
  metti(el("p", os === "iphone"
    ? "📌 Per trovarla subito: in Safari tocca «Condividi» (il quadrato con la freccia), poi «Aggiungi alla schermata Home»."
    : "📌 Per trovarla subito: tocca i tre puntini in alto, poi «Aggiungi a schermata Home» o «Installa app».", "tenue"));
}

function aiuto(quale) {
  avviso = LEZIONE.aiuti[quale].join(" ");
  disegna();
  document.querySelector("[role=alert]").scrollIntoView({ block: "nearest" });
}

function scarica() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(stato)], { type: "application/json" }));
  a.download = "telefono-facile-copia.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  avviso = "Copia salvata nella cartella dei download."; disegna();
}
document.getElementById("file").onchange = async e => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  let nuovo = null;
  try { nuovo = pulisci(JSON.parse(await f.text())); } catch { }
  if (!nuovo || !nuovo.os) avviso = "Questo file non è una copia del corso. Non ho cambiato niente.";
  else { stato = nuovo; salva(); avviso = "Copia ricaricata."; }
  disegna();
};
Object.assign(VISTE, VISTE_GIOCO, VISTE_CORSI, VISTE_DOMANDE, VISTE_ATTESTATO);
document.getElementById("leggi").onclick = leggiAVoce;
document.getElementById("indietro").onclick = () => { if (passi) history.back(); else indietro(); };
document.getElementById("casa").onclick = () => { storia = []; vista = "casa"; sotto = 0; avviso = ""; disegna(); };
if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
  navigator.serviceWorker.register("service-worker.js").catch(() => { });
disegna();

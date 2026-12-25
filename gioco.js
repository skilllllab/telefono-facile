/* Parte "gioco": premi, livelli, medaglie, giorni di fila, voce che legge, "Truffa o vero?" */
const LIVELLI = [[0, "Principiante 🌱"], [20, "Curioso 🔎"], [50, "Bravo ⭐"], [90, "Esperto 🏆"], [130, "Maestro 👑"], [250, "Campione 💎"]];
const MEDAGLIE = [
  ["tocco", "👆", "Primo tocco"], ["prova-chiama", "📞", "So chiamare"], ["prova-rispondi", "👂", "So rispondere"],
  ["prova-salva", "📒", "Salvo i numeri"], ["vero", "💪", "Fatto davvero"], ["controllo", "👀", "Occhio attento"],
  ["truffa-tutte", "🛡️", "Anti-truffa"], ["serie-3", "🔥", "3 giorni di fila"],
  ["liv-Base", "🥉", "Livello base"], ["liv-Intermedio", "🥈", "Livello intermedio"], ["liv-Avanzato", "🥇", "Livello avanzato"]
];
const TRUFFE = [
  ["SMS: «La tua banca: conto bloccato. Tocca subito il link e scrivi il PIN.»", true, "La banca non chiede mai il PIN con un messaggio. E se ti mettono fretta, di solito è una truffa."],
  ["«Ciao mamma, ho rotto il telefono, questo è il mio numero nuovo. Mi mandi dei soldi?»", true, "Prima chiama il numero vecchio di tuo figlio. Non mandare niente."],
  ["«Nonno, domenica veniamo a pranzo verso l'una. Va bene?» (da un numero che conosci)", false, "È un messaggio di famiglia: non chiede soldi, codici o di toccare link."],
  ["«Hai vinto un telefono! Paga solo 2 euro di spedizione.»", true, "Se non hai giocato, non puoi aver vinto."],
  ["«Il tuo pacco è fermo. Paga 1,99 € qui.»", true, "Non toccare il link. Se aspetti un pacco, chiedi a un parente di controllare."],
  ["«Farmacia: il suo ordine è pronto, passi quando vuole.» (la tua farmacia, ordine fatto da te)", false, "Lo aspettavi e non chiede niente."],
  ["Telefonata: «Sono della banca, mi legga il codice che le è appena arrivato.»", true, "Chiudi la chiamata. I codici non si dicono a nessuno."],
  // aggiunti dopo: restano in fondo, così le chiavi dei punti già presi non cambiano
  ["«Zia, sono Marco. Sono nei guai, mandami subito 500 euro. Non dirlo a nessuno.» (numero sconosciuto)", true, "Ha fretta, vuole soldi e ti dice di non parlarne. È una truffa. Chiama Marco al numero che conosci."],
  ["Telefonata: «Ufficio antifrode della banca. Sposti subito i soldi su un conto sicuro.»", true, "La banca non fa spostare soldi. Chiudi e chiama tu la banca, al numero che hai sulla carta."],
  ["Sul parchimetro c'è un adesivo con un quadratino (codice QR): «Paga qui». La pagina chiede il PIN della carta.", true, "Qualcuno può avere incollato un adesivo falso. Per pagare non serve mai il PIN su una pagina."],
  ["Telefonata: «Assistenza tecnica. Il suo telefono ha un virus, installi la nostra app.»", true, "Nessuno ti chiama per un virus. Chiudi e non installare niente."],
  ["Vendi un mobile online: «Ti pago subito. Vai al bancomat e segui le mie istruzioni, così ricevi i soldi.»", true, "Per ricevere soldi non si va al bancomat: così li mandi tu a lui."],
  ["Vendi un mobile online: «Posso passare domani a vederlo? Se va bene pago in contanti.»", false, "Vuole vedere e pagare di persona. Meglio avere un parente vicino."],
  ["«Studio medico: le ricordiamo la visita di giovedì alle 10.» (visita prenotata da te)", false, "La visita l'hai prenotata tu e il messaggio non chiede niente."],
  ["Tua nipote, nella solita chat, manda una foto: «Guarda che bella la torta!»", false, "È la chat di sempre e non chiede soldi, codici o link."]
];
const PER_GIRO = 7;
let truffa = { giro: [], n: 0, giuste: 0, scelta: null };
const mescola = t => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Ogni partita ha ordine diverso, con almeno due messaggi normali e due truffe */
function nuovaTruffa() {
  const tutti = mescola(TRUFFE.map((t, i) => i));
  const giro = [...tutti.filter(i => !TRUFFE[i][1]).slice(0, 2), ...tutti.filter(i => TRUFFE[i][1]).slice(0, 2)];
  giro.push(...tutti.filter(i => !giro.includes(i)).slice(0, PER_GIRO - giro.length));
  return { giro: mescola(giro), n: 0, giuste: 0, scelta: null };
}

/* Ripasso: 5 domande a caso dalle lezioni finite. Oltre a quelle delle lezioni, qualcuna in più. */
const EXTRA = {
  chiamare: [
    ["Con quale pulsante chiudi una chiamata?", ["Quello rosso", "Quello verde", "Quello del volume"], 0, "Rosso chiude, verde risponde."],
    ["Dove trovi i nomi e i numeri salvati?", ["In Contatti (o Rubrica)", "In Meteo", "In Calcolatrice"], 0, "Contatti è la rubrica del telefono."],
    ["Per salvare un numero nuovo cosa tocchi?", ["Il segno +", "Il pulsante rosso", "La fotocamera"], 0, "Il più aggiunge una persona."]
  ],
  gesti: [["Quale tasto accende lo schermo?", ["Il tasto sul fianco", "La fotocamera", "Nessuno"], 0, "È sul lato del telefono."],
    ["Hai aperto una cosa sbagliata. Cosa fai?", ["Torno indietro", "Butto il telefono", "Aspetto domani"], 0, "Se sbagli non si rompe niente. Basta tornare indietro."]],
  whatsapp: [["Come mandi il messaggio scritto?", ["Premo la freccia", "Spengo il telefono", "Alzo il volume"], 0, "La freccia spedisce."],
    ["Che cos'è un vocale?", ["Un messaggio con la tua voce", "Una foto", "Una sveglia"], 0, "Parli e l'altro ti ascolta."]],
  volume: [["Come alzi il volume?", ["Con il tasto sul fianco", "Con la fotocamera", "Scuotendo il telefono"], 0, "Il tasto del volume, in su."],
    ["Quale disegno cambia la luce dello schermo?", ["Il sole", "Il cestino", "La cornetta"], 0, "La barra con il sole."]],
  videochiamata: [["Dove metti la luce in una videochiamata?", ["Di fronte al viso", "Dietro la testa", "Nel cassetto"], 0, "Così ti vedono bene."],
    ["Come chiudi la videochiamata?", ["Con il pulsante rosso", "Con il microfono", "Con la rotella"], 0, "Rosso chiude."]],
  foto: [["Cosa tocchi per scattare?", ["Il cerchio grande", "Il cestino", "La rotella"], 0, "È in basso nella fotocamera."],
    ["Come mandi una foto a un parente?", ["Con Condividi", "Con la sveglia", "Con il volume"], 0, "Condividi, poi scegli il nome."]],
  rete: [["A cosa serve il Wi-Fi di casa?", ["Ad andare su internet", "A caricare la batteria", "A fare le foto"], 0, "Il Wi-Fi porta internet senza fili."],
    ["La batteria è quasi finita. Cosa puoi fare?", ["Risparmio energetico e caricabatterie", "Accendere la torcia", "Fare video"], 0, "Così dura di più."]],
  internet: [["Per trovare una strada cosa apri?", ["La mappa", "La calcolatrice", "La sveglia"], 0, "La mappa ha le indicazioni."],
    ["Dove scrivi cosa cerchi?", ["Nella riga in alto o in basso", "Nella fotocamera", "Sul tasto del volume"], 0, "È la riga dell'indirizzo."]],
  sicurezza: [["Dove tieni scritto il PIN?", ["Su un foglio in casa", "Sul retro del telefono", "In un messaggio a tutti"], 0, "Lontano dal telefono."]],
  app: [["Un'app chiede soldi che non ti aspetti. Cosa fai?", ["Mi fermo", "Pago subito", "Do il PIN"], 0, "Fermati e chiedi a un parente."],
    ["Prima di installare cosa controlli?", ["Chi l'ha fatta", "Il colore", "L'ora"], 0, "Il nome di chi l'ha fatta."]],
  copia: [["Cosa serve per fare bene la copia?", ["Il Wi-Fi", "La torcia", "La suoneria"], 0, "Con il Wi-Fi non consumi i dati."],
    ["Come sai che la copia c'è?", ["Guardo la data dell'ultima copia", "Scuoto il telefono", "Alzo il volume"], 0, "La data dice quando è stata fatta."]],
  aiuto: [["Il telefono è lento. Qual è la prima cosa da provare?", ["Spegnerlo e riaccenderlo", "Cancellare le foto a caso", "Comprarne uno nuovo"], 0, "Spesso basta."]]
};
const lezioniFinite = () => [...(stato.finita ? ["chiamare"] : []), ...ALTRE.filter(l => fatta(l.id)).map(l => l.id)];
let ripasso = null;
function inizioRipasso() {
  const domande = lezioniFinite().flatMap(id => [...((ALTRE.find(l => l.id === id) || {}).q || []), ...(EXTRA[id] || [])]);
  ripasso = { n: 0, giuste: 0, scelta: null,
    domande: mescola(domande).slice(0, 5).map(([dom, r, giusta, perche]) => ({ dom, perche, giusta: r[giusta], risposte: mescola(r) })) };
  vai("ripasso");
}

/* Attestato di un livello finito. Il nome si salva solo se la persona lo chiede. */
let livAttestato = "Base";
function apriAttestato(liv) { livAttestato = liv; vai("attestato"); }
const VISTE_ATTESTATO = {
  attestato(metti) {
    const etichetta = el("label", "Scrivi il tuo nome"), campo = el("input"), salvare = el("input"), riga = el("label", null, "spunta");
    campo.type = "text"; campo.id = "nome"; campo.maxLength = 40; campo.value = stato.nome; campo.autocomplete = "off"; etichetta.htmlFor = "nome";
    salvare.type = "checkbox"; salvare.checked = !!stato.nome;
    riga.append(salvare, el("span", "Ricorda il mio nome su questo telefono"));
    const carta = el("div", null, "attestato"), nome = el("p", null, "nome-attestato");
    carta.append(el("p", "🎓", "cappello"), el("h2", "Attestato"), el("p", "Questo attestato è di"), nome,
      el("p", "che ha finito il livello " + livAttestato.toLowerCase() + " di «Telefono facile»."),
      el("p", "Complimenti!"), el("p", new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }), "tenue"));
    const aggiorna = () => {
      nome.textContent = campo.value.trim();
      stato.nome = salvare.checked ? campo.value.trim() : ""; salva();
    };
    campo.oninput = salvare.onchange = aggiorna;
    nome.textContent = stato.nome;
    metti(testata("giallo"), el("h1", "Il tuo attestato"), etichetta, campo, riga, carta,
      tasto("🖨️ Stampa", () => window.print(), "verde"));
  }
};

const livello = p => LIVELLI.filter(l => p >= l[0]).pop();
function barra(parte, tutto, nome) {
  const b = el("div", null, "barra"), r = el("div");
  r.style.width = Math.round(100 * Math.min(1, parte / tutto)) + "%";
  b.append(r);
  b.setAttribute("role", "progressbar"); b.setAttribute("aria-label", nome);
  b.setAttribute("aria-valuenow", parte); b.setAttribute("aria-valuemax", tutto);
  return b;
}
function fumetto(testo) {
  document.querySelectorAll(".fumetto").forEach(e => e.remove());
  const f = el("div", testo, "fumetto");
  f.setAttribute("role", "status");
  document.body.append(f);
  setTimeout(() => f.remove(), 2200);
}
function festa() {
  if (navigator.vibrate) try { navigator.vibrate([60, 40, 60]); } catch { }
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  for (let i = 0; i < 28; i++) {
    const c = el("i", ["🎉", "⭐", "💙", "✨"][i % 4], "coriandolo");
    c.style.left = Math.random() * 95 + "vw";
    c.style.animationDelay = Math.random() * .5 + "s";
    c.setAttribute("aria-hidden", "true");
    document.body.append(c);
    setTimeout(() => c.remove(), 2600);
  }
}
function giorno() {
  if (!stato.os) return;
  const g = d => d.toLocaleDateString("sv-SE"), oggi = new Date(), ieri = new Date();
  ieri.setDate(ieri.getDate() - 1);
  if (stato.giorni.ultimo === g(oggi)) return;
  stato.giorni = { ultimo: g(oggi), serie: stato.giorni.ultimo === g(ieri) ? stato.giorni.serie + 1 : 1 };
  if (stato.giorni.serie >= 3) punti("serie-3", 10);
  salva();
}
function leggiAVoce() {
  if (!Parla.c) return fumetto("Questo telefono non sa leggere a voce.");
  if (speechSynthesis.speaking) return Parla.zitta();
  const testo = [...document.querySelectorAll("#schermo h1, #schermo p, #schermo .tasto")]
    .map(e => e.textContent.replace(/[\p{Extended_Pictographic}«»]/gu, "")).join(". ");
  Parla.di(testo, { vel: .9 }).then(x => { if (x === false) fumetto("Su questo telefono non trovo una voce italiana."); });
}

function cruscotto(metti) {
  const [soglia, nome] = livello(stato.punti), dopo = LIVELLI.find(l => l[0] > stato.punti);
  const s = el("div", null, "scheda cruscotto");
  s.append(el("p", nome, "livello"), el("p", "⭐ " + stato.punti + " punti" + (stato.giorni.serie > 1 ? "  ·  🔥 " + stato.giorni.serie + " giorni di fila" : "")));
  if (dopo) s.append(barra(stato.punti - soglia, dopo[0] - soglia, "Verso il prossimo livello"), el("p", "Ancora " + (dopo[0] - stato.punti) + " punti per «" + dopo[1] + "»", "tenue"));
  metti(s);
}

/* risposta: disegno grande e spiegazione */
function esito(bene, testo) { const s = el("div", null, "esito " + (bene ? "bene" : "male")); s.append(arte(bene ? "spunta" : "no"), el("p", testo)); return s; }
function risultato(giuste, tot) {
  const s = el("div", null, "traguardo"), p = el("p", "Ne hai indovinate ");
  p.append(el("b", giuste + " su " + tot));
  s.append(arte("coppa"), p);
  return s;
}

const VISTE_GIOCO = {
  medaglie(metti) {
    const quante = MEDAGLIE.filter(m => stato.presi.includes(m[0])).length, conta = el("p", null, "conta");
    conta.append(el("b", String(quante)), " di " + MEDAGLIE.length);
    metti(testata("giallo", el("h1", "Le mie medaglie"), conta, barra(quante, MEDAGLIE.length, "Medaglie prese")));
    const g = el("div", null, "medaglie");
    MEDAGLIE.forEach(([chiave, segno, nome]) => {
      const presa = stato.presi.includes(chiave), c = el("div", null, "medaglia" + (presa ? "" : " chiusa"));
      c.append(el("span", presa ? segno : "🔒"), el("p", nome));
      g.append(c);
    });
    metti(g);
    LIVELLI_CORSO.filter(liv => stato.presi.includes("liv-" + liv)).forEach(liv =>
      metti(tasto("🎓 Attestato livello " + liv.toLowerCase(), () => apriAttestato(liv), "verde")));
  },
  ripasso(metti) {
    if (!ripasso) { vista = "casa"; return VISTE.casa(metti); }
    const tot = ripasso.domande.length;
    if (ripasso.n >= tot) {
      metti(testata("verde"), el("h1", ripasso.giuste === tot ? "Tutte giuste! 🌟" : "Ripasso finito!"), risultato(ripasso.giuste, tot),
        el("p", "Ripassare aiuta a ricordare."), tasto("Ancora 5 domande", () => { storia.pop(); inizioRipasso(); }),
        tasto("Torna all'inizio", () => { storia = []; vai("casa"); }, "chiaro"));
      return;
    }
    const q = ripasso.domande[ripasso.n];
    metti(testata("verde", barra(ripasso.n, tot, "Domande fatte"), el("p", "Domanda " + (ripasso.n + 1) + " di " + tot, "quale")), el("h1", "Ripasso"), el("p", q.dom, "scheda domanda"));
    if (ripasso.scelta === null) q.risposte.forEach(r => metti(tasto(r, () => {
      ripasso.scelta = r; if (r === q.giusta) ripasso.giuste++; disegna();
    }, "chiaro")));
    else metti(esito(ripasso.scelta === q.giusta, (ripasso.scelta === q.giusta ? "Giusto! 👏 " : "Quasi! La risposta giusta è «" + q.giusta + "». ") + q.perche),
      tasto("Avanti", () => { ripasso.n++; ripasso.scelta = null; if (ripasso.n === tot) festa(); disegna(); }));
  },
  truffa(metti) {
    if (!truffa.giro.length) truffa = nuovaTruffa();
    const tot = truffa.giro.length;
    if (truffa.n >= tot) {
      const tutte = truffa.giuste === tot;
      if (tutte) punti("truffa-tutte", 10);
      salva();
      metti(testata("viola"), el("h1", tutte ? "Perfetto! 🛡️" : "Finito!"), risultato(truffa.giuste, tot),
        el("p", "Se hai un dubbio non toccare niente e chiama un parente."),
        tasto("Gioca ancora", () => { truffa = nuovaTruffa(); disegna(); }));
      return;
    }
    const chi = truffa.giro[truffa.n], [msg, eTruffa, perche] = TRUFFE[chi];
    const nuvola = el("div", null, "messaggio"), chiama = msg.startsWith("Telefonata");
    nuvola.append(icona(chiama ? "Telefono" : "Messaggi"), el("p", msg));
    metti(testata("viola", barra(truffa.n, tot, "Domande fatte"), el("p", "Messaggio " + (truffa.n + 1) + " di " + tot, "quale")), el("h1", "Truffa o vero?"), nuvola);
    if (truffa.scelta === null) {
      const scegli = s => {
        truffa.scelta = s;
        if (s === eTruffa) { truffa.giuste++; punti("truffa-" + chi, 3); salva(); }
        disegna();
      };
      metti(tasto("🚫 È una truffa", () => scegli(true), "rosso"), tasto("✅ È normale", () => scegli(false), "verde"));
    } else {
      metti(esito(truffa.scelta === eTruffa, (truffa.scelta === eTruffa ? "Giusto! 👏 " : "Attenzione: " + (eTruffa ? "è una truffa. " : "era normale. ")) + perche),
        tasto("Avanti", () => { truffa.n++; truffa.scelta = null; if (truffa.n === tot) festa(); disegna(); }));
    }
  }
};

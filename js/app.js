/* Hej hej! – Schwedisch lernen (A1–A2)
   PWA ohne Build-Schritt. Fortschritt liegt im localStorage des Geräts. */
(function () {
  "use strict";

  const APP_VERSION = "1.4.2";
  const SPEICHER = "hejhej-v1";
  const INTERVALLE = [0, 1, 3, 7, 14, 30]; // Tage je Kasten 1–5
  const BESTANDEN = 0.8;

  // ------------------------------------------------------------------ Daten
  const KURS = window.KURS;
  const LEKTIONEN = KURS.lektionen;
  const WORT = {};          // id -> wort (mit lekt)
  LEKTIONEN.forEach(l => (l.woerter || []).forEach(w => { w.lekt = l.id; WORT[w.id] = w; }));

  // ------------------------------------------------------------------ Zustand
  const standard = () => ({
    lektionen: {},   // L1: { fertig, sterne, best, datum, getestet }
    karten: {},      // wortId: { box, due, richtig, falsch }
    tage: {},        // "YYYY-MM-DD": Anzahl Aufgaben
    stufen: {},      // A1: { bestanden, best, datum }
    einst: { tempo: 0.85, auto: true, ziel: 20, trainer: { stufe: "A1", themen: [], quelle: "gelernt", richtung: "mix", modus: "karte", anzahl: 20 } }
  });
  let S = laden();

  function laden() {
    try {
      const roh = localStorage.getItem(SPEICHER);
      if (!roh) return standard();
      const d = JSON.parse(roh);
      const s = standard();
      const e = Object.assign(s.einst, d.einst || {}); e.trainer = Object.assign(standard().einst.trainer, (d.einst && d.einst.trainer) || {});
      return Object.assign(s, d, { einst: e });
    } catch (e) { return standard(); }
  }
  function speichern() {
    try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch (e) { /* voll/privat */ }
  }

  // ------------------------------------------------------------------ Hilfen
  const $ = (sel, el = document) => el.querySelector(sel);
  const app = $("#app");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const mischen = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const zufall = (a, n) => mischen(a).slice(0, n);

  function heute(off = 0) {
    const d = new Date(); d.setDate(d.getDate() + off);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function normal(s) {
    return String(s).toLowerCase()
      .replace(/[.,!?¿¡…"„“”'’:;()\-–]/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function ohneZeichen(s) { return normal(s).replace(/å/g, "a").replace(/ä/g, "a").replace(/ö/g, "o"); }
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let p = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) {
      const c = [i];
      for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[n];
  }
  function aehnlich(a, b) { a = ohneZeichen(a); b = ohneZeichen(b); const m = Math.max(a.length, b.length) || 1; return 1 - lev(a, b) / m; }

  const mitArtikel = w => (w.art ? w.art + " " : "") + w.sv;

  function zaehlen() { const t = heute(); S.tage[t] = (S.tage[t] || 0) + 1; speichern(); }

  function serie() {
    let n = 0, off = 0;
    if (!S.tage[heute()]) off = -1;               // heute noch nichts – Serie von gestern zählt
    while (S.tage[heute(off)]) { n++; off--; }
    return n;
  }

  function lektionFrei(l) {
    if (l.bald) return false;
    if (l.nr === 1) return true;
    const vor = LEKTIONEN.find(x => x.nr === l.nr - 1);
    return !!(vor && S.lektionen[vor.id] && S.lektionen[vor.id].fertig) || !!(S.lektionen[l.id] && S.lektionen[l.id].fertig);
  }
  function naechsteLektion() { return LEKTIONEN.find(l => !l.bald && lektionFrei(l) && !(S.lektionen[l.id] && S.lektionen[l.id].fertig)); }
  function faellige() { const t = heute(); return Object.keys(S.karten).filter(id => WORT[id] && S.karten[id].due <= t); }
  function stufenLektionen(st) { return LEKTIONEN.filter(l => l.stufe === st && !l.bald); }
  function stufeKomplett(st) { return LEKTIONEN.filter(l => l.stufe === st).every(l => !l.bald && S.lektionen[l.id] && S.lektionen[l.id].fertig); }
  function stufeBestanden(st) { return !!(S.stufen[st] && S.stufen[st].bestanden); }
  function gelernte() { return Object.keys(S.karten).filter(id => WORT[id]); }

  // ------------------------------------------------------------------ Sprache (TTS)
  let svStimme = null, stimmenGeladen = false;
  function stimmeSuchen() {
    if (!("speechSynthesis" in window)) { stimmenGeladen = true; return; }
    const v = speechSynthesis.getVoices();
    if (v.length) stimmenGeladen = true;
    svStimme = v.find(x => /^sv[-_]?/i.test(x.lang) && /google/i.test(x.name)) || v.find(x => /^sv[-_]?/i.test(x.lang)) || null;
  }
  if ("speechSynthesis" in window) {
    stimmeSuchen();
    speechSynthesis.onvoiceschanged = () => { stimmeSuchen(); if (aktuelleSeite === "heute" || aktuelleSeite === "einstellungen") zeige(aktuelleSeite); };
  }
  function sprich(text, langsam) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "sv-SE";
    if (svStimme) u.voice = svStimme;
    u.rate = langsam ? 0.6 : S.einst.tempo;
    speechSynthesis.speak(u);
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  // ------------------------------------------------------------------ Icons
  const IC = {
    play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3Zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4ZM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6Z"/></svg>',
    schnecke: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3Zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4Z"/></svg>',
    mikro: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2Z"/></svg>'
  };
  const playKnopf = (text, cls = "") => `<button class="play ${cls}" data-sprich="${esc(text)}" aria-label="Anhören">${IC.play}</button>`;

  // ------------------------------------------------------------------ Navigation
  let aktuelleSeite = "heute";
  let sitzung = null;

  document.addEventListener("click", e => {
    const n = e.target.closest("[data-nav]");
    if (n) { if (sitzung && !confirm("Übung abbrechen? Der Fortschritt dieser Übung geht verloren.")) return; sitzung = null; zeige(n.dataset.nav); return; }
    const s = e.target.closest("[data-sprich]");
    if (s) { sprich(s.dataset.sprich, s.classList.contains("langsam")); }
  });

  function zeige(seite, param) {
    aktuelleSeite = seite;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    const uebung = seite === "uebung";
    $("#bottomnav").classList.toggle("versteckt", uebung);
    $(".topbar").classList.toggle("versteckt", uebung);
    app.classList.toggle("uebung", uebung);
    document.querySelectorAll(".bottomnav button").forEach(b => b.classList.toggle("an", b.dataset.nav === seite || (seite === "lektion" && b.dataset.nav === "kurs") || (seite === "wortliste" && b.dataset.nav === "wiederholen") || ((seite.startsWith("ueb-") || seite === "dialog") && b.dataset.nav === "ueben")));
    const f = { heute: seiteHeute, kurs: seiteKurs, lektion: seiteLektion, wiederholen: seiteVokabeln, wortliste: seiteWortliste, ueben: seiteUeben, "ueb-aussprache": seiteUebAussprache, "ueb-grammatik": seiteUebGrammatik, "ueb-saetze": seiteUebSaetze, "ueb-hoeren": seiteUebHoeren, "ueb-dialoge": seiteUebDialoge, "ueb-kultur": seiteUebKultur, dialog: seiteDialog, statistik: seiteStatistik, einstellungen: seiteEinstellungen }[seite];
    if (f) f(param);
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------------ Seite: Heute
  function begruessung() {
    const h = new Date().getHours();
    if (h < 10) return ["God morgon!", "Guten Morgen!"];
    if (h < 18) return ["Hej hej!", "Schön, dass du da bist."];
    return ["God kväll!", "Guten Abend!"];
  }

  function stimmenHinweis() {
    if (!("speechSynthesis" in window)) return `<div class="hinweis"><b>Keine Sprachausgabe verfügbar.</b> Dieser Browser kann keinen Text vorlesen. Nutze am besten Chrome auf Android.</div>`;
    if (stimmenGeladen && !svStimme) return `<div class="hinweis"><b>Schwedische Stimme fehlt.</b> Für die Aussprache bitte installieren:<br>Android-Einstellungen → System → Sprachen → <i>Sprachausgabe</i> → Google Sprachausgabe ⚙︎ → <i>Sprachdaten installieren</i> → <b>Schwedisch</b>. Danach die App neu starten.</div>`;
    return "";
  }

  function seiteHeute() {
    const [gruss, sub] = begruessung();
    const f = faellige().length;
    const n = naechsteLektion();
    const getan = S.tage[heute()] || 0;
    const ziel = S.einst.ziel;
    const proz = Math.min(100, Math.round(getan / ziel * 100));
    const fertig = Object.values(S.lektionen).filter(x => x.fertig).length;

    app.innerHTML = `
      ${stimmenHinweis()}
      <div class="hallo"><h1>${gruss}</h1><p class="klein">${sub}</p></div>

      <div class="kennzahlen">
        <div class="kennzahl"><b>${serie()}</b><span>Tage in Folge</span></div>
        <div class="kennzahl"><b>${gelernte().length}</b><span>Wörter gelernt</span></div>
        <div class="kennzahl"><b>${fertig}</b><span>Lektionen</span></div>
      </div>

      <div class="karte blau">
        <div class="zeile"><div class="wachsen"><b>Tagesziel</b><div class="klein">${getan} von ${ziel} Aufgaben${getan >= ziel ? " – Bra jobbat! 🎉" : ""}</div></div></div>
        <div class="ziel-balken"><div style="width:${proz}%"></div></div>
      </div>

      <div class="sektion-titel">1 · Wiederholen</div>
      <div class="karte akzent">
        ${f ? `<h3>${f} ${f === 1 ? "Wort ist" : "Wörter sind"} heute dran</h3>
               <p class="klein">Erst wiederholen, dann Neues lernen – so bleibt es im Kopf.</p>
               <button class="btn breit" id="h-wdh">Jetzt wiederholen</button>`
            : `<h3>Alles wiederholt ✓</h3><p class="klein" style="margin:0">${gelernte().length ? "Heute ist nichts mehr fällig. Snyggt!" : "Sobald du eine Lektion abschließt, kommen die Wörter hierher."}</p>`}
      </div>

      <div class="sektion-titel">2 · Weiterlernen</div>
      ${KURS.stufen.filter(st => stufeKomplett(st.id) && !stufeBestanden(st.id)).map(st => `<div class="karte akzent" style="border-left-color:var(--blau)">
          <div class="klein">Alle Lektionen von ${st.id} geschafft!</div>
          <h2>${st.id}-Abschlusstest</h2>
          <p class="klein">22 gemischte Aufgaben aus allen Lektionen. Ab 80 % hast du die Stufe ${st.id} erreicht.</p>
          <button class="btn breit" data-stufentest="${st.id}">Test starten</button>
        </div>`).join("")}
      ${n ? `<div class="karte">
          <div class="klein">Lektion ${n.nr} · ${n.stufe}</div>
          <h2>${esc(n.titel)}</h2>
          <p class="sv">${esc(n.sv)}</p>
          <p class="klein">${esc(n.ziel)}</p>
          <button class="btn breit gelb" id="h-lekt">Lektion starten</button>
        </div>`
        : `<div class="karte"><h3>Alle verfügbaren Lektionen geschafft! 🇸🇪</h3><p class="klein" style="margin:0">Neue Lektionen kommen mit dem nächsten Update. Bis dahin: fleißig wiederholen.</p></div>`}
    `;
    const w = $("#h-wdh"); if (w) w.onclick = () => starteWiederholung();
    const l = $("#h-lekt"); if (l) l.onclick = () => zeige("lektion", n.id);
    app.querySelectorAll("[data-stufentest]").forEach(b => b.onclick = () => starteStufentest(b.dataset.stufentest));
  }

  // ------------------------------------------------------------------ Seite: Kurs
  function sterneHtml(n) { return "★".repeat(n) + `<span class="leer">${"★".repeat(3 - n)}</span>`; }

  function seiteKurs() {
    const aktuell = naechsteLektion();
    let h = `<h1>Dein Kurs</h1><p class="klein">Aufgebaut nach dem Europäischen Referenzrahmen (GER).</p>`;
    KURS.stufen.forEach(st => {
      const ls = LEKTIONEN.filter(l => l.stufe === st.id);
      const fertig = ls.filter(l => S.lektionen[l.id] && S.lektionen[l.id].fertig).length;
      h += `<div class="stufe-kopf"><h2>${esc(st.titel)}</h2><span class="klein">${fertig}/${ls.length}</span></div>
            <p class="klein" style="margin:-4px 4px 12px">${esc(st.untertitel)}</p>`;
      ls.forEach(l => {
        const z = S.lektionen[l.id];
        let cls = "lektion", rechts = "";
        if (l.bald) { cls += " bald"; rechts = `<span class="klein">bald</span>`; }
        else if (z && z.fertig) { cls += " fertig"; rechts = `<span class="sterne">${sterneHtml(z.sterne || 1)}</span>`; }
        else if (aktuell && aktuell.id === l.id) { cls += " aktuell"; rechts = `<span class="klein">weiter →</span>`; }
        else if (!lektionFrei(l)) { cls += " gesperrt"; rechts = `<span class="klein">🔒</span>`; }
        h += `<button class="${cls}" data-lekt="${l.id}" ${l.bald ? "disabled" : ""}>
                <span class="nr">${z && z.fertig ? "✓" : l.nr}</span>
                <span class="wachsen"><span class="titel">${esc(l.titel)}</span><br><span class="sv klein">${esc(l.sv)}</span></span>
                ${rechts}
              </button>`;
      });
      if (!ls.some(l => l.bald)) {
        const z = S.stufen[st.id], bereit = stufeKomplett(st.id);
        h += `<button class="lektion ${z && z.bestanden ? "fertig" : bereit ? "aktuell" : "gesperrt"}" data-stufentest="${st.id}" ${bereit || (z && z.bestanden) ? "" : "disabled"}>
                <span class="nr">★</span>
                <span class="wachsen"><span class="titel">${st.id}-Abschlusstest</span><br><span class="klein">${z && z.bestanden ? "Bestanden mit " + z.best + " %" : bereit ? "Bereit – zeig, was du kannst!" : "Nach allen " + ls.length + " Lektionen"}</span></span>
                ${z && z.bestanden ? '<span class="klein">🏅</span>' : bereit ? '<span class="klein">los →</span>' : '<span class="klein">🔒</span>'}
              </button>`;
      }
    });
    app.innerHTML = h;
    app.querySelectorAll("[data-lekt]").forEach(b => b.onclick = () => zeige("lektion", b.dataset.lekt));
    app.querySelectorAll("[data-stufentest]").forEach(b => b.onclick = () => starteStufentest(b.dataset.stufentest));
  }

  // ------------------------------------------------------------------ Seite: Lektion (Intro)
  function seiteLektion(id) {
    const l = LEKTIONEN.find(x => x.id === id);
    if (!l || l.bald) return zeige("kurs");
    const z = S.lektionen[l.id];
    const frei = lektionFrei(l);
    app.innerHTML = `
      <button class="btn leise" data-nav="kurs">← Kurs</button>
      <div class="karte intro-kopf">
        <div class="klein">Lektion ${l.nr} · ${l.stufe}</div>
        <div class="gross-sv">${esc(l.sv)}</div>
        <h2>${esc(l.titel)}</h2>
        ${z && z.fertig ? `<div class="sterne" style="color:var(--gelb);font-size:1.4rem">${sterneHtml(z.sterne || 1)}</div><div class="klein">Bestes Ergebnis: ${z.best} %</div>` : ""}
      </div>
      <div class="karte akzent">
        <h3>Lernziel</h3>
        <div class="kann">${esc(l.ziel)}</div>
      </div>
      <div class="karte">
        <h3>Neue Wörter (${l.woerter.length})</h3>
        <div class="liste-woerter">${l.woerter.map(w => `<span class="chip">${esc(w.sv)}</span>`).join("")}</div>
        <h3 style="margin-top:16px">Grammatik</h3>
        <p class="klein" style="margin:0">${esc(l.grammatik.titel)}</p>
      </div>
      ${frei ? `<button class="btn breit gelb" id="l-start">${z && z.fertig ? "Lektion wiederholen" : "Lektion starten"}</button>`
             : `<div class="hinweis">🔒 Diese Lektion wird frei, wenn du Lektion ${l.nr - 1} abgeschlossen hast – oder du zeigst im Test, dass du das schon kannst.</div>`}
      ${!(z && z.fertig) ? `<button class="btn breit zweit" id="l-test" style="margin-top:10px">Ich kann das schon – Einstufungstest</button>
         <p class="klein" style="text-align:center;margin-top:8px">Ab 80 % gilt die Lektion als geschafft.</p>` : ""}
    `;
    const s = $("#l-start"); if (s) s.onclick = () => starteLektion(l);
    const t = $("#l-test"); if (t) t.onclick = () => starteTest(l);
  }

  // ------------------------------------------------------------------ Aufgaben-Bausteine
  function andereWoerter(w, feld, n) {
    const eigene = LEKTIONEN.find(l => l.id === w.lekt).woerter;
    let pool = eigene.filter(x => x.id !== w.id);
    if (pool.length < n) pool = pool.concat(gelernte().map(id => WORT[id]).filter(x => x.id !== w.id));
    const gesehen = new Set([w[feld]]);
    const raus = [];
    mischen(pool).forEach(x => { if (raus.length < n && !gesehen.has(x[feld])) { gesehen.add(x[feld]); raus.push(x); } });
    return raus;
  }
  function mcAusWort(w, richtung) {
    const ziel = richtung === "sv-de" ? "de" : "sv";
    const opts = mischen([w].concat(andereWoerter(w, ziel, 3)));
    return {
      typ: "mc", wortId: w.id,
      phase: richtung === "sv-de" ? "Was bedeutet das?" : "Wie heißt das auf Schwedisch?",
      frage: richtung === "sv-de" ? mitArtikel(w) : w.de,
      frageSv: richtung === "sv-de",
      sprich: richtung === "sv-de" ? w.sv : null,
      optionen: opts.map(o => ziel === "sv" ? mitArtikel(o) : o.de),
      optSv: ziel === "sv",
      richtig: opts.indexOf(w),
      loesung: richtung === "sv-de" ? w.de : mitArtikel(w)
    };
  }
  function hoerenAusWort(w) {
    if (!("speechSynthesis" in window)) return mcAusWort(w, "sv-de");
    const opts = mischen([w].concat(andereWoerter(w, "sv", 3)));
    return { typ: "hoeren", wortId: w.id, sv: w.sv, optionen: opts.map(o => o.sv), richtig: opts.indexOf(w), loesung: w.sv + " – " + w.de };
  }
  function grammatikMc(u) {
    const opts = u.optionen.map((t, i) => ({ t, ok: i === u.richtig }));
    const m = mischen(opts);
    return { typ: "mc", phase: "Grammatik", frage: u.frage, frageSv: /[åäö]|___/.test(u.frage), unter: u.de, optionen: m.map(o => o.t), optSv: true, richtig: m.findIndex(o => o.ok), loesung: u.optionen[u.richtig] };
  }
  function dialogFrage(f) {
    const m = mischen(f.optionen.map((t, i) => ({ t, ok: i === f.richtig })));
    return { typ: "mc", phase: "Verstanden?", frage: f.frage, optionen: m.map(o => o.t), richtig: m.findIndex(o => o.ok), loesung: f.optionen[f.richtig] };
  }

  function bausteineLektion(l) {
    const st = [];
    const W = l.woerter;
    st.push({ typ: "info", phase: "Lektion " + l.nr, icon: "🎯", titel: "Dein Ziel", text: l.ziel + "\n\nDu lernst zuerst die Wörter, hörst und sprichst sie, dann kommt ein kleiner Grammatik-Tipp, ein Dialog und am Ende ein kurzer Test." });

    // Wörter in Häppchen à 4: einführen, dann erkennen
    for (let i = 0; i < W.length; i += 4) {
      const teil = W.slice(i, i + 4);
      teil.forEach(w => st.push({ typ: "lernen", wortId: w.id }));
      mischen(teil).forEach(w => st.push(mcAusWort(w, "sv-de")));
    }
    // Aussprache: hören + sprechen
    st.push({ typ: "info", phase: "Aussprache", icon: "👂", titel: "Gut zuhören", text: l.aussprache });
    zufall(W, 4).forEach(w => st.push(hoerenAusWort(w)));
    if (SR) zufall(W.filter(w => w.sv.length > 2), 3).forEach(w => st.push({ typ: "sprechen", wortId: w.id }));
    // Grammatik
    st.push({ typ: "info", phase: "Grammatik", icon: "💡", titel: l.grammatik.titel, text: l.grammatik.text });
    l.grammatik.uebungen.forEach(u => st.push(grammatikMc(u)));
    // Selbst produzieren
    zufall(W, 3).forEach(w => st.push(mcAusWort(w, "de-sv")));
    zufall(W, 4).forEach(w => st.push({ typ: "tippen", wortId: w.id }));
    l.satzbau.forEach(s => st.push({ typ: "satzbau", sv: s.sv, de: s.de, extra: s.extra || [] }));
    // Dialog
    st.push({ typ: "dialog", dialog: l.dialog });
    l.dialog.fragen.forEach(f => st.push(dialogFrage(f)));
    // Kultur
    st.push({ typ: "info", phase: "Kultur", icon: "🇸🇪", titel: l.kultur.titel, text: l.kultur.text });
    return st;
  }

  function bausteineTest(l) {
    const W = l.woerter;
    const st = [];
    const a = mischen(W);
    a.slice(0, 3).forEach(w => st.push(mcAusWort(w, "sv-de")));
    a.slice(3, 5).forEach(w => st.push(mcAusWort(w, "de-sv")));
    a.slice(5, 6).forEach(w => st.push(hoerenAusWort(w)));
    a.slice(6, 8).forEach(w => st.push({ typ: "tippen", wortId: w.id }));
    zufall(l.grammatik.uebungen, 2).forEach(u => st.push(grammatikMc(u)));
    const sb = zufall(l.satzbau, 1)[0]; st.push({ typ: "satzbau", sv: sb.sv, de: sb.de, extra: sb.extra || [] });
    return mischen(st);
  }

  function bausteineStufe(st) {
    const out = [];
    stufenLektionen(st).forEach((l, i) => {
      const [w1, w2] = zufall(l.woerter, 2);
      const typen = [() => mcAusWort(w1, "sv-de"), () => mcAusWort(w1, "de-sv"), () => hoerenAusWort(w1), () => ({ typ: "tippen", wortId: w1.id })];
      out.push(typen[i % 4]());
      out.push(i % 2 ? grammatikMc(zufall(l.grammatik.uebungen, 1)[0]) : { typ: "tippen", wortId: w2.id });
    });
    zufall(stufenLektionen(st), 2).forEach(l => { const sb = zufall(l.satzbau, 1)[0]; out.push({ typ: "satzbau", sv: sb.sv, de: sb.de, extra: sb.extra || [] }); });
    return mischen(out);
  }

  // ------------------------------------------------------------------ Sitzungen
  function starteStufentest(st) {
    sitzung = { art: "stufe", stufe: st, schritte: bausteineStufe(st), i: 0, punkte: 0, max: 0, fehlerWoerter: new Set() };
    zeige("uebung"); schritt();
  }
  function starteLektion(l) {
    sitzung = { art: "lektion", lekt: l, schritte: bausteineLektion(l), i: 0, nachholen: new Set(), phaseTest: false };
    zeige("uebung"); schritt();
  }
  function starteAbschlusstest() {
    const l = sitzung.lekt;
    sitzung = { art: "abschluss", lekt: l, schritte: bausteineTest(l), i: 0, punkte: 0, max: 0, fehlerWoerter: new Set() };
    schritt();
  }
  function starteTest(l) {
    sitzung = { art: "einstufung", lekt: l, schritte: bausteineTest(l), i: 0, punkte: 0, max: 0, fehlerWoerter: new Set() };
    zeige("uebung"); schritt();
  }
  function starteWiederholung(frei) {
    let ids = frei ? zufall(gelernte(), 12) : mischen(faellige()).slice(0, 20);
    if (!ids.length) return zeige("wiederholen");
    const st = ids.map(id => wdhAufgabe(WORT[id]));
    sitzung = { art: frei ? "frei" : "wdh", schritte: st, i: 0, punkte: 0, max: 0, nachgeholt: new Set() };
    zeige("uebung"); schritt();
  }
  function starteTrainer() {
    const t = S.einst.trainer;
    let w = mischen(trainerWoerter(t));
    // schwächere und neue Wörter bevorzugen
    w = w.map(x => ({ x, p: ((S.karten[x.id] || { box: 0 }).box) + Math.random() * 1.5 }))
         .sort((a, b) => a.p - b.p).map(o => o.x);
    if (t.anzahl) w = w.slice(0, t.anzahl);
    if (!w.length) return;
    sitzung = { art: "trainer", schritte: mischen(w).map(x => trainerAufgabe(x, t)), i: 0, punkte: 0, max: 0, nachgeholt: new Set() };
    zeige("uebung"); schritt();
  }
  function trainerAufgabe(w, t) {
    const r = t.richtung === "mix" ? (Math.random() < 0.5 ? "sv-de" : "de-sv") : t.richtung;
    if (t.modus === "karte") return { typ: "flip", wortId: w.id, richtung: r };
    if (t.modus === "auswahl") return mcAusWort(w, r);
    if (t.modus === "tippen") return { typ: "tippen", wortId: w.id };
    // Formen: Artikel, bestimmte Form oder Mehrzahl
    const arten = ["art", "best"];
    if (w.pl && w.pl !== w.sv) arten.push("pl");
    const f = arten[Math.floor(Math.random() * arten.length)];
    if (f === "art") {
      const opts = ["en", "ett"];
      return { typ: "mc", wortId: w.id, phase: "en oder ett?", frage: "___ " + w.sv, frageSv: true, unter: w.de, optionen: opts, optSv: true, richtig: opts.indexOf(w.art), loesung: mitArtikel(w) };
    }
    return { typ: "formtippen", wortId: w.id, feld: f };
  }
  function trainerBewerten(id, ok) {
    if (!id || !WORT[id]) return;
    let k = S.karten[id];
    if (!k) k = S.karten[id] = { box: 1, due: ok ? heute(1) : heute(), richtig: 0, falsch: 0 };
    else if (!ok) { k.box = 1; k.due = heute(); }
    ok ? k.richtig++ : k.falsch++;
  }

  function wdhAufgabe(w) {
    const k = S.karten[w.id] || { box: 1 };
    const r = Math.random();
    if (k.box <= 2) return r < 0.6 ? mcAusWort(w, "sv-de") : hoerenAusWort(w);
    return r < 0.6 ? { typ: "tippen", wortId: w.id } : mcAusWort(w, "de-sv");
  }

  function karteBewerten(id, ok) {
    if (!id || !WORT[id]) return;
    const k = S.karten[id] || (S.karten[id] = { box: 1, due: heute(), richtig: 0, falsch: 0 });
    if (ok) { k.richtig++; k.box = Math.min(5, k.box + 1); k.due = heute(INTERVALLE[k.box]); }
    else { k.falsch++; k.box = 1; k.due = heute(); }
  }

  // ------------------------------------------------------------------ Übungs-Ansicht
  function kopf() {
    const s = sitzung;
    const proz = Math.round(s.i / s.schritte.length * 100);
    const titel = s.titel || { lektion: "Lektion " + (s.lekt && s.lekt.nr), abschluss: "Abschlusstest", einstufung: "Einstufungstest", stufe: (s.stufe || "") + "-Abschlusstest", wdh: "Wiederholen", frei: "Freies Üben", trainer: "Vokabeltrainer" }[s.art];
    return `<div class="fortschritt"><button class="schliessen" id="x" aria-label="Beenden">×</button>
            <div class="balken"><div style="width:${proz}%"></div></div><span class="klein">${esc(titel)}</span></div>`;
  }
  function verbindeKopf() {
    $("#x").onclick = () => { if (confirm("Übung beenden?")) { sitzung = null; feedbackWeg(); zeige("heute"); } };
  }

  function schritt() {
    feedbackWeg();
    const s = sitzung;
    if (s.i >= s.schritte.length) return sitzungEnde();
    const a = s.schritte[s.i];
    const f = { info: zInfo, lernen: zLernen, mc: zMc, hoeren: zHoeren, tippen: zTippen, satzbau: zSatzbau, sprechen: zSprechen, dialog: zDialog, flip: zFlip, formtippen: zFormTippen, hoersatz: zHoersatz, diktat: zDiktat }[a.typ];
    f(a);
    verbindeKopf();
    window.scrollTo(0, 0);
  }
  function weiter() { sitzung.i++; schritt(); }

  function feedbackWeg() { const f = $(".feedback"); if (f) f.remove(); }
  function feedback(ok, titel, text) {
    feedbackWeg();
    const d = document.createElement("div");
    d.className = "feedback " + (ok ? "ok" : "nein");
    d.innerHTML = `<div class="innen"><div class="titel">${titel}</div>${text ? `<div class="text">${text}</div>` : '<div class="text"></div>'}<button class="btn breit" id="fb-w">Weiter</button></div>`;
    document.body.appendChild(d);
    $("#fb-w").onclick = weiter;
    $("#fb-w").focus();
  }
  const LOB = ["Rätt!", "Bra!", "Toppen!", "Snyggt!", "Jättebra!", "Perfekt!"];

  // Auswertung einer bewerteten Aufgabe
  function auswerten(a, ok, loesungText, extraHinweis) {
    const s = sitzung;
    zaehlen();
    if (s.art === "lektion") {
      if (!ok && !a.nochmal) s.schritte.push(Object.assign({}, a, { nochmal: true })); // am Ende einmal nochmal
    } else {
      s.max++;
      if (ok) s.punkte++;
      if (s.art === "wdh" || s.art === "frei") {
        if (s.art === "wdh") {
          // nur der erste Versuch pro Wort zählt für den Kasten
          if (!s.nachgeholt.has(a.wortId)) karteBewerten(a.wortId, ok);
          if (!ok && !s.nachgeholt.has(a.wortId)) { s.nachgeholt.add(a.wortId); s.schritte.push(wdhAufgabe(WORT[a.wortId])); }
        } else if (a.wortId && S.karten[a.wortId]) { ok ? S.karten[a.wortId].richtig++ : S.karten[a.wortId].falsch++; }
        speichern();
      }
      if (s.art === "trainer") {
        if (!s.nachgeholt.has(a.wortId)) trainerBewerten(a.wortId, ok);
        if (!ok && !s.nachgeholt.has(a.wortId)) { s.nachgeholt.add(a.wortId); s.schritte.push(Object.assign({}, a, { nochmal: true })); }
        speichern();
      }
      if (!ok && a.wortId && s.fehlerWoerter) s.fehlerWoerter.add(a.wortId);
    }
    if (ok) feedback(true, LOB[Math.floor(Math.random() * LOB.length)], extraHinweis || "");
    else feedback(false, "Nicht ganz.", "Richtig: <b>" + esc(loesungText) + "</b>" + (s.art === "lektion" ? (a.nochmal ? "" : '<br><span class="klein">Kommt am Ende nochmal.</span>') : ""));
    if (a.wortId && WORT[a.wortId] && S.einst.auto) sprich(WORT[a.wortId].sv);
  }

  // --- Info-Karte
  function zInfo(a) {
    app.innerHTML = kopf() + `
      <div class="phase">${esc(a.phase)}</div>
      <div class="karte">
        <div class="info-icon">${a.icon || ""}</div>
        <h2>${esc(a.titel)}</h2>
        <div class="info-text">${esc(a.text)}</div>
      </div>
      <button class="btn breit" id="w">Weiter</button>`;
    $("#w").onclick = weiter;
  }

  // --- Neues Wort
  function zLernen(a) {
    const w = WORT[a.wortId];
    app.innerHTML = kopf() + `
      <div class="phase">Neues Wort</div>
      <div class="karte wortkarte">
        ${w.art ? `<div class="art">${w.art}</div>` : ""}
        <div class="wort">${esc(w.sv)}</div>
        <div class="bed">${esc(w.de)}</div>
        ${w.art ? `<div class="formen"><span>bestimmt: <b>${esc(w.best)}</b></span>${w.pl ? `<span>Mehrzahl: <b>${esc(w.pl)}</b></span>` : ""}</div>` : ""}
        <div class="play-reihe" style="margin:18px 0 0">${playKnopf(w.sv)}${playKnopf(w.sv, "langsam")}</div>
        <div class="klein" style="margin-top:4px">normal · langsam</div>
        ${w.bsp ? `<div class="beispiel"><div class="zeile" style="justify-content:center"><span class="sv">${esc(w.bsp)}</span>${playKnopf(w.bsp, "klein-play")}</div><div class="klein">${esc(w.bspDe)}</div></div>` : ""}
        ${w.tipp ? `<div class="tipp">💡 ${esc(w.tipp)}</div>` : ""}
      </div>
      <button class="btn breit" id="w">Weiter</button>`;
    $("#w").onclick = weiter;
    if (S.einst.auto) setTimeout(() => sprich(mitArtikel(w)), 250);
  }

  // --- Multiple Choice
  function zMc(a) {
    app.innerHTML = kopf() + `
      <div class="phase">${esc(a.phase || "Wähle aus")}</div>
      <div class="zeile" style="margin-bottom:6px">
        <div class="aufgabe wachsen ${a.frageSv ? "sv" : ""}" style="margin:0">${esc(a.frage)}</div>
        ${a.sprich ? playKnopf(a.sprich, "klein-play") : ""}
      </div>
      ${a.unter ? `<p class="klein">${esc(a.unter)}</p>` : ""}
      <div style="height:12px"></div>
      <div class="optionen">${a.optionen.map((o, i) => `<button class="option ${a.optSv ? "sv" : ""}" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
    if (a.sprich && S.einst.auto) setTimeout(() => sprich(a.sprich), 250);
    app.querySelectorAll(".option").forEach(b => b.onclick = () => {
      const i = +b.dataset.i, ok = i === a.richtig;
      app.querySelectorAll(".option").forEach(x => { x.disabled = true; });
      b.classList.add(ok ? "richtig" : "falsch");
      app.querySelectorAll(".option")[a.richtig].classList.add("richtig");
      auswerten(a, ok, a.loesung);
    });
  }

  // --- Hören
  function zHoeren(a) {
    app.innerHTML = kopf() + `
      <div class="phase">Hören</div>
      <div class="aufgabe">Was hörst du?</div>
      <div class="play-reihe">${playKnopf(a.sv)}${playKnopf(a.sv, "langsam")}</div>
      <div class="optionen">${a.optionen.map((o, i) => `<button class="option sv" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
    setTimeout(() => sprich(a.sv), 300);
    app.querySelectorAll(".option").forEach(b => b.onclick = () => {
      const i = +b.dataset.i, ok = i === a.richtig;
      app.querySelectorAll(".option").forEach(x => { x.disabled = true; });
      b.classList.add(ok ? "richtig" : "falsch");
      app.querySelectorAll(".option")[a.richtig].classList.add("richtig");
      auswerten(a, ok, a.loesung, ok ? esc(a.loesung) : "");
    });
  }

  // --- Tippen
  function zTippen(a) {
    const w = WORT[a.wortId];
    app.innerHTML = kopf() + `
      <div class="phase">Schreib auf Schwedisch</div>
      <div class="aufgabe">${esc(w.de)}</div>
      ${w.art ? `<p class="klein">Nomen – ohne Artikel schreiben (${w.art === "en" ? "en" : "ett"}-Wort)</p>` : ""}
      <input class="eingabe" id="ein" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="sv" placeholder="Schwedisch …">
      <div class="sonderzeichen"><button data-z="å">å</button><button data-z="ä">ä</button><button data-z="ö">ö</button></div>
      <button class="btn breit" id="pruef" style="margin-top:16px">Prüfen</button>
      <button class="btn leise breit" id="weiss" style="margin-top:4px">Weiß ich nicht</button>`;
    const ein = $("#ein");
    setTimeout(() => ein.focus(), 100);
    app.querySelectorAll("[data-z]").forEach(b => b.onclick = () => {
      const p = ein.selectionStart ?? ein.value.length;
      ein.value = ein.value.slice(0, p) + b.dataset.z + ein.value.slice(ein.selectionEnd ?? p);
      ein.focus(); ein.setSelectionRange(p + 1, p + 1);
    });
    const pruefen = (aufgeben) => {
      const v = ein.value;
      if (!aufgeben && !v.trim()) { ein.focus(); return; }
      ein.disabled = true; $("#pruef").disabled = true; $("#weiss").disabled = true;
      const ziel = w.sv;
      const varianten = [ziel, mitArtikel(w)];
      let ok = false, hinweis = "";
      if (!aufgeben) {
        if (varianten.some(z => normal(v) === normal(z))) ok = true;
        else if (varianten.some(z => ohneZeichen(v) === ohneZeichen(z))) { ok = true; hinweis = "Achte auf die Sonderzeichen: <b>" + esc(ziel) + "</b>"; }
      }
      auswerten(a, ok, mitArtikel(w), hinweis);
    };
    $("#pruef").onclick = () => pruefen(false);
    $("#weiss").onclick = () => pruefen(true);
    ein.addEventListener("keydown", e => { if (e.key === "Enter") pruefen(false); });
  }

  // --- Karteikarte (umdrehen, selbst bewerten)
  function zFlip(a) {
    const w = WORT[a.wortId];
    const vorneSv = a.richtung === "sv-de";
    app.innerHTML = kopf() + `
      <div class="phase">Karteikarte · ${vorneSv ? "Was bedeutet das?" : "Wie heißt das auf Schwedisch?"}</div>
      <div class="karte wortkarte flipkarte" id="kk">
        <div class="vorne">
          ${vorneSv ? `${w.art ? `<div class="art">${w.art}</div>` : ""}<div class="wort">${esc(w.sv)}</div><div class="play-reihe" style="margin:12px 0 0">${playKnopf(mitArtikel(w), "klein-play")}</div>`
                    : `<div class="wort" style="color:var(--text)">${esc(w.de)}</div>`}
        </div>
        <div class="hinten" hidden>
          <div class="trenner"></div>
          ${vorneSv ? `<div class="bed" style="font-size:1.4rem;font-weight:700">${esc(w.de)}</div>`
                    : `${w.art ? `<div class="art">${w.art}</div>` : ""}<div class="wort">${esc(w.sv)}</div><div class="play-reihe" style="margin:8px 0 0">${playKnopf(mitArtikel(w), "klein-play")}</div>`}
          ${w.art ? `<div class="formen"><span>bestimmt: <b>${esc(w.best)}</b></span>${w.pl ? `<span>Mehrzahl: <b>${esc(w.pl)}</b></span>` : ""}</div>` : ""}
          ${w.bsp ? `<div class="beispiel"><span class="sv">${esc(w.bsp)}</span><div class="klein">${esc(w.bspDe)}</div></div>` : ""}
        </div>
        <div class="klein tipp-drehen">Tippe auf die Karte zum Umdrehen</div>
      </div>
      <button class="btn breit" id="drehen">Umdrehen</button>
      <div class="btn-reihe" id="bewerten" hidden>
        <button class="btn rot" id="nein">✗ Nicht gewusst</button>
        <button class="btn" id="ja" style="background:var(--gruen)">✓ Gewusst</button>
      </div>`;
    if (vorneSv && S.einst.auto) setTimeout(() => sprich(mitArtikel(w)), 250);
    const drehen = () => {
      if ($("#drehen").hidden) return;
      app.querySelector(".hinten").hidden = false; app.querySelector(".tipp-drehen").hidden = true;
      $("#drehen").hidden = true; $("#bewerten").hidden = false;
      if (!vorneSv && S.einst.auto) sprich(mitArtikel(w));
    };
    $("#drehen").onclick = drehen;
    $("#kk").onclick = e => { if (!e.target.closest("[data-sprich]")) drehen(); };
    const bewerte = ok => {
      const s = sitzung; zaehlen(); s.max++; if (ok) s.punkte++;
      if (!s.nachgeholt.has(a.wortId)) trainerBewerten(a.wortId, ok);
      if (!ok && !s.nachgeholt.has(a.wortId)) { s.nachgeholt.add(a.wortId); s.schritte.push(Object.assign({}, a)); }
      speichern(); weiter();
    };
    $("#ja").onclick = () => bewerte(true);
    $("#nein").onclick = () => bewerte(false);
  }

  // --- Formen eintippen (bestimmte Form / Mehrzahl)
  function zFormTippen(a) {
    const w = WORT[a.wortId];
    const was = a.feld === "pl" ? "die Mehrzahl" : "die bestimmte Form";
    const bsp = a.feld === "pl" ? "z. B. en bil → bilar" : "z. B. en bil → bilen";
    const ziel = w[a.feld];
    app.innerHTML = kopf() + `
      <div class="phase">Formen</div>
      <div class="aufgabe">Wie heißt ${was}?</div>
      <div class="karte wortkarte" style="padding:18px"><div class="art">${w.art}</div><div class="wort" style="font-size:1.8rem">${esc(w.sv)}</div><div class="klein">${esc(w.de)} · ${bsp}</div></div>
      <input class="eingabe" id="ein" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="sv" placeholder="${a.feld === "pl" ? "Mehrzahl …" : "bestimmte Form …"}">
      <div class="sonderzeichen"><button data-z="å">å</button><button data-z="ä">ä</button><button data-z="ö">ö</button></div>
      <button class="btn breit" id="pruef" style="margin-top:16px">Prüfen</button>
      <button class="btn leise breit" id="weiss" style="margin-top:4px">Weiß ich nicht</button>`;
    const ein = $("#ein"); setTimeout(() => ein.focus(), 100);
    app.querySelectorAll("[data-z]").forEach(b => b.onclick = () => {
      const p = ein.selectionStart ?? ein.value.length;
      ein.value = ein.value.slice(0, p) + b.dataset.z + ein.value.slice(ein.selectionEnd ?? p);
      ein.focus(); ein.setSelectionRange(p + 1, p + 1);
    });
    const pruefen = aufgeben => {
      const v = ein.value;
      if (!aufgeben && !v.trim()) { ein.focus(); return; }
      ein.disabled = true; $("#pruef").disabled = true; $("#weiss").disabled = true;
      let ok = false, hinweis = "";
      if (!aufgeben) {
        if (normal(v) === normal(ziel)) ok = true;
        else if (ohneZeichen(v) === ohneZeichen(ziel)) { ok = true; hinweis = "Achte auf die Sonderzeichen: <b>" + esc(ziel) + "</b>"; }
      }
      auswerten(a, ok, mitArtikel(w) + " → " + ziel, hinweis);
    };
    $("#pruef").onclick = () => pruefen(false);
    $("#weiss").onclick = () => pruefen(true);
    ein.addEventListener("keydown", e => { if (e.key === "Enter") pruefen(false); });
  }

  // --- Satzbau
  function zSatzbau(a) {
    const teile = a.sv.split(" ");
    const pool = mischen(teile.concat(a.extra).map((t, i) => ({ t, id: i })));
    let gewaehlt = [];
    app.innerHTML = kopf() + `
      <div class="phase">Satz bauen</div>
      <div class="aufgabe">${esc(a.de)}</div>
      <div class="satz-feld" id="feld"></div>
      <div class="kachel-pool" id="pool">${pool.map(p => `<button class="kachel" data-id="${p.id}">${esc(p.t)}</button>`).join("")}</div>
      <button class="btn breit" id="pruef" style="margin-top:26px" disabled>Prüfen</button>`;
    const feld = $("#feld");
    const neu = () => {
      feld.innerHTML = gewaehlt.map(p => `<button class="kachel" data-raus="${p.id}">${esc(p.t)}</button>`).join("");
      app.querySelectorAll("#pool .kachel").forEach(k => k.classList.toggle("weg", gewaehlt.some(g => g.id === +k.dataset.id)));
      feld.querySelectorAll("[data-raus]").forEach(k => k.onclick = () => { gewaehlt = gewaehlt.filter(g => g.id !== +k.dataset.raus); neu(); });
      $("#pruef").disabled = !gewaehlt.length;
    };
    app.querySelectorAll("#pool .kachel").forEach(k => k.onclick = () => {
      const p = pool.find(x => x.id === +k.dataset.id);
      if (!gewaehlt.includes(p)) { gewaehlt.push(p); neu(); }
    });
    $("#pruef").onclick = () => {
      const ok = normal(gewaehlt.map(g => g.t).join(" ")) === normal(a.sv);
      app.querySelectorAll(".kachel").forEach(k => k.disabled = true);
      $("#pruef").disabled = true;
      auswerten(a, ok, a.sv);
      if (S.einst.auto) sprich(a.sv);
    };
  }

  // --- Spracherkennung (robust, mit klaren Fehlermeldungen)
  const SR_FEHLER = {
    "not-allowed": "Das Mikrofon ist blockiert. Chrome: ⋮ → Einstellungen → Website-Einstellungen → Mikrofon → diese Seite erlauben. Als installierte App: lange auf das App-Symbol → App-Info → Berechtigungen → Mikrofon.",
    "service-not-allowed": "Die Spracherkennung ist auf diesem Gerät gesperrt. Prüfe, ob die Google-App installiert und aktiviert ist.",
    "audio-capture": "Kein Mikrofon gefunden – oder eine andere App benutzt es gerade (z. B. ein Anruf oder eine Sprachnachricht).",
    "network": "Die Spracherkennung braucht eine Internetverbindung.",
    "language-not-supported": "Schwedisch ist für die Spracherkennung nicht verfügbar. Google-App → Profilbild → Einstellungen → Sprache & Region → Spracheingabe → Sprachen → „Svenska (Sverige)“ hinzufügen.",
    "bad-grammar": "Die Spracherkennung hatte ein Problem – bitte nochmal versuchen.",
    "no-speech": "Ich habe nichts gehört. Tippe aufs Mikrofon, warte auf den roten Kreis und sprich dann deutlich."
  };

  // hoereZu startet eine Erkennung. cb: { status(text), zwischen(text), fertig(alternativen), fehler(code, text), ende() }
  function hoereZu(cb, lang = "sv-SE") {
    let r;
    try { r = new SR(); } catch (e) { cb.fehler("fehlt", "Spracherkennung ist in diesem Browser nicht verfügbar. Nutze Chrome auf Android."); cb.ende(); return null; }
    r.lang = lang; r.maxAlternatives = 5; r.interimResults = true; r.continuous = false;
    let letzte = [], erledigt = false, fehler = false;
    const fertig = alts => { if (erledigt || !alts.length) return; erledigt = true; cb.fertig(alts); };
    r.onstart = () => cb.status("Ich höre zu … sprich jetzt!");
    r.onaudiostart = () => cb.status("Mikrofon ist an … sprich jetzt!");
    r.onspeechstart = () => cb.status("Ich höre dich …");
    r.onresult = ev => {
      const res = ev.results[ev.results.length - 1];
      letzte = Array.from(res).map(x => x.transcript.trim()).filter(Boolean);
      if (letzte.length) cb.zwischen(letzte[0]);
      if (res.isFinal) fertig(letzte);
    };
    r.onnomatch = () => { fehler = true; cb.fehler("nomatch", "Ich konnte das nicht als Schwedisch erkennen – nochmal versuchen."); };
    r.onerror = ev => {
      if (ev.error === "aborted") return;
      fehler = true;
      cb.fehler(ev.error, SR_FEHLER[ev.error] || ("Fehler bei der Spracherkennung (" + ev.error + ")."));
    };
    r.onend = () => {
      clearTimeout(t);
      if (!erledigt && letzte.length) fertig(letzte);        // manche Android-Versionen liefern kein „final“
      else if (!erledigt && !fehler) cb.fehler("leer", SR_FEHLER["no-speech"]);
      cb.ende();
    };
    const t = setTimeout(() => { try { r.stop(); } catch (e) { } }, 9000);
    // Kurz warten, damit die Sprachausgabe das Audio freigibt (wichtig auf Android)
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    setTimeout(() => {
      try { r.start(); }
      catch (e) { cb.fehler("start", "Die Aufnahme konnte nicht starten – bitte nochmal tippen."); cb.ende(); }
    }, 350);
    return r;
  }

  // --- Sprechen
  function zSprechen(a) {
    const w = WORT[a.wortId];
    app.innerHTML = kopf() + `
      <div class="phase">Sprechen</div>
      <div class="aufgabe">Sprich nach:</div>
      <div class="karte wortkarte" style="padding:20px">
        <div class="wort" style="font-size:1.8rem">${esc(w.sv)}</div>
        <div class="bed klein">${esc(w.de)}</div>
        <div class="play-reihe" style="margin:14px 0 0">${playKnopf(w.sv)}${playKnopf(w.sv, "langsam")}</div>
      </div>
      <button class="mikro" id="mik" aria-label="Aufnehmen">${IC.mikro}</button>
      <div class="erkannt klein" id="erk">Tippe aufs Mikrofon und sprich.</div>
      <button class="btn leise breit" id="skip" style="margin-top:14px">Jetzt nicht sprechen</button>`;
    if (S.einst.auto) setTimeout(() => sprich(w.sv), 300);
    let versuche = 0, aktiv = null;
    const erk = $("#erk"), mik = $("#mik");
    $("#skip").onclick = () => { if (aktiv) try { aktiv.abort(); } catch (e) { } if (versuche && sitzung.art !== "lektion") sitzung.max++; weiter(); };
    mik.onclick = () => {
      if (aktiv) { try { aktiv.stop(); } catch (e) { } return; }   // nochmal tippen = Aufnahme beenden
      mik.classList.add("aktiv"); erk.textContent = "Einen Moment …";
      aktiv = hoereZu({
        status: t => { erk.textContent = t; },
        zwischen: t => { erk.innerHTML = "… <i>" + esc(t) + "</i>"; },
        fertig: alts => {
          versuche++;
          const best = Math.max(...alts.map(t => aehnlich(t, w.sv)));
          if (best >= 0.75) {
            zaehlen(); if (sitzung.art !== "lektion") { sitzung.max++; sitzung.punkte++; }
            feedback(true, LOB[Math.floor(Math.random() * LOB.length)], "Verstanden: <i>" + esc(alts[0]) + "</i>");
          } else {
            erk.innerHTML = "Verstanden: <i>" + esc(alts[0]) + "</i> – hör nochmal hin und versuch es erneut.";
            if (versuche >= 2) $("#skip").textContent = "Weiter";
          }
        },
        fehler: (code, text) => { erk.textContent = text; },
        ende: () => { aktiv = null; mik.classList.remove("aktiv"); }
      });
    };
  }

  // --- Dialog
  function zDialog(a) {
    const d = a.dialog;
    const sprecher = [...new Set(d.zeilen.map(z => z.wer))];
    app.innerHTML = kopf() + `
      <div class="phase">Dialog</div>
      <div class="zeile" style="margin-bottom:14px"><h2 class="wachsen" style="margin:0">${esc(d.titel)}</h2>
        <button class="btn zweit" id="alle">▶ Alles anhören</button></div>
      <div id="zeilen">${d.zeilen.map((z, i) => `
        <div class="dialog-zeile ${sprecher.indexOf(z.wer) % 2 ? "rechts" : ""}" data-z="${i}">
          ${playKnopf(z.sv, "klein-play")}
          <div class="blase"><div class="wer">${esc(z.wer)}</div><div class="sv">${esc(z.sv)}</div><div class="ueb" hidden>${esc(z.de)}</div></div>
        </div>`).join("")}</div>
      <button class="btn leise breit" id="ueb">Übersetzung zeigen</button>
      <button class="btn breit" id="w" style="margin-top:8px">Weiter zu den Fragen</button>`;
    let an = false;
    $("#ueb").onclick = () => { an = !an; app.querySelectorAll(".ueb").forEach(u => u.hidden = !an); $("#ueb").textContent = an ? "Übersetzung ausblenden" : "Übersetzung zeigen"; };
    $("#w").onclick = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); weiter(); };
    $("#alle").onclick = () => {
      if (!("speechSynthesis" in window)) return;
      speechSynthesis.cancel();
      const els = app.querySelectorAll(".dialog-zeile");
      d.zeilen.forEach((z, i) => {
        const u = new SpeechSynthesisUtterance(z.sv);
        u.lang = "sv-SE"; if (svStimme) u.voice = svStimme; u.rate = S.einst.tempo;
        u.onstart = () => { els.forEach(e => e.classList.remove("aktiv")); els[i] && els[i].classList.add("aktiv"); };
        u.onend = () => { if (i === d.zeilen.length - 1) els.forEach(e => e.classList.remove("aktiv")); };
        speechSynthesis.speak(u);
      });
    };
  }

  // ------------------------------------------------------------------ Ende einer Sitzung
  function sitzungEnde() {
    const s = sitzung;
    if (s.art === "lektion") {
      app.innerHTML = kopf() + `
        <div class="karte ergebnis">
          <div class="gross">📝</div>
          <h1>Übungsteil geschafft!</h1>
          <p>Jetzt kommt der Abschlusstest mit 11 Aufgaben.<br>Ab 80 % ist die Lektion bestanden.</p>
        </div>
        <button class="btn breit gelb" id="t">Test starten</button>`;
      verbindeKopf();
      $("#t").onclick = starteAbschlusstest;
      return;
    }
    const proz = s.max ? Math.round(s.punkte / s.max * 100) : 100;

    if (s.art === "stufe") {
      const ok = proz >= BESTANDEN * 100;
      s.fehlerWoerter.forEach(id => { const k = S.karten[id]; if (k) { k.box = 1; k.due = heute(); } });
      if (ok) {
        const alt = S.stufen[s.stufe] || {};
        S.stufen[s.stufe] = { bestanden: true, best: Math.max(proz, alt.best || 0), datum: alt.datum || heute() };
      }
      speichern();
      const st = KURS.stufen.find(x => x.id === s.stufe);
      app.innerHTML = ok ? `
        <div class="karte ergebnis urkunde">
          <div class="klein" style="letter-spacing:.12em;text-transform:uppercase">Grattis!</div>
          <div class="urkunde-stufe">${s.stufe}</div>
          <h1>${esc(st.titel)}</h1>
          <p>Du hast die Stufe ${s.stufe} geschafft – mit <b>${proz} %</b>.</p>
          <p class="klein">Du kannst dich vorstellen, einkaufen, nach dem Weg fragen, über Wetter, Wohnung, Familie und Hobbys sprechen.</p>
          <p class="sv" style="margin:0">Bra jobbat – fortsätt så!</p>
        </div>
        <button class="btn breit gelb" id="e-weiter">Fertig</button>` : `
        <div class="karte ergebnis">
          <div class="gross">💪</div>
          <h1>Fast geschafft</h1>
          <div class="prozent">${proz} %</div>
          <p class="klein">${s.punkte} von ${s.max} richtig</p>
          <p>Für die Stufe ${s.stufe} braucht es 80 %. Die falschen Wörter liegen jetzt wieder vorne im Karteikasten – wiederhole sie und versuch es nochmal.</p>
        </div>
        <button class="btn breit" id="e-weiter">Fertig</button>`;
      $("#e-weiter").onclick = () => { sitzung = null; zeige("heute"); };
      return;
    }

    if (s.art === "abschluss" || s.art === "einstufung") {
      const l = s.lekt;
      const ok = proz >= BESTANDEN * 100;
      const sterne = proz >= 95 ? 3 : proz >= 88 ? 2 : 1;
      if (ok) {
        const alt = S.lektionen[l.id] || {};
        S.lektionen[l.id] = { fertig: true, sterne: Math.max(sterne, alt.sterne || 0), best: Math.max(proz, alt.best || 0), datum: heute(), getestet: s.art === "einstufung" || alt.getestet };
        l.woerter.forEach(w => {
          if (S.karten[w.id]) return;
          const fehler = s.fehlerWoerter.has(w.id);
          const box = s.art === "einstufung" && !fehler ? 3 : 1;
          S.karten[w.id] = { box, due: fehler ? heute() : heute(INTERVALLE[box]), richtig: 0, falsch: fehler ? 1 : 0 };
        });
        speichern();
      }
      app.innerHTML = `
        <div class="karte ergebnis">
          ${ok ? `<div class="gross-sterne">${sterneHtml(sterne)}</div><h1>${proz >= 95 ? "Fantastiskt!" : "Bra jobbat!"}</h1>`
               : `<div class="gross" style="font-size:2.6rem">💪</div><h1>Fast geschafft</h1>`}
          <div class="prozent">${proz} %</div>
          <p class="klein">${s.punkte} von ${s.max} richtig</p>
          <p>${ok ? `Lektion ${l.nr} ist geschafft. Die Wörter sind jetzt in deinem Wiederholungskasten.`
                  : (s.art === "einstufung" ? "Für die Einstufung braucht es 80 %. Mach die Lektion einfach ganz – das geht schnell." : "Für 80 % fehlt noch ein bisschen. Übe die Lektion nochmal – beim zweiten Mal sitzt es.")}</p>
        </div>
        <div class="btn-reihe">
          ${ok ? `<button class="btn gelb" id="e-weiter">Weiter</button>` : `<button class="btn gelb" id="e-nochmal">${s.art === "einstufung" ? "Lektion starten" : "Nochmal üben"}</button><button class="btn zweit" id="e-weiter">Später</button>`}
        </div>`;
      const n = $("#e-nochmal"); if (n) n.onclick = () => starteLektion(l);
      $("#e-weiter").onclick = () => { sitzung = null; zeige(ok ? "heute" : "lektion", l.id); };
      return;
    }

    // Wiederholung
    app.innerHTML = `
      <div class="karte ergebnis">
        <div class="gross" style="font-size:2.6rem">${proz >= 80 ? "🌟" : "👍"}</div>
        <h1>${s.art === "wdh" ? "Wiederholung fertig!" : s.art === "trainer" ? "Training fertig!" : "Bra övat!"}</h1>
        <div class="prozent">${proz} %</div>
        <p class="klein">${s.punkte} von ${s.max} Antworten richtig</p>
        <p>${s.art === "wdh" ? "Gewusste Wörter rücken einen Kasten weiter und kommen seltener. Falsche fangen wieder vorne an." : s.art === "trainer" ? "Falsche Wörter liegen jetzt wieder in Kasten 1 und kommen bei der nächsten Wiederholung dran." : ""}</p>
      </div>
      <button class="btn breit" id="e-weiter">Fertig</button>`;
    $("#e-weiter").onclick = () => {
      const art = s.art, z = (s.zurueck || "").split(":"); sitzung = null;
      if (art === "ueb") zeige(z[0], z[1]); else zeige(art === "trainer" ? "wiederholen" : "heute");
    };
  }

  // ------------------------------------------------------------------ Seite: Vokabeln (Ordförråd)
  const MODI = {
    karte: ["Karteikarten", "Umdrehen und selbst bewerten"],
    auswahl: ["Auswählen", "Aus vier Antworten wählen"],
    tippen: ["Eintippen", "Ins Schwedische schreiben"],
    formen: ["Formen", "en/ett, bestimmte Form, Mehrzahl"]
  };

  function trainerWoerter(t) {
    let ls = LEKTIONEN.filter(l => !l.bald && (t.stufe === "alle" || l.stufe === t.stufe));
    if (t.themen.length) ls = ls.filter(l => t.themen.includes(l.id));
    let w = [];
    ls.forEach(l => { w = w.concat(l.woerter); });
    if (t.quelle === "gelernt") w = w.filter(x => S.karten[x.id]);
    if (t.quelle === "problem") w = w.filter(x => S.karten[x.id] && S.karten[x.id].falsch > 0);
    if (t.modus === "formen") w = w.filter(x => x.art);
    return w;
  }

  function boxPunkte(id) {
    const k = S.karten[id];
    return `<span class="punkte" title="${k ? "Kasten " + k.box : "noch nicht gelernt"}">${[1, 2, 3, 4, 5].map(i => `<i class="${k && i <= k.box ? "an" : ""}"></i>`).join("")}</span>`;
  }

  function seiteVokabeln() {
    const f = faellige().length, g = gelernte().length;
    const morgen = Object.keys(S.karten).filter(id => S.karten[id].due === heute(1)).length;
    const t = S.einst.trainer;
    const alleWoerter = LEKTIONEN.filter(l => !l.bald).reduce((n, l) => n + l.woerter.length, 0);
    const stufenMit = KURS.stufen.filter(st => LEKTIONEN.some(l => l.stufe === st.id && !l.bald));
    if (t.stufe !== "alle" && !stufenMit.some(st => st.id === t.stufe)) t.stufe = stufenMit[0].id;
    const lekts = LEKTIONEN.filter(l => !l.bald && (t.stufe === "alle" || l.stufe === t.stufe));
    t.themen = t.themen.filter(id => lekts.some(l => l.id === id));
    const verfuegbar = trainerWoerter(t).length;
    const anzahl = t.anzahl && t.anzahl < verfuegbar ? t.anzahl : verfuegbar;
    const seg = (name, werte) => `<div class="segment" data-tseg="${name}">${werte.map(([v, txt]) => `<button data-v="${v}" class="${String(t[name]) === String(v) ? "an" : ""}">${txt}</button>`).join("")}</div>`;

    app.innerHTML = `
      <h1>Vokabeln</h1>
      <p class="klein">Ordförråd – dein Wortschatz: <b>${g}</b> von ${alleWoerter} Wörtern im Karteikasten. Mit jeder neuen Lektion und Stufe wächst er mit.</p>

      <div class="sektion-titel">Wiederholung nach Plan</div>
      <div class="karte akzent">
        ${!g ? `<h3>Noch leer</h3><p class="klein" style="margin:0">Schließ eine Lektion ab oder trainiere unten – dann kommen die Wörter in den Karteikasten.</p>`
          : f ? `<h2>${f} ${f === 1 ? "Wort" : "Wörter"} fällig</h2><p class="klein">Der Karteikasten bringt jedes Wort zurück, kurz bevor du es vergisst: nach 1, 3, 7, 14 und 30 Tagen.</p><button class="btn breit" id="w-start">Wiederholung starten</button>`
          : `<h3>Heute alles erledigt ✓</h3><p class="klein" style="margin:0">Morgen ${morgen ? `kommen ${morgen} Wörter` : "ist noch nichts geplant"}.</p>`}
      </div>

      <div class="sektion-titel">Vokabeltrainer</div>
      <div class="karte">
        <div class="t-feld"><div class="t-label">Übungsart</div>
          <div class="modus-raster">${Object.entries(MODI).map(([k, [titel, sub]]) => `<button class="modus ${t.modus === k ? "an" : ""}" data-modus="${k}"><b>${titel}</b><span>${sub}</span></button>`).join("")}</div>
        </div>
        <div class="t-feld"><div class="t-label">Stufe</div>${seg("stufe", stufenMit.map(st => [st.id, st.id]).concat(stufenMit.length > 1 ? [["alle", "alle"]] : []))}</div>
        <div class="t-feld"><div class="t-label">Themen <span class="klein">${t.themen.length ? `(${t.themen.length} gewählt)` : "(alle)"}</span></div>
          <div class="liste-woerter">${lekts.map(l => `<button class="chip thema ${t.themen.includes(l.id) ? "an" : ""}" data-thema="${l.id}">${l.nr}. ${esc(l.titel)}</button>`).join("")}</div>
        </div>
        <div class="t-feld"><div class="t-label">Wörter</div>${seg("quelle", [["gelernt", "gelernte"], ["alle", "alle"], ["problem", "Problemwörter"]])}</div>
        ${t.modus === "karte" || t.modus === "auswahl" ? `<div class="t-feld"><div class="t-label">Richtung</div>${seg("richtung", [["sv-de", "SV → DE"], ["de-sv", "DE → SV"], ["mix", "gemischt"]])}</div>` : ""}
        <div class="t-feld"><div class="t-label">Anzahl</div>${seg("anzahl", [[10, "10"], [20, "20"], [0, "alle"]])}</div>
        <button class="btn breit gelb" id="t-start" ${verfuegbar ? "" : "disabled"}>${verfuegbar ? `Training starten · ${anzahl} ${anzahl === 1 ? "Wort" : "Wörter"}` : "Keine passenden Wörter"}</button>
        ${!verfuegbar && t.quelle === "gelernt" ? `<p class="klein" style="margin:8px 0 0;text-align:center">Tipp: Stell „Wörter“ auf „alle“, um auch noch nicht gelernte Wörter zu üben.</p>` : ""}
        ${!verfuegbar && t.quelle === "problem" ? `<p class="klein" style="margin:8px 0 0;text-align:center">Keine Problemwörter – sehr gut!</p>` : ""}
        <p class="klein" style="margin:12px 0 0">Neue Wörter, die du hier übst, kommen automatisch in den Karteikasten. Falsch beantwortete Wörter rutschen zurück in Kasten 1.</p>
      </div>

      <div class="sektion-titel">Nachschlagen</div>
      <button class="lektion" data-nav="wortliste">
        <span class="nr">Aa</span>
        <span class="wachsen"><span class="titel">Wortliste</span><br><span class="klein">Alle ${alleWoerter} Wörter mit Formen und Aussprache</span></span>
        <span class="klein">→</span>
      </button>
    `;
    const st = $("#w-start"); if (st) st.onclick = () => starteWiederholung(false);
    app.querySelectorAll("[data-tseg]").forEach(sg => sg.querySelectorAll("button").forEach(b => b.onclick = () => {
      const k = sg.dataset.tseg; t[k] = k === "anzahl" ? parseInt(b.dataset.v, 10) : b.dataset.v;
      speichern(); seiteVokabeln();
    }));
    app.querySelectorAll("[data-modus]").forEach(b => b.onclick = () => { t.modus = b.dataset.modus; speichern(); seiteVokabeln(); });
    app.querySelectorAll("[data-thema]").forEach(b => b.onclick = () => {
      const id = b.dataset.thema;
      t.themen = t.themen.includes(id) ? t.themen.filter(x => x !== id) : t.themen.concat(id);
      speichern(); seiteVokabeln();
    });
    $("#t-start").onclick = starteTrainer;
  }

  // ------------------------------------------------------------------ Seite: Wortliste
  let wlSuche = "", wlThema = "";
  function seiteWortliste() {
    const lekts = LEKTIONEN.filter(l => !l.bald);
    app.innerHTML = `
      <button class="btn leise" data-nav="wiederholen">← Vokabeln</button>
      <h1>Wortliste</h1>
      <input class="eingabe" id="wl-suche" placeholder="Suchen – Schwedisch oder Deutsch" value="${esc(wlSuche)}" autocomplete="off" spellcheck="false">
      <div class="liste-woerter" style="margin:10px 0 6px">
        <button class="chip thema ${wlThema ? "" : "an"}" data-wl="">alle</button>
        ${lekts.map(l => `<button class="chip thema ${wlThema === l.id ? "an" : ""}" data-wl="${l.id}">${l.nr}. ${esc(l.titel)}</button>`).join("")}
      </div>
      <div id="wl-liste"></div>`;
    const liste = () => {
      const q = normal(wlSuche), qo = ohneZeichen(wlSuche);
      let h = "";
      lekts.filter(l => !wlThema || l.id === wlThema).forEach(l => {
        const ws = l.woerter.filter(w => !q || normal(w.sv).includes(q) || ohneZeichen(w.sv).includes(qo) || normal(w.de).includes(q));
        if (!ws.length) return;
        h += `<div class="sektion-titel">${l.nr}. ${esc(l.titel)}</div><div class="karte" style="padding:4px 14px">`;
        ws.forEach(w => {
          h += `<details class="wl-eintrag"><summary>
                  <span class="wachsen"><span class="sv">${esc(mitArtikel(w))}</span><br><span class="klein">${esc(w.de)}</span></span>
                  ${boxPunkte(w.id)}
                </summary>
                <div class="wl-details">
                  ${w.art ? `<div class="formen" style="justify-content:flex-start;margin:0 0 8px"><span>bestimmt: <b>${esc(w.best)}</b></span>${w.pl ? `<span>Mehrzahl: <b>${esc(w.pl)}</b></span>` : ""}</div>` : ""}
                  ${w.bsp ? `<div><span class="sv">${esc(w.bsp)}</span> <span class="klein">– ${esc(w.bspDe)}</span></div>` : ""}
                  ${w.tipp ? `<div class="tipp" style="margin-top:8px">💡 ${esc(w.tipp)}</div>` : ""}
                  <div class="btn-reihe" style="margin-top:10px"><button class="btn zweit" data-sprich="${esc(mitArtikel(w))}">▶ Anhören</button><button class="btn zweit langsam" data-sprich="${esc(mitArtikel(w))}">▶ langsam</button></div>
                </div></details>`;
        });
        h += `</div>`;
      });
      $("#wl-liste").innerHTML = h || `<div class="karte leer-zustand"><p class="klein" style="margin:0">Nichts gefunden.</p></div>`;
    };
    liste();
    $("#wl-suche").oninput = e => { wlSuche = e.target.value; liste(); };
    app.querySelectorAll("[data-wl]").forEach(b => b.onclick = () => { wlThema = b.dataset.wl; seiteWortliste(); });
  }

  // ------------------------------------------------------------------ Bereich: Üben (Öva)
  // Alle Inhalte kommen aus den freigeschalteten Lektionen – der Bereich wächst mit dem Kurs.
  const GLOSSAR = KURS.glossar || {};
  const LEX = {};
  LEKTIONEN.forEach(l => (l.woerter || []).forEach(w => [w.sv, w.best, w.pl].filter(Boolean).forEach(f => {
    const t = normal(f).split(" ");
    if (t.length === 1) { if (!LEX[t[0]]) LEX[t[0]] = w; }
    else if (t.length === 2 && ["jag", "det", "till", "på"].includes(t[0]) && !LEX[t[1]]) LEX[t[1]] = w;
  })));
  function nachschlagen(tok) {
    const t = normal(tok);
    if (!t) return null;
    if (LEX[t]) { const w = LEX[t]; return { sv: mitArtikel(w), de: w.de, form: t !== normal(w.sv) ? t : "" }; }
    if (GLOSSAR[t]) return { sv: t, de: GLOSSAR[t] };
    return null;
  }

  // nur abgeschlossene Lektionen – geübt wird, was schon gelernt wurde
  const freieLektionen = () => LEKTIONEN.filter(l => !l.bald && S.lektionen[l.id] && S.lektionen[l.id].fertig);
  const freieWoerter = () => freieLektionen().reduce((a, l) => a.concat(l.woerter), []);
  function freieSaetze() {
    const out = [];
    freieLektionen().forEach(l => {
      l.dialog.zeilen.forEach(z => out.push({ sv: z.sv, de: z.de, lekt: l.id }));
      l.woerter.forEach(w => { if (w.bsp) out.push({ sv: w.bsp, de: w.bspDe, lekt: l.id }); });
    });
    return out;
  }
  const wortzahl = s => normal(s).split(" ").length;
  const einSatz = s => (s.trim().match(/[.!?]/g) || []).length <= 1;
  function satzbauPool() {
    const out = [];
    freieLektionen().forEach(l => {
      const vok = l.woerter.map(w => w.sv).filter(x => !x.includes(" "));
      const extra = sv => { const drin = normal(sv).split(" "); const c = vok.filter(v => !drin.includes(normal(v))); return c.length ? [c[Math.floor(Math.random() * c.length)]] : []; };
      l.satzbau.forEach(s => out.push({ sv: s.sv, de: s.de, extra: s.extra || [] }));
      l.dialog.zeilen.concat(l.woerter.filter(w => w.bsp).map(w => ({ sv: w.bsp, de: w.bspDe })))
        .filter(z => einSatz(z.sv) && wortzahl(z.sv) >= 3 && wortzahl(z.sv) <= 8)
        .forEach(z => { const sv = z.sv.replace(/[.,!?]/g, "").trim(); out.push({ sv, de: z.de.replace(/[.!]$/, ""), extra: extra(sv) }); });
    });
    const gesehen = new Set();
    return out.filter(x => { const k = normal(x.sv); if (gesehen.has(k)) return false; gesehen.add(k); return true; });
  }
  function lautBeispiele(laut, n) {
    if (!laut.muster) return [];
    const re = new RegExp(laut.muster, "i");
    const gesehen = new Set();
    return freieWoerter().filter(w => re.test(w.sv) && !gesehen.has(w.sv) && gesehen.add(w.sv))
      .sort((a, b) => wortzahl(a.sv) - wortzahl(b.sv)).slice(0, n || 99);
  }

  function starteUeb(titel, schritte, zurueck) {
    if (!schritte.length) return;
    sitzung = { art: "ueb", titel, zurueck: zurueck || "ueben", schritte, i: 0, punkte: 0, max: 0 };
    zeige("uebung"); schritt();
  }
  function sprechOderHoeren(w) { return SR ? { typ: "sprechen", wortId: w.id } : hoerenAusWort(w); }
  function hoersatzAufgabe(z, pool) {
    const andere = mischen(pool.filter(x => x.de !== z.de)).slice(0, 3);
    const opts = mischen([z].concat(andere));
    return { typ: "hoersatz", sv: z.sv, de: z.de, optionen: opts.map(o => o.de), richtig: opts.indexOf(z), loesung: z.de };
  }

  // --- Übersicht
  function seiteUeben() {
    const fl = freieLektionen(), alle = LEKTIONEN.filter(l => !l.bald);
    const gr = fl.reduce((n, l) => n + l.grammatik.uebungen.length, 0);
    const bereiche = [
      ["ueb-aussprache", "🗣️", "Aussprache", `${KURS.laute.length} Laute · Hören & Nachsprechen`],
      ["ueb-grammatik", "💡", "Grammatik", `${fl.length} ${fl.length === 1 ? "Thema" : "Themen"} · ${gr} Übungen`],
      ["ueb-saetze", "🧩", "Sätze bauen", `${satzbauPool().length} Sätze`],
      ["ueb-hoeren", "👂", "Hören & Diktat", `${freieSaetze().length} Sätze`],
      ["ueb-dialoge", "💬", "Dialoge lesen", `${fl.length} ${fl.length === 1 ? "Dialog" : "Dialoge"} · Wörter antippen`],
      ["ueb-kultur", "🇸🇪", "Kultur", `${fl.length} Kärtchen`]
    ];
    app.innerHTML = `
      <h1>Üben</h1>
      <p class="klein">Öva – gezielt trainieren. Hier ist alles aus deinen abgeschlossenen Lektionen (${fl.length} von ${alle.length}). Mit jeder geschafften Lektion kommt mehr dazu.</p>
      ${!fl.length ? `<div class="karte leer-zustand"><div class="gross">🧩</div><h2>Noch nichts zu üben</h2><p class="klein">Schließ deine erste Lektion ab – dann findest du hier Aussprache, Grammatik, Sätze, Hören, Dialoge und Kultur daraus.</p><button class="btn" data-nav="kurs">Zum Kurs</button></div>` : bereiche.map(([z, ic, t, sub]) => `<button class="lektion" data-nav="${z}">
          <span class="nr ic">${ic}</span>
          <span class="wachsen"><span class="titel">${t}</span><br><span class="klein">${sub}</span></span>
          <span class="klein">→</span>
        </button>`).join("")}
    `;
  }
  const zurueck = (ziel = "ueben", text = "Üben") => `<button class="btn leise" data-nav="${ziel}">← ${text}</button>`;

  // --- Aussprache
  function seiteUebAussprache() {
    const W = freieWoerter();
    app.innerHTML = `${zurueck()}
      <h1>Aussprache</h1>
      <p class="klein">Uttal – hören, nachsprechen, Laute verstehen.</p>
      <div class="karte">
        ${SR ? `<button class="btn breit" id="a-sprechen">🎤 Nachsprechen · 8 Wörter</button>` : `<div class="hinweis" style="margin:0 0 10px">Spracherkennung ist auf diesem Gerät nicht verfügbar – Nachsprechen geht am besten in Chrome auf Android.</div>`}
        <button class="btn breit zweit" id="a-hoeren" style="margin-top:10px">👂 Welches Wort hörst du? · 10 Wörter</button>
      </div>
      <div class="sektion-titel">Lautguide</div>
      <div class="karte" style="padding:4px 14px">
        ${KURS.laute.map(l => { const bsp = lautBeispiele(l, 8); return `
          <details class="wl-eintrag"><summary>
            <span class="laut-zeichen">${esc(l.zeichen)}</span>
            <span class="wachsen"><b>${esc(l.titel)}</b>${bsp.length ? `<br><span class="klein">${bsp.length} Beispiel${bsp.length === 1 ? "" : "e"} aus deinen Lektionen</span>` : ""}</span>
          </summary>
          <div class="wl-details">
            <p>${esc(l.text)}</p>
            ${bsp.length ? `<div class="liste-woerter">${bsp.map(w => `<button class="chip thema" data-sprich="${esc(w.sv)}">▶ ${esc(w.sv)}</button>`).join("")}</div>
              <button class="btn zweit breit" data-laut="${l.id}" style="margin-top:12px">Diesen Laut üben</button>` : ""}
          </div></details>`; }).join("")}
      </div>`;
    const sp = $("#a-sprechen"); if (sp) sp.onclick = () => starteUeb("Nachsprechen", zufall(W.filter(w => w.sv.length > 2), 8).map(w => ({ typ: "sprechen", wortId: w.id })), "ueb-aussprache");
    $("#a-hoeren").onclick = () => starteUeb("Hörtraining", zufall(W, 10).map(hoerenAusWort), "ueb-aussprache");
    app.querySelectorAll("[data-laut]").forEach(b => b.onclick = () => {
      const l = KURS.laute.find(x => x.id === b.dataset.laut);
      const bsp = zufall(lautBeispiele(l), 6);
      starteUeb("Laut „" + l.zeichen + "“", bsp.map(sprechOderHoeren).concat(zufall(bsp, 3).map(hoerenAusWort)), "ueb-aussprache");
    });
  }

  // --- Grammatik
  function seiteUebGrammatik() {
    const fl = freieLektionen();
    app.innerHTML = `${zurueck()}
      <h1>Grammatik</h1>
      <p class="klein">Alle Regeln aus deinen Lektionen zum Nachlesen und Üben.</p>
      <button class="btn breit gelb" id="g-mix">Gemischtes Training · 10 Aufgaben</button>
      <div class="sektion-titel">Themen</div>
      <div class="karte" style="padding:4px 14px">
        ${fl.map(l => `<details class="wl-eintrag"><summary>
            <span class="nr-klein">${l.nr}</span>
            <span class="wachsen"><b>${esc(l.grammatik.titel)}</b><br><span class="klein">${esc(l.titel)} · ${l.grammatik.uebungen.length} Übungen</span></span>
          </summary>
          <div class="wl-details"><div class="info-text">${esc(l.grammatik.text)}</div>
            <button class="btn zweit breit" data-gr="${l.id}" style="margin-top:12px">Dieses Thema üben</button></div>
        </details>`).join("")}
      </div>`;
    $("#g-mix").onclick = () => {
      const alle = fl.reduce((a, l) => a.concat(l.grammatik.uebungen), []);
      starteUeb("Grammatik", zufall(alle, 10).map(grammatikMc), "ueb-grammatik");
    };
    app.querySelectorAll("[data-gr]").forEach(b => b.onclick = () => {
      const l = LEKTIONEN.find(x => x.id === b.dataset.gr);
      starteUeb("Grammatik " + l.nr, mischen(l.grammatik.uebungen).map(grammatikMc), "ueb-grammatik");
    });
  }

  // --- Sätze bauen
  function seiteUebSaetze() {
    const pool = satzbauPool();
    app.innerHTML = `${zurueck()}
      <h1>Sätze bauen</h1>
      <p class="klein">Bring die Wörter in die richtige Reihenfolge. Achte auf das Verb an Position 2! Ein Wort ist immer zu viel.</p>
      <div class="karte">
        <h3>${pool.length} Sätze aus deinen Lektionen</h3>
        <p class="klein">Aus den Übungen, Beispielsätzen und Dialogen.</p>
        <button class="btn breit gelb" id="s-start">Los geht's · 8 Sätze</button>
      </div>`;
    $("#s-start").onclick = () => starteUeb("Sätze bauen", zufall(pool, 8).map(s => ({ typ: "satzbau", sv: s.sv, de: s.de, extra: s.extra })), "ueb-saetze");
  }

  // --- Hören & Diktat
  function seiteUebHoeren() {
    const pool = freieSaetze();
    const kurz = pool.filter(z => wortzahl(z.sv) <= 7);
    app.innerHTML = `${zurueck()}
      <h1>Hören & Diktat</h1>
      <p class="klein">Ganze Sätze verstehen – erst wählen, dann selbst schreiben.</p>
      <div class="karte">
        <h3>👂 Hörverständnis</h3>
        <p class="klein">Du hörst einen Satz und wählst die passende Übersetzung.</p>
        <button class="btn breit" id="h-hv">Starten · 8 Sätze</button>
      </div>
      <div class="karte">
        <h3>✍️ Diktat</h3>
        <p class="klein">Du hörst einen kurzen Satz und schreibst ihn auf Schwedisch. Groß-/Kleinschreibung und Satzzeichen sind egal.</p>
        <button class="btn breit" id="h-dk">Starten · 6 Sätze</button>
      </div>
      ${"speechSynthesis" in window ? "" : `<div class="hinweis">Ohne Sprachausgabe funktioniert dieser Bereich leider nicht.</div>`}`;
    $("#h-hv").onclick = () => starteUeb("Hörverständnis", zufall(pool, 8).map(z => hoersatzAufgabe(z, pool)), "ueb-hoeren");
    $("#h-dk").onclick = () => starteUeb("Diktat", zufall(kurz, 6).map(z => ({ typ: "diktat", sv: z.sv, de: z.de })), "ueb-hoeren");
  }

  // --- Dialoge
  function seiteUebDialoge() {
    app.innerHTML = `${zurueck()}
      <h1>Dialoge lesen</h1>
      <p class="klein">Lesen, anhören, und jedes Wort antippen für die Übersetzung.</p>
      ${freieLektionen().map(l => `<button class="lektion" data-dialog="${l.id}">
          <span class="nr">${l.nr}</span>
          <span class="wachsen"><span class="titel">${esc(l.dialog.titel)}</span><br><span class="klein">${esc(l.titel)} · ${l.dialog.zeilen.length} Zeilen</span></span>
          <span class="klein">→</span>
        </button>`).join("")}`;
    app.querySelectorAll("[data-dialog]").forEach(b => b.onclick = () => zeige("dialog", b.dataset.dialog));
  }

  function tippbar(text) {
    return text.split(/(\s+)/).map(t => {
      if (/^\s+$/.test(t)) return t;
      const m = t.match(/^([„"(]*)(.*?)([.,!?…:;)"“]*)$/);
      return `${esc(m[1])}<span class="tw" data-tw="${esc(m[2])}">${esc(m[2])}</span>${esc(m[3])}`;
    }).join("");
  }

  function seiteDialog(id) {
    const l = LEKTIONEN.find(x => x.id === id);
    if (!l) return zeige("ueb-dialoge");
    const d = l.dialog;
    const sprecher = [...new Set(d.zeilen.map(z => z.wer))];
    app.innerHTML = `${zurueck("ueb-dialoge", "Dialoge")}
      <div class="klein">Lektion ${l.nr} · ${esc(l.titel)}</div>
      <div class="zeile" style="margin:4px 0 6px"><h1 class="wachsen" style="margin:0">${esc(d.titel)}</h1>
        <button class="btn zweit" id="alle">▶ Alles</button></div>
      <p class="klein">Tippe auf ein Wort für die Übersetzung.</p>
      <div id="zeilen">${d.zeilen.map((z, i) => `
        <div class="dialog-zeile ${sprecher.indexOf(z.wer) % 2 ? "rechts" : ""}">
          ${playKnopf(z.sv, "klein-play")}
          <div class="blase"><div class="wer">${esc(z.wer)}</div><div class="sv tippsatz">${tippbar(z.sv)}</div><div class="ueb" hidden>${esc(z.de)}</div></div>
        </div>`).join("")}</div>
      <div class="btn-reihe">
        <button class="btn zweit" id="ueb">Übersetzung zeigen</button>
        <button class="btn" id="fragen">Fragen beantworten</button>
      </div>
      <div style="height:130px"></div>
      <div id="glosse" class="glosse" hidden></div>`;
    let an = false;
    $("#ueb").onclick = () => { an = !an; app.querySelectorAll(".ueb").forEach(u => u.hidden = !an); $("#ueb").textContent = an ? "Übersetzung ausblenden" : "Übersetzung zeigen"; };
    $("#fragen").onclick = () => starteUeb("Dialog " + l.nr, d.fragen.map(dialogFrage), "dialog:" + l.id);
    $("#alle").onclick = () => {
      if (!("speechSynthesis" in window)) return;
      speechSynthesis.cancel();
      const els = app.querySelectorAll(".dialog-zeile");
      d.zeilen.forEach((z, i) => {
        const u = new SpeechSynthesisUtterance(z.sv);
        u.lang = "sv-SE"; if (svStimme) u.voice = svStimme; u.rate = S.einst.tempo;
        u.onstart = () => { els.forEach(e => e.classList.remove("aktiv")); els[i] && els[i].classList.add("aktiv"); };
        u.onend = () => { if (i === d.zeilen.length - 1) els.forEach(e => e.classList.remove("aktiv")); };
        speechSynthesis.speak(u);
      });
    };
    verbindeTippwoerter();
  }

  document.addEventListener("click", e => {
    const g = $("#glosse");
    if (g && !g.hidden && !e.target.closest("#glosse") && !e.target.closest(".tw")) {
      g.hidden = true; app.querySelectorAll(".tw.an").forEach(x => x.classList.remove("an"));
    }
  });
  function verbindeTippwoerter() {
    const g = $("#glosse");
    app.querySelectorAll(".tw").forEach(s => s.onclick = e => {
      e.stopPropagation();
      app.querySelectorAll(".tw.an").forEach(x => x.classList.remove("an"));
      s.classList.add("an");
      const tok = s.dataset.tw, r = nachschlagen(tok);
      g.innerHTML = `<div class="zeile"><div class="wachsen">
          <div class="sv" style="font-size:1.15rem">${esc(tok)}</div>
          <div>${r ? `${r.form || normal(r.sv) !== normal(tok) ? `<span class="klein">${esc(r.sv)} · </span>` : ""}${esc(r.de)}` : '<span class="klein">Noch nicht im Wörterbuch</span>'}</div>
        </div>${playKnopf(tok, "klein-play")}<button class="schliessen" id="g-zu" aria-label="Schließen">×</button></div>`;
      g.hidden = false;
      sprich(tok);
      $("#g-zu").onclick = () => { g.hidden = true; s.classList.remove("an"); };
    });
  }

  // --- Kultur
  function seiteUebKultur() {
    app.innerHTML = `${zurueck()}
      <h1>Kultur</h1>
      <p class="klein">Kleine Einblicke in den schwedischen Alltag – zu jeder Lektion eins.</p>
      ${freieLektionen().map(l => `<div class="karte akzent">
          <div class="klein">Lektion ${l.nr} · ${esc(l.titel)}</div>
          <h3>${esc(l.kultur.titel)}</h3>
          <p style="margin:0">${esc(l.kultur.text)}</p>
        </div>`).join("")}`;
  }

  // --- Aufgabe: Satz hören, Übersetzung wählen
  function zHoersatz(a) {
    app.innerHTML = kopf() + `
      <div class="phase">Hörverständnis</div>
      <div class="aufgabe">Was bedeutet der Satz?</div>
      <div class="play-reihe">${playKnopf(a.sv)}${playKnopf(a.sv, "langsam")}</div>
      <div class="optionen">${a.optionen.map((o, i) => `<button class="option" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
    setTimeout(() => sprich(a.sv), 300);
    app.querySelectorAll(".option").forEach(b => b.onclick = () => {
      const ok = +b.dataset.i === a.richtig;
      app.querySelectorAll(".option").forEach(x => { x.disabled = true; });
      b.classList.add(ok ? "richtig" : "falsch");
      app.querySelectorAll(".option")[a.richtig].classList.add("richtig");
      auswerten(a, ok, a.de, `<span class="sv">${esc(a.sv)}</span>`);
      if (!ok) $(".feedback .text").innerHTML += `<br><span class="sv">${esc(a.sv)}</span>`;
    });
  }

  // --- Aufgabe: Diktat
  function zDiktat(a) {
    app.innerHTML = kopf() + `
      <div class="phase">Diktat</div>
      <div class="aufgabe">Schreib auf, was du hörst.</div>
      <div class="play-reihe">${playKnopf(a.sv)}${playKnopf(a.sv, "langsam")}</div>
      <textarea class="eingabe" id="ein" rows="2" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" lang="sv" placeholder="Schwedisch …"></textarea>
      <div class="sonderzeichen"><button data-z="å">å</button><button data-z="ä">ä</button><button data-z="ö">ö</button></div>
      <button class="btn breit" id="pruef" style="margin-top:16px">Prüfen</button>
      <button class="btn leise breit" id="weiss" style="margin-top:4px">Lösung zeigen</button>`;
    setTimeout(() => sprich(a.sv), 300);
    const ein = $("#ein");
    app.querySelectorAll("[data-z]").forEach(b => b.onclick = () => {
      const p = ein.selectionStart ?? ein.value.length;
      ein.value = ein.value.slice(0, p) + b.dataset.z + ein.value.slice(ein.selectionEnd ?? p);
      ein.focus(); ein.setSelectionRange(p + 1, p + 1);
    });
    const pruefen = aufgeben => {
      const v = ein.value;
      if (!aufgeben && !v.trim()) { ein.focus(); return; }
      ein.disabled = true; $("#pruef").disabled = true; $("#weiss").disabled = true;
      let ok = false, hinweis = "";
      if (!aufgeben) {
        if (normal(v) === normal(a.sv)) ok = true;
        else if (ohneZeichen(v) === ohneZeichen(a.sv)) { ok = true; hinweis = "Achte auf å, ä, ö: <b>" + esc(a.sv) + "</b>"; }
      }
      // Wort-für-Wort-Vergleich zeigen
      const soll = normal(a.sv).split(" "), ist = normal(v).split(" ");
      const markiert = a.sv.split(" ").map((t, i) => (ist[i] && (ist[i] === soll[i] || ohneZeichen(ist[i]) === ohneZeichen(soll[i]))) ? esc(t) : `<u>${esc(t)}</u>`).join(" ");
      if (ok) auswerten(a, true, a.sv, (hinweis || `<span class="sv">${esc(a.sv)}</span>`) + `<br><span class="klein">${esc(a.de)}</span>`);
      else {
        auswerten(a, false, a.sv);
        $(".feedback .text").innerHTML = `Richtig: <b class="diktat">${markiert}</b><br><span class="klein">${esc(a.de)}</span>`;
      }
    };
    $("#pruef").onclick = () => pruefen(false);
    $("#weiss").onclick = () => pruefen(true);
  }

  // ------------------------------------------------------------------ Seite: Statistik
  function seiteStatistik() {
    const ids = gelernte();
    const boxen = [1, 2, 3, 4, 5].map(b => ids.filter(id => S.karten[id].box === b).length);
    const maxB = Math.max(1, ...boxen);
    const problem = ids.map(id => ({ w: WORT[id], k: S.karten[id] }))
      .filter(x => x.k.falsch > 0)
      .sort((a, b) => (b.k.falsch - b.k.richtig) - (a.k.falsch - a.k.richtig))
      .slice(0, 8);
    // letzte 7 Tage
    const tage = [];
    for (let i = 6; i >= 0; i--) tage.push({ d: heute(-i), n: S.tage[heute(-i)] || 0 });
    const maxT = Math.max(S.einst.ziel, ...tage.map(t => t.n));
    const wt = ["Sö", "Må", "Ti", "On", "To", "Fr", "Lö"];
    const fertig = LEKTIONEN.filter(l => S.lektionen[l.id] && S.lektionen[l.id].fertig);
    const a1 = LEKTIONEN.filter(l => l.stufe === "A1"), a1f = a1.filter(l => S.lektionen[l.id] && S.lektionen[l.id].fertig).length;

    app.innerHTML = `
      <h1>Framsteg</h1>
      <p class="klein">Dein Fortschritt im Überblick.</p>
      <div class="kennzahlen">
        <div class="kennzahl"><b>${serie()}</b><span>Tage in Folge</span></div>
        <div class="kennzahl"><b>${ids.length}</b><span>Wörter</span></div>
        <div class="kennzahl"><b>${boxen[4]}</b><span>sicher</span></div>
      </div>

      <div class="karte">
        <h3>Stufe A1 ${stufeBestanden("A1") ? "🏅" : ""}</h3>
        <div class="klein">${a1f} von ${a1.length} Lektionen</div>
        <div class="ziel-balken"><div style="width:${Math.round(a1f / a1.length * 100)}%"></div></div>
      </div>

      <div class="karte">
        <h3>Letzte 7 Tage</h3>
        <div class="kasten-reihe tage" style="grid-template-columns:repeat(7,1fr)">
          ${tage.map(t => `<div class="kasten"><b>${t.n || ""}</b><div class="saeule" style="height:${Math.round(t.n / maxT * 80)}%;${t.n >= S.einst.ziel ? "background:var(--gelb)" : ""}"></div><span>${wt[new Date(t.d + "T12:00").getDay()]}</span></div>`).join("")}
        </div>
      </div>

      <div class="karte">
        <h3>Karteikasten</h3>
        <p class="klein">Je weiter rechts, desto sicherer sitzt das Wort.</p>
        <div class="kasten-reihe">
          ${boxen.map((n, i) => `<div class="kasten"><b>${n}</b><div class="saeule" style="height:${Math.round(n / maxB * 80)}%"></div><span>Kasten ${i + 1}</span></div>`).join("")}
        </div>
      </div>

      <div class="karte">
        <h3>Problemwörter</h3>
        ${problem.length ? problem.map(p => `<div class="problem"><span><span class="sv">${esc(mitArtikel(p.w))}</span> <span class="klein">– ${esc(p.w.de)}</span></span><span class="klein">✗ ${p.k.falsch} · ✓ ${p.k.richtig}</span></div>`).join("")
          : `<p class="klein" style="margin:0">Noch keine – weiter so!</p>`}
      </div>

      ${fertig.length ? `<div class="karte"><h3>Abgeschlossene Lektionen</h3>${fertig.map(l => `<div class="problem"><span>${l.nr}. ${esc(l.titel)}</span><span class="sterne" style="color:var(--gelb)">${sterneHtml(S.lektionen[l.id].sterne || 1)}</span></div>`).join("")}</div>` : ""}
    `;
  }

  // ------------------------------------------------------------------ Seite: Einstellungen
  function seiteEinstellungen() {
    const e = S.einst;
    const seg = (name, werte, akt) => `<div class="segment" data-seg="${name}">${werte.map(([v, t]) => `<button data-v="${v}" class="${String(v) === String(akt) ? "an" : ""}">${t}</button>`).join("")}</div>`;
    app.innerHTML = `
      <h1>Inställningar</h1>
      <p class="klein">Einstellungen</p>
      ${stimmenHinweis()}
      <div class="karte">
        <div class="einst-zeile"><div><b>Sprechtempo</b><div class="klein">Vorlesen der Wörter</div></div>${seg("tempo", [[0.7, "langsam"], [0.85, "mittel"], [1, "normal"]], e.tempo)}</div>
        <div class="einst-zeile"><div><b>Automatisch vorlesen</b><div class="klein">Neue Wörter und Lösungen</div></div><label class="schalter"><input type="checkbox" id="auto" ${e.auto ? "checked" : ""}><span></span></label></div>
        <div class="einst-zeile"><div><b>Tagesziel</b><div class="klein">Aufgaben pro Tag</div></div>${seg("ziel", [[10, "10"], [20, "20"], [40, "40"]], e.ziel)}</div>
        <div class="einst-zeile"><div><b>Stimme testen</b><div class="klein">${svStimme ? esc(svStimme.name) : (stimmenGeladen ? "keine schwedische Stimme gefunden" : "wird gesucht …")}</div></div><button class="btn zweit" data-sprich="Hej hej! Välkommen till svenska.">▶ Test</button></div>
        <div class="einst-zeile"><div><b>Spracherkennung</b><div class="klein">${SR ? "verfügbar ✓" : "in diesem Browser nicht verfügbar"}</div></div>${SR ? `<button class="btn zweit" id="mik-test">🎤 Testen</button>` : ""}</div>
        <div id="mik-ergebnis" class="mik-test" hidden></div>
      </div>

      <div class="karte">
        <h3>Fortschritt sichern</h3>
        <p class="klein">Dein Fortschritt liegt nur auf diesem Gerät. Mit einer Sicherung kannst du ihn auf ein anderes Gerät mitnehmen.</p>
        <div class="btn-reihe">
          <button class="btn zweit" id="exp">Sichern</button>
          <button class="btn zweit" id="imp">Wiederherstellen</button>
        </div>
        <input type="file" id="imp-datei" accept="application/json,.json" hidden>
        <button class="btn rot breit" id="reset" style="margin-top:14px">Alles zurücksetzen</button>
      </div>
      <p class="klein" style="text-align:center">Hej hej! · Version ${APP_VERSION}</p>
    `;
    app.querySelectorAll("[data-seg]").forEach(sg => sg.querySelectorAll("button").forEach(b => b.onclick = () => {
      S.einst[sg.dataset.seg] = parseFloat(b.dataset.v); speichern(); seiteEinstellungen();
      if (sg.dataset.seg === "tempo") sprich("Hej hej!");
    }));
    $("#auto").onchange = ev => { S.einst.auto = ev.target.checked; speichern(); };
    const mt = $("#mik-test");
    if (mt) mt.onclick = () => {
      const box = $("#mik-ergebnis"); box.hidden = false;
      const log = t => { box.innerHTML += `<div>${t}</div>`; };
      box.innerHTML = `<b>Sag etwas auf Schwedisch, z. B. „Hej, jag heter …“</b>`;
      mt.disabled = true;
      hoereZu({
        status: t => log("• " + esc(t)),
        zwischen: () => {},
        fertig: alts => log(`✅ Erkannt: <i>${esc(alts[0])}</i>` + (alts.length > 1 ? ` <span class="klein">(+${alts.length - 1} Alternativen)</span>` : "")),
        fehler: (code, text) => log(`⚠️ ${esc(text)} <span class="klein">[${esc(code)}]</span>`),
        ende: () => { log("• Aufnahme beendet."); mt.disabled = false; }
      });
    };
    $("#exp").onclick = () => {
      const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "hejhej-sicherung-" + heute() + ".json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    $("#imp").onclick = () => $("#imp-datei").click();
    $("#imp-datei").onchange = ev => {
      const f = ev.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const d = JSON.parse(r.result);
          if (!d.karten || !d.lektionen) throw new Error();
          if (!confirm("Aktuellen Fortschritt durch die Sicherung ersetzen?")) return;
          localStorage.setItem(SPEICHER, JSON.stringify(d)); S = laden(); zeige("heute");
        } catch (e) { alert("Die Datei ist keine gültige Hej-hej-Sicherung."); }
      };
      r.readAsText(f);
    };
    $("#reset").onclick = () => {
      if (confirm("Wirklich den gesamten Fortschritt löschen? Das kann nicht rückgängig gemacht werden.")) {
        S = standard(); speichern(); zeige("heute");
      }
    };
  }

  // ------------------------------------------------------------------ Start
  zeige("heute");

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").then(reg => { reg.update(); }).catch(() => {});
      let neu = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => { if (neu) return; neu = true; if (!sitzung) location.reload(); });
    });
  }
})();

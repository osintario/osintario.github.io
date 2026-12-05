"use strict";
/* OSINTario · portada: directorio filtrable y meta de la comunidad (ES/EN/PT). */
(function () {
  const L = { es: 0, en: 1, pt: 2 }[document.documentElement.lang.slice(0, 2)] ?? 0;
  const tr = (es, en, pt) => [es, en, pt][L];
  const S = { ok: [tr("Activa", "Active", "Ativa"), "p-ok"], lim: [tr("Con límites", "Limited", "Com limites"), "p-lim"], risk: [tr("Con precaución", "Use with caution", "Com cautela"), "p-risk"], no: [tr("Descartada", "Discarded", "Descartada"), "p-no"] };
  const ACC = { l: tr("Requiere registro", "Login required", "Requer cadastro"), p: tr("De pago / funciones pagas", "Paid / paid features", "Pago / recursos pagos") };
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const ALL = tr("Todas", "All", "Todas");
  let cat = ALL;
  const DOXX = '<div class="doxx-note" role="note" id="doxxing"><p><b>⚠️ ' + tr("AVISO IMPORTANTE · ¿Qué es el doxxing?", "IMPORTANT NOTICE · What is doxxing?", "AVISO IMPORTANTE · O que é doxxing?") + "</b></p><p>" +
    tr("Doxxing es reunir y publicar datos personales de alguien (nombre real, domicilio, teléfono, trabajo, familia, contraseñas filtradas) sin su consentimiento, para exponerlo, intimidarlo o acosarlo. Puede ser delito, y viola las leyes de protección de datos (RGPD en Europa, Ley 25.326 en Argentina, LGPD en Brasil).",
       "Doxxing means gathering and publishing someone's personal data (real name, home address, phone, workplace, family, leaked passwords) without consent, to expose, intimidate or harass them. It can be a crime and breaches data protection law (GDPR in Europe, Law 25.326 in Argentina, LGPD in Brazil).",
       "Doxxing é reunir e publicar dados pessoais de alguém (nome real, endereço, telefone, trabalho, família, senhas vazadas) sem consentimento, para expor, intimidar ou assediar. Pode ser crime e viola as leis de proteção de dados (RGPD na Europa, Lei 25.326 na Argentina, LGPD no Brasil).") + "</p><p>" +
    tr("Estas herramientas están acá para <b>enseñar</b>: muestran cuánto se puede saber de una persona con un par de datos. Úsalas para revisar tu propia exposición y pedir la baja, para ayudar a una víctima con su consentimiento o para investigar estafas y fraudes con base legal. <b>Nunca publiques lo que encuentres.</b>",
       "These tools are here to <b>teach</b>: they show how much can be learned about a person from a couple of data points. Use them to check your own exposure and request removal, to help a victim with their consent, or to investigate scams and fraud with a legal basis. <b>Never publish what you find.</b>",
       "Estas ferramentas estão aqui para <b>ensinar</b>: mostram quanto se pode saber de uma pessoa com poucos dados. Use-as para verificar sua própria exposição e pedir a remoção, para ajudar uma vítima com o consentimento dela ou para investigar golpes e fraudes com base legal. <b>Nunca publique o que encontrar.</b>") + "</p><p>" +
    tr("Muchas venden datos de origen dudoso (brechas, bases compradas) que pueden estar desactualizados o ser de otra persona: confirma siempre antes de concluir. Quien busca es responsable de lo que hace con la información. Por eso esta categoría no aparece en «Todas»: hay que elegirla.",
       "Many sell data of dubious origin (breaches, purchased databases) that may be outdated or belong to someone else: always confirm before drawing conclusions. Whoever searches is responsible for what they do with the information. That is why this category doesn't appear under “All”: you have to choose it.",
       "Muitas vendem dados de origem duvidosa (vazamentos, bases compradas) que podem estar desatualizados ou ser de outra pessoa: confirme sempre antes de concluir. Quem busca é responsável pelo que faz com a informação. Por isso esta categoria não aparece em «Todas»: é preciso escolhê-la.") + "</p></div>";
  const PAGE = 24; let limit = PAGE;
  const rows = TOOLS.map((t) => ({ c: t[0], cat: CATS[t[0]][L], n: t[1], d: t[2 + L], s: t[5], u: t[6], a: t[7] || "", i: t[8] || "" }));
  const GD = typeof GUIDED === "undefined" ? [] : GUIDED;
  const AN = typeof ANALYZED === "undefined" ? [] : ANALYZED;
  const SP = typeof SPONSORS === "undefined" ? {} : SPONSORS;
  const spBadge = (n) => SP[n] ? '<a class="acc sp" href="' + esc(SP[n].review || "#patrocinadas") + '">🤝 ' + tr("Patrocinada · ver evaluación", "Sponsored · see review", "Patrocinada · ver avaliação") + "</a>" : "";
  const slug = (n) => "t-" + n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const GP = ["instalacion-segura.html", "safe-install.html", "instalacao-segura.html"][L];
  const INS = { py: "Python", go: "Go", docker: "Docker", vm: tr("solo en VM", "VM only", "só em VM"), app: tr("instalador oficial", "official installer", "instalador oficial") };
  const LA = typeof LAUNCH === "undefined" ? {} : LAUNCH;
  const EM = typeof EMBED === "undefined" ? {} : EMBED;
  const EP = ["usar-aqui.html", "use-here.html", "usar-aqui-pt.html"][L];
  const TP = (document.querySelector("nav.main a.cta") || {}).getAttribute ? document.querySelector("nav.main a.cta").getAttribute("href") : "herramientas.html";
  const cats = Object.keys(CATS).filter((k) => rows.some((r) => r.c === k)).map((k) => CATS[k][L]);
  const set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
  set("#count-total", rows.length); set("#count-ok", rows.filter((r) => r.s === "ok").length); set("#count-cat", cats.length);
  set("#count-date", REVIEWED);
  function chips() {
    const el = $("#chips"); el.innerHTML = "";
    [ALL, ...cats].forEach((c) => {
      const b = document.createElement("button"); b.className = "chip"; b.type = "button"; b.setAttribute("aria-pressed", String(c === cat));
      b.innerHTML = esc(c) + '<span class="n">' + (c === ALL ? rows.filter((r) => r.c !== "doxx").length : rows.filter((r) => r.cat === c).length) + "</span>";
      b.onclick = () => { cat = c; limit = PAGE; chips(); render(); }; el.appendChild(b);
    });
  }
  function render() {
    const q = $("#q").value.trim().toLowerCase(), st = $("#st").value, ac = $("#ac").value;
    const list = rows.filter((r) => (cat === ALL ? (r.c !== "doxx" || q) : r.cat === cat) && (st === "all" || r.s === st) &&
      (ac === "all" || (ac === "free" ? !r.a : r.a.includes(ac))) && (!q || (r.n + " " + r.d + " " + r.cat).toLowerCase().includes(q)));
    const shown = list.slice(0, limit);
    const dx = list.some((r) => r.c === "doxx") ? DOXX : "";
    $("#grid").innerHTML = dx + (list.length ? shown.map((r) => {
      const s = S[r.s];
      const badges = [...r.a].map((k) => '<span class="acc">' + ACC[k] + "</span>").join("");
      const link = r.s === "no" ? '<span class="note">' + tr("No enlazada", "Not linked", "Sem link") + "</span>" :
        '<a class="go" href="' + esc(r.u) + '" target="_blank" rel="noopener noreferrer">' + tr("Abrir", "Open", "Abrir") + "</a>";
      return '<article class="card s-' + r.s + '"><h3>' + esc(r.n) + '<span class="pill ' + s[1] + '">' + s[0] + "</span></h3><p>" + esc(r.d) + "</p>" +
        ((badges || SP[r.n] || AN.includes(r.n) || (r.i && r.s !== "no") || (LA[r.n] && r.s !== "no") || (EM[r.n] && r.s !== "no")) ? '<div class="badges">' + spBadge(r.n) + badges + (AN.includes(r.n) ? '<a class="acc ins" href="' + GP + "#" + slug(r.n) + '">⚠️ ' + tr("Análisis de riesgo de OSINTario", "OSINTario risk analysis", "Análise de risco do OSINTario") + "</a>" : (r.i && r.s !== "no" ? '<a class="acc ins" href="' + GP + "#" + (GD.includes(r.n) ? slug(r.n) : r.i) + '" title="' + tr("Guía de instalación segura", "Safe installation guide", "Guia de instalação segura") + '">🧪 ' + (GD.includes(r.n) ? tr("Paso a paso", "Step by step", "Passo a passo") + " · " : "") + INS[r.i] + "</a>" : "")) + (LA[r.n] && r.s !== "no" ? '<a class="acc live" href="' + TP + "#" + Object.keys(LA[r.n])[0] + '">⚡ ' + tr("Se abre desde Multi-OSINT Lite", "Opens from Multi-OSINT Lite", "Abre a partir do Multi-OSINT Lite") + "</a>" : "") + (EM[r.n] && r.s !== "no" ? '<a class="acc live" href="' + EP + "#" + slug(r.n) + '">▶ ' + tr("Usar aquí sin salir", "Use it here", "Usar aqui sem sair") + "</a>" : "") + "</div>" : "") + '<div class="meta"><span class="tag">' + esc(r.cat) + "</span>" + link + "</div></article>";
    }).join("") : '<div class="empty">' + tr("No hay herramientas con esos filtros. Prueba con otra categoría o borra la búsqueda.", "No tools match these filters. Try another category or clear the search.", "Nenhuma ferramenta com esses filtros. Tente outra categoria ou limpe a busca.") + "</div>");
    let more = $("#grid-more");
    if (!more) { more = document.createElement("div"); more.id = "grid-more"; more.className = "grid-more"; $("#grid").after(more); }
    const left = list.length - shown.length;
    more.innerHTML = left > 0 ? '<button type="button" class="btn ghost">' + tr("Mostrar " + Math.min(PAGE, left) + " más", "Show " + Math.min(PAGE, left) + " more", "Mostrar mais " + Math.min(PAGE, left)) + '</button> <span class="note">' + tr("Mostrando " + shown.length + " de " + list.length, "Showing " + shown.length + " of " + list.length, "A mostrar " + shown.length + " de " + list.length) + "</span>" : (list.length > PAGE ? '<span class="note">' + tr("Mostrando las " + list.length, "Showing all " + list.length, "A mostrar as " + list.length) + "</span>" : "");
    const btn = more.querySelector("button"); if (btn) btn.onclick = () => { limit += PAGE; render(); };
  }
  const reset = () => { limit = PAGE; render(); };
  $("#q").addEventListener("input", reset); $("#st").addEventListener("change", reset); $("#ac").addEventListener("change", reset);
  chips(); render();
  (() => {
    const ul = $("#sp-list"); if (!ul) return;
    const names = Object.keys(SP).filter((n) => rows.some((r) => r.n === n));
    ul.innerHTML = names.length ? names.map((n) => { const r = rows.find((x) => x.n === n); return "<li><b>" + esc(n) + "</b> — " + esc(r.d) + (SP[n].review ? ' · <a href="' + esc(SP[n].review) + '">' + tr("Nuestra evaluación", "Our review", "A nossa avaliação") + "</a>" : "") + "</li>"; }).join("") : '<li class="none">' + esc(ul.dataset.none) + "</li>";
  })();
  (async () => {
    try {
      const j = await (await fetch("https://api.github.com/repos/osintario/osintario.github.io")).json();
      const s = j.stargazers_count || 0; set("#stars", s); set("#stars-hero", s + " / 100"); $("#stars-bar").style.width = Math.min(100, s) + "%";
      set("#stars2", s); if ($("#stars2-bar")) $("#stars2-bar").style.width = Math.min(100, s) + "%";
      const j2 = await (await fetch("https://api.github.com/search/issues?q=repo:osintario/osintario.github.io+type:issue")).json();
      const n = j2.total_count || 0; set("#issues", n); $("#issues-bar").style.width = Math.min(100, n * 10) + "%";
    } catch (e) { /* sin conexión a GitHub: se deja el guion */ }
  })();
})();

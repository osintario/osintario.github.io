"use strict";
/* OSINTario · Usar aquí: abre dentro del sitio, a pedido, las herramientas web que permiten cargarse en un marco (ES/EN/PT).
   Nada de terceros se carga hasta que la persona pulsa «Cargar aquí». La lista sale de EMBED en directory.js. */
(function () {
  const L = { es: 0, en: 1, pt: 2 }[document.documentElement.lang.slice(0, 2)] ?? 0;
  const tr = (es, en, pt) => [es, en, pt][L];
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const slug = (n) => "t-" + n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const E = typeof EMBED === "undefined" ? {} : EMBED;
  const rows = TOOLS.filter((t) => E[t[1]] && t[5] !== "no").map((t) => ({ c: t[0], cat: CATS[t[0]][L], n: t[1], d: t[2 + L], u: E[t[1]], a: t[7] || "" }));
  const order = Object.keys(CATS);
  rows.sort((x, y) => order.indexOf(x.c) - order.indexOf(y.c) || x.n.localeCompare(y.n));
  const list = $("#emb-list"), panel = $("#emb-panel");
  if (!list || !panel) return;
  const groups = {};
  rows.forEach((r) => { (groups[r.cat] = groups[r.cat] || []).push(r); });
  list.innerHTML = Object.keys(groups).map((g) => '<div class="emb-g"><h3>' + esc(g) + '</h3><div class="chips">' +
    groups[g].map((r) => '<button type="button" class="chip" data-n="' + esc(r.n) + '" aria-pressed="false">' + esc(r.n) + "</button>").join("") + "</div></div>").join("");
  const host = (u) => { try { return new URL(u).host; } catch (e) { return u; } };
  function pick(n, scroll, want) {
    const r = rows.find((x) => x.n === n); if (!r) return;
    let src = r.u;
    try { if (want && new URL(want).origin === new URL(r.u).origin) src = want; } catch (e) { /* URL inválida: se usa la oficial */ }
    list.querySelectorAll(".chip").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.n === n)));
    if (!want && location.hash !== "#" + slug(n)) history.replaceState(null, "", "#" + slug(n));
    const acc = r.a.includes("l") ? " · " + tr("pide registro", "login required", "requer cadastro") : "";
    const pay = r.a.includes("p") ? " · " + tr("tiene funciones pagas", "has paid features", "tem recursos pagos") : "";
    panel.innerHTML = '<div class="emb-head"><div><span class="tag">' + esc(r.cat) + "</span><h2>" + esc(r.n) + "</h2><p>" + esc(r.d) + '</p><p class="note">' +
      tr("Se abre el sitio oficial", "Opens the official site", "Abre o site oficial") + " <b>" + esc(host(r.u)) + "</b>" + acc + pay + '.</p></div></div>' + (src !== r.u ? '<p class="note">' + tr("Con tu consulta ya cargada:", "With your query preloaded:", "Com sua consulta já carregada:") + " <code>" + esc(src) + "</code></p>" : "") +
      '<p class="ethics emb-warn" role="note"><span aria-hidden="true">🔒</span> <span>' +
      tr("Lo que escribas o subas dentro del recuadro va a " + esc(host(r.u)) + ", no a OSINTario: aplica su política de privacidad. No pongas datos de un caso real si no sabes qué guarda ese sitio.",
         "Whatever you type or upload inside the frame goes to " + esc(host(r.u)) + ", not to OSINTario: its privacy policy applies. Don't enter real case data unless you know what that site stores.",
         "O que você digitar ou enviar dentro do quadro vai para " + esc(host(r.u)) + ", não para o OSINTario: vale a política de privacidade dele. Não coloque dados de um caso real se não souber o que esse site guarda.") + "</span></p>" +
      '<p class="ctas"><button type="button" class="btn" id="emb-load">▶ ' + tr("Cargar aquí", "Load here", "Carregar aqui") + '</button> <a class="btn ghost" href="' + esc(src) + '" target="_blank" rel="noopener noreferrer">' +
      tr("Abrir en pestaña nueva ↗", "Open in a new tab ↗", "Abrir em nova aba ↗") + '</a> <button type="button" class="btn ghost" id="emb-full" hidden>⛶ ' + tr("Pantalla completa", "Full screen", "Tela cheia") + "</button></p>" +
      '<div class="emb-frame" id="emb-frame"></div>';
    $("#emb-load").onclick = () => {
      const f = document.createElement("iframe");
      f.src = src; f.title = r.n; f.referrerPolicy = "no-referrer"; f.loading = "eager";
      f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads");
      f.setAttribute("allow", "clipboard-write; fullscreen");
      const box = $("#emb-frame"); box.innerHTML = ""; box.appendChild(f);
      $("#emb-load").hidden = true;
      const fb = $("#emb-full"); fb.hidden = false; fb.onclick = () => { (box.requestFullscreen || box.webkitRequestFullscreen || (() => {})).call(box); };
    };
    if (scroll) panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  list.addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) pick(b.dataset.n, true); });
  const count = $("#emb-count"); if (count) count.textContent = rows.length;
  function fromHash() {
    const hp = location.hash.split("|");
    let want = null; try { want = hp[1] ? decodeURIComponent(hp[1]) : null; } catch (e) { want = null; }
    const r = rows.find((x) => "#" + slug(x.n) === hp[0]);
    if (r) pick(r.n, true, want);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();

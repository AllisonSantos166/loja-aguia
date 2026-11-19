/* ============================================================
   CENTER ÁGUIA — interactions
   ============================================================ */
(function () {
  "use strict";

  var WA = "https://wa.me/5511947842033";

  /* ============================================================
     GOOGLE ANALYTICS 4
     Crie a propriedade em analytics.google.com e cole o ID abaixo
     (formato G-XXXXXXXXXX). Sem ID, nada é enviado.
     ============================================================ */
  var GA4_ID = "";

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  if (GA4_ID) {
    var ga = document.createElement("script");
    ga.async = true;
    ga.src = "https://www.googletagmanager.com/gtag/js?id=" + GA4_ID;
    document.head.appendChild(ga);
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", GA4_ID);
  }

  function track(name, params) {
    var data = params || {};
    window.dataLayer.push(Object.assign({ event: name }, data));
    if (typeof window.gtag === "function") window.gtag("event", name, data);
  }

  /* ============================================================
     HORÁRIO DE FUNCIONAMENTO
     Seg a sáb, 8h às 18h, fuso America/Sao_Paulo.
     Fechamentos pontuais / férias coletivas: edite CLOSURES.
     ============================================================ */
  var SCHEDULE = {
    0: null,          // domingo fechado
    1: [8, 18], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18],
    6: [8, 18]        // sábado
  };

  var CLOSURES = [
    // Datas no formato AAAA-MM-DD (o fim é inclusivo). Exemplos:
    { from: "2026-12-25", to: "2026-12-25", label: "Natal" },
    { from: "2027-01-01", to: "2027-01-01", label: "Confraternização Universal" }
    // { from: "2026-12-24", to: "2027-01-02", label: "Férias coletivas" }
  ];

  var WD = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var WD_SHORT = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function spNow() {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      weekday: "short"
    }).formatToParts(new Date());

    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });

    return {
      iso: o.year + "-" + o.month + "-" + o.day,
      day: WD_SHORT[o.weekday],
      minutes: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10)
    };
  }

  function isoAddDays(iso, n) {
    var d = new Date(iso + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function isoWeekday(iso) {
    return new Date(iso + "T12:00:00Z").getUTCDay();
  }

  function closureFor(iso) {
    for (var i = 0; i < CLOSURES.length; i++) {
      if (iso >= CLOSURES[i].from && iso <= CLOSURES[i].to) return CLOSURES[i];
    }
    return null;
  }

  function statusNow() {
    var now = spNow();
    var today = SCHEDULE[now.day];
    var closed = closureFor(now.iso);

    if (closed) {
      return { open: false, title: "Fechado · " + closed.label, detail: "Horário especial" };
    }

    if (today) {
      if (now.minutes >= today[0] * 60 && now.minutes < today[1] * 60) {
        return { open: true, title: "Aberto agora", detail: "Fecha às " + today[1] + "h" };
      }
      if (now.minutes < today[0] * 60) {
        return { open: false, title: "Fechado agora", detail: "Abre hoje às " + today[0] + "h" };
      }
    }

    // próximo dia com expediente
    for (var i = 1; i <= 8; i++) {
      var iso = isoAddDays(now.iso, i);
      var day = isoWeekday(iso);
      if (SCHEDULE[day] && !closureFor(iso)) {
        return {
          open: false,
          title: "Fechado agora",
          detail: (i === 1 ? "Abre amanhã às " : "Abre " + WD[day] + " às ") + SCHEDULE[day][0] + "h"
        };
      }
    }
    return { open: false, title: "Fechado agora", detail: "Seg a sáb · 8h às 18h" };
  }

  function renderStatus() {
    var card = document.getElementById("openCard");
    var title = document.getElementById("openStatus");
    var detail = document.getElementById("openDetail");
    if (!card || !title || !detail) return;

    var s = statusNow();
    title.textContent = s.title;
    detail.textContent = s.detail;
    card.classList.toggle("is-closed", !s.open);
  }

  renderStatus();
  setInterval(renderStatus, 60000);

  /* ============================================================
     ANOS DE LOJA (desde setembro de 2018)
     ============================================================ */
  (function years() {
    var el = document.querySelector(".js-years");
    if (!el) return;
    var now = new Date();
    var y = now.getFullYear() - 2018;
    if (now.getMonth() < 8) y -= 1; // antes de setembro
    el.textContent = String(Math.max(y, 0)).padStart(2, "0");
  })();

  /* ============================================================
     HEADER / MENU MOBILE
     ============================================================ */
  var header = document.getElementById("siteHeader");
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mmenu");
  var closeBtn = document.getElementById("mmenuClose");
  var lastFocus = null;

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function menuFocusables() {
    return menu.querySelectorAll('a[href], button:not([disabled])');
  }

  function openMenu() {
    lastFocus = document.activeElement;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    burger.classList.add("is-open");
    burger.setAttribute("aria-expanded", "true");
    document.body.classList.add("is-locked");
    if (closeBtn) closeBtn.focus();
  }

  function closeMenu() {
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    document.body.classList.remove("is-locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      if (menu.classList.contains("is-open")) closeMenu();
      else openMenu();
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", closeMenu);

  if (menu) {
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (!menu || !menu.classList.contains("is-open")) return;

    if (e.key === "Escape") { closeMenu(); return; }

    if (e.key === "Tab") {
      var items = menuFocusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ============================================================
     REVEAL ON SCROLL
     ============================================================ */
  var items = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && items.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
    );
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ============================================================
     WHATSAPP COM CONTEXTO
     ============================================================ */
  function withText(extra) {
    var body = String(extra || "").trim().replace(/\s+/g, " ");
    if (/^[a-zà-ú]/.test(body)) body = "Quero " + body;
    if (!/[.!?]$/.test(body)) body += ".";
    var text = "Olá! Vim pelo site da Center Águia. " + body + " Pode me ajudar?";
    return WA + "?text=" + encodeURIComponent(text);
  }

  document.querySelectorAll("[data-wa]").forEach(function (link) {
    var extra = link.getAttribute("data-wa") || "";
    if (!extra) return;
    link.href = withText(extra);
  });

  // medição de cliques no WhatsApp
  document.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest('a[href*="wa.me"]') : null;
    if (!link) return;
    var section = link.closest("section");
    track("whatsapp_click", {
      origem: section ? (section.id || "secao") : "geral",
      contexto: link.getAttribute("data-wa") || link.getAttribute("aria-label") || "link"
    });
  }, true);

  /* ============================================================
     FORMULÁRIO -> WHATSAPP
     ============================================================ */
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var nome = form.nome.value.trim();
      var tel = form.telefone.value.trim();
      var msg = form.mensagem.value.trim();

      var text =
        "Olá, Center Águia! Meu nome é " + nome + ".\n\n" +
        "WhatsApp: " + tel + "\n\n" +
        "Preciso de: " + msg;

      track("form_whatsapp", { origem: "contato" });

      window.open(
        WA + "?text=" + encodeURIComponent(text),
        "_blank",
        "noopener"
      );
    });
  }

  /* ============================================================
     CALCULADORAS DE MATERIAL
     Padrões de balcão: 10% de perda no piso, tinta 5 m²/L/demão,
     argamassa 5 kg/m² (7 kg/m² em fachada).
     ============================================================ */
  var PERDA_PISO = 0.10;
  var REND_TINTA = 5;      // m² por litro por demão
  var ARG_PADRAO = 5;      // kg/m²

  function num(id, fallback) {
    var el = document.getElementById(id);
    if (!el) return fallback;
    var v = parseFloat(el.value);
    return isNaN(v) || v <= 0 ? fallback : v;
  }

  function fmt(n, dec) {
    return n.toLocaleString("pt-BR", {
      minimumFractionDigits: dec || 0,
      maximumFractionDigits: dec || 0
    });
  }

  function calcPiso() {
    var area = num("pisoArea", 20);
    var tile = parseFloat((document.getElementById("pisoFormato") || {}).value) || 0.64;
    var total = area * (1 + PERDA_PISO);
    var pecas = Math.ceil(total / tile);
    return {
      m2: total,
      pecas: pecas,
      msg: "Preciso de " + fmt(total, 1) + " m² de porcelanato/piso (" + pecas +
        " peças) para uma área de " + fmt(area, 1) + " m²."
    };
  }

  // menor combinação de latas (18 L e 3,6 L) que cobre o volume
  function canText(litros) {
    if (litros <= 3.6) return "1 de 3,6 L";
    if (litros <= 18) return "1 de 18 L";

    var n18 = Math.floor(litros / 18);
    var resto = litros - n18 * 18;

    if (resto > 3.6) return (n18 + 1) + " de 18 L";
    if (resto > 0) return n18 + " de 18 L + 1 de 3,6 L";
    return n18 + " de 18 L";
  }

  function calcTinta() {
    var area = num("tintaArea", 40);
    var demaos = parseInt((document.getElementById("tintaDemaos") || {}).value, 10) || 2;
    var litros = (area * demaos) / REND_TINTA;

    return {
      litros: litros,
      latas: canText(litros),
      msg: "Preciso de " + fmt(litros, 1) + " L de tinta para " + fmt(area, 1) +
        " m² com " + demaos + " demão" + (demaos > 1 ? "s" : "") + "."
    };
  }

  function calcArgamassa() {
    var area = num("argArea", 20);
    var consumo = parseFloat((document.getElementById("argTipo") || {}).value) || ARG_PADRAO;
    var kg = area * consumo;
    var sacos = Math.ceil(kg / 20);

    return {
      kg: kg,
      sacos: sacos,
      msg: "Preciso de " + fmt(kg, 0) + " kg de argamassa (" + sacos +
        " sacos de 20 kg) para " + fmt(area, 1) + " m²."
    };
  }

  var activeCalc = "piso";
  var results = {};

  function updateCalc() {
    var p = calcPiso();
    var t = calcTinta();
    var a = calcArgamassa();
    results = { piso: p, tinta: t, argamassa: a };

    var set = function (id, value) {
      var el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    set("pisoM2", fmt(p.m2, 1));
    set("pisoPecas", "· " + p.pecas + " peças");
    set("tintaLitros", fmt(t.litros, 1));
    set("tintaLatas", "· " + t.latas);
    set("argKg", fmt(a.kg, 0));
    set("argSacos", "· " + a.sacos + " sacos de 20 kg");

    var cta = document.getElementById("calcCta");
    if (cta) cta.href = withText(results[activeCalc].msg);
  }

  function selectCalc(name, focus) {
    activeCalc = name;

    document.querySelectorAll(".calc-tab").forEach(function (tab) {
      var on = tab.getAttribute("data-tab") === name;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });

    document.querySelectorAll(".calc-view").forEach(function (view) {
      var on = view.id === "panel-" + name;
      view.classList.toggle("is-active", on);
      if (on) view.removeAttribute("hidden");
      else view.setAttribute("hidden", "");
    });

    updateCalc();
  }

  var tabs = document.querySelectorAll(".calc-tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      selectCalc(tab.getAttribute("data-tab"), false);
    });

    tab.addEventListener("keydown", function (e) {
      var list = Array.prototype.slice.call(tabs);
      var i = list.indexOf(tab);
      var next = null;

      if (e.key === "ArrowRight") next = list[(i + 1) % list.length];
      if (e.key === "ArrowLeft") next = list[(i - 1 + list.length) % list.length];
      if (e.key === "Home") next = list[0];
      if (e.key === "End") next = list[list.length - 1];
      if (!next) return;

      e.preventDefault();
      selectCalc(next.getAttribute("data-tab"), true);
    });
  });

  var calcInputs = document.querySelectorAll("#ferramentas input, #ferramentas select");
  calcInputs.forEach(function (input) {
    input.addEventListener("input", updateCalc);
    input.addEventListener("change", updateCalc);
  });

  if (document.getElementById("calcForm") || document.querySelector(".calc-panel")) {
    selectCalc("piso", false);
  }

  /* ============================================================
     RODAPÉ
     ============================================================ */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

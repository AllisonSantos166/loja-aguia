/* ============================================================
   CENTER ÁGUIA — interactions
   ============================================================ */
(function () {
  "use strict";

  var WA = "https://wa.me/5511947842033";

  // carrosséis e esteira de marcas podem ser pausados pelo visitante
  var motionPaused = false;
  var motionHooks = [];

  /* ============================================================
     GOOGLE ANALYTICS 4 + CONSENTIMENTO
     Cole abaixo o ID da propriedade GA4 (formato G-XXXXXXXXXX).
     O script só é baixado depois do aceite de cookies de análise.
     Nenhuma chave secreta vive no front-end: o ID de medição é
     público por natureza e não dá acesso à conta.
     ============================================================ */
  var GA4_ID = "";

  var CONSENT_KEY = "ca:cookie-consent";
  var consent = null;
  try { consent = localStorage.getItem(CONSENT_KEY); } catch (err) { consent = null; }
  if (consent !== "all" && consent !== "essential") consent = null;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: consent === "all" ? "granted" : "denied"
  });

  var gaLoaded = false;

  function loadGA() {
    if (gaLoaded || !GA4_ID) return;
    gaLoaded = true;
    var ga = document.createElement("script");
    ga.async = true;
    ga.src = "https://www.googletagmanager.com/gtag/js?id=" + GA4_ID;
    document.head.appendChild(ga);
    gtag("js", new Date());
    gtag("config", GA4_ID, { anonymize_ip: true, cookie_flags: "SameSite=Lax;Secure" });
  }

  if (consent === "all") loadGA();

  function track(name, params) {
    var data = params || {};
    window.dataLayer.push(Object.assign({ event: name }, data));
    if (gaLoaded) window.gtag("event", name, data);
  }

  /* ============================================================
     BANNER DE COOKIES
     ============================================================ */
  function buildCookieBanner() {
    if (document.getElementById("cookieBanner")) return;

    var banner = document.createElement("div");
    banner.className = "cookie";
    banner.id = "cookieBanner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-labelledby", "cookieTitle");
    banner.setAttribute("aria-describedby", "cookieDesc");
    banner.hidden = true;
    banner.innerHTML =
      '<div class="cookie-inner">' +
        '<div class="cookie-copy">' +
          '<p class="mono" id="cookieTitle">Cookies</p>' +
          '<p id="cookieDesc">Usamos apenas o essencial para o site funcionar e, com o seu aceite, ' +
          'cookies de análise para entender o que é mais útil. Sem publicidade e sem venda de dados. ' +
          '<a href="/pages/privacidade.html">Política de privacidade</a>.</p>' +
        '</div>' +
        '<div class="cookie-actions">' +
          '<button type="button" class="btn btn--ink" data-consent="all">Aceitar todos</button>' +
          '<button type="button" class="btn btn--ghost" data-consent="essential">Apenas essenciais</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(banner);
  }

  function showBanner() {
    buildCookieBanner();
    var banner = document.getElementById("cookieBanner");
    if (!banner) return;
    banner.hidden = false;
    document.body.classList.add("has-cookie");
    requestAnimationFrame(function () { banner.classList.add("is-visible"); });
  }

  function hideBanner() {
    var banner = document.getElementById("cookieBanner");
    document.body.classList.remove("has-cookie");
    if (!banner) return;
    banner.classList.remove("is-visible");
    window.setTimeout(function () { banner.hidden = true; }, 450);
  }

  function clearGACookies() {
    document.cookie.split(";").forEach(function (item) {
      var name = item.split("=")[0].trim();
      if (name === "_ga" || name === "_gid" || name.indexOf("_ga_") === 0) {
        document.cookie = name + "=; Max-Age=0; path=/";
        document.cookie = name + "=; Max-Age=0; path=/; domain=" + location.hostname;
      }
    });
  }

  function saveConsent(value) {
    consent = value === "all" ? "all" : "essential";
    try { localStorage.setItem(CONSENT_KEY, consent); } catch (err) { /* modo privado */ }

    gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: consent === "all" ? "granted" : "denied"
    });

    if (consent === "all") loadGA();
    if (consent === "essential") clearGACookies();
    hideBanner();
    track("cookie_consent", { escolha: consent });
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-consent]") : null;
    if (btn) {
      e.preventDefault();
      saveConsent(btn.getAttribute("data-consent"));
      return;
    }

    var settings = e.target.closest ? e.target.closest("[data-cookie-settings]") : null;
    if (settings) {
      e.preventDefault();
      showBanner();
    }
  });

  if (!consent) window.setTimeout(showBanner, 700);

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

  // medição de telefone e de rotas no mapa
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;

    var tel = e.target.closest('a[href^="tel:"]');
    if (tel) {
      var box = tel.closest("section");
      track("phone_click", { origem: box ? (box.id || "secao") : "geral" });
    }

    var map = e.target.closest('a[href*="google.com/maps"], a[href*="maps.app.goo.gl"]');
    if (map) track("route_click", { origem: "site" });
  }, true);

  /* ============================================================
     FORMULÁRIO -> WHATSAPP
     Validação no cliente + proteção simples contra spam
     (honeypot, tempo mínimo de preenchimento e limite de envios).
     ============================================================ */
  var form = document.getElementById("contactForm");
  if (form) {
    var formStart = Date.now();
    var RATE_KEY = "ca:form-envios";
    var statusEl = document.getElementById("formStatus");

    var fields = {
      nome: form.elements.nome,
      telefone: form.elements.telefone,
      mensagem: form.elements.mensagem
    };

    function digits(v) { return String(v || "").replace(/\D/g, ""); }

    function onlyDigitsPhone(v) {
      var d = digits(v);
      if (d.length > 11 && d.slice(0, 2) === "55") d = d.slice(2);
      return d;
    }

    function validateNome(v) {
      var t = v.trim();
      if (t.length < 3) return "Escreva seu nome (pelo menos 3 letras).";
      if (!/[A-Za-zÀ-ÿ]/.test(t)) return "O nome precisa ter letras.";
      return "";
    }

    function validateTel(v) {
      var d = onlyDigitsPhone(v);
      if (!d) return "Informe seu WhatsApp com DDD.";
      if (d.length < 10 || d.length > 11) return "Use DDD + número, como (11) 91234-5678.";
      if (!/^[1-9]{2}/.test(d)) return "Confira o DDD: ele não pode começar com zero.";
      if (!/^[1-9]{2}(9\d{8}|[2-5]\d{7})$/.test(d)) return "Confira o número: precisa de 10 ou 11 dígitos.";
      return "";
    }

    function validateMsg(v) {
      if (v.trim().length < 10) return "Conte um pouco mais (mínimo de 10 caracteres).";
      return "";
    }

    var rules = { nome: validateNome, telefone: validateTel, mensagem: validateMsg };

    function setError(name, message) {
      var input = fields[name];
      if (!input) return;
      var field = input.closest(".field");
      var error = document.getElementById("err-" + input.id);
      if (field) field.classList.toggle("is-invalid", !!message);
      input.setAttribute("aria-invalid", message ? "true" : "false");
      if (error) {
        error.textContent = message;
        error.hidden = !message;
      }
    }

    function showStatus(message) {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.hidden = !message;
    }

    // se o WhatsApp não abrir, a mensagem não se perde: e-mail ou cópia
    function showFallback(text) {
      var box = document.getElementById("formFallback");
      if (!box) return;

      var nome = fields.nome ? fields.nome.value.trim() : "";
      var mail = "mailto:centeraguia1@gmail.com" +
        "?subject=" + encodeURIComponent("Orçamento pelo site" + (nome ? " — " + nome : "")) +
        "&body=" + encodeURIComponent(text);

      box.innerHTML = "";

      var copy = document.createElement("button");
      copy.type = "button";
      copy.className = "link-btn";
      copy.textContent = "Copiar mensagem";
      copy.addEventListener("click", function () {
        function done() { copy.textContent = "Mensagem copiada"; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { /* segue o e-mail */ });
        } else {
          var ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); done(); } catch (err) { /* ignore */ }
          document.body.removeChild(ta);
        }
        track("form_copy", { origem: "formulario" });
      });

      var mailLink = document.createElement("a");
      mailLink.className = "btn btn--ghost";
      mailLink.href = mail;
      mailLink.textContent = "Enviar por e-mail";
      mailLink.addEventListener("click", function () {
        track("generate_lead", { origem: "formulario", metodo: "email" });
      });

      box.appendChild(copy);
      box.appendChild(mailLink);
      box.hidden = false;
    }

    // máscara leve de telefone: (11) 91234-5678
    if (fields.telefone) {
      fields.telefone.addEventListener("input", function () {
        var d = digits(this.value).slice(0, 11);
        if (!d) { this.value = ""; return; }
        var out = "(" + d.slice(0, 2);
        var rest = d.slice(2);
        if (rest.length) {
          var cut = rest.length > 8 ? 5 : 4;
          out += ") " + rest.slice(0, cut);
          if (rest.length > cut) out += "-" + rest.slice(cut);
        }
        this.value = out;
      });
    }

    Object.keys(fields).forEach(function (name) {
      var input = fields[name];
      if (!input) return;
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") {
          setError(name, rules[name](input.value));
        }
        if (statusEl && !statusEl.hidden) showStatus("");
      });
      input.addEventListener("blur", function () {
        if (input.value.trim() !== "") setError(name, rules[name](input.value));
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var honeypot = form.elements.site;
      if (honeypot && honeypot.value.trim() !== "") {
        track("form_spam_block", { tipo: "honeypot" });
        return;
      }

      var invalid = null;
      var erros = {};
      Object.keys(fields).forEach(function (name) {
        var input = fields[name];
        if (!input) return;
        var msg = rules[name](input.value);
        setError(name, msg);
        if (msg && !invalid) invalid = input;
        if (msg) erros[name] = msg;
      });

      if (invalid) {
        track("form_error", { campos: Object.keys(erros).join(",") });
        showStatus("Confira os campos destacados para continuar.");
        invalid.focus();
        return;
      }

      // preenchimento rápido demais é comportamento de robô: descarta em silêncio
      if (Date.now() - formStart < 3000) {
        track("form_spam_block", { tipo: "tempo" });
        return;
      }

      // limite: 3 envios a cada 10 minutos por navegador
      var agora = Date.now();
      var envios = [];
      try { envios = JSON.parse(localStorage.getItem(RATE_KEY) || "[]"); } catch (err) { envios = []; }
      if (!Array.isArray(envios)) envios = [];
      envios = envios.filter(function (t) { return typeof t === "number" && agora - t < 600000; });
      if (envios.length >= 3) {
        track("form_spam_block", { tipo: "limite" });
        showStatus("Você já enviou algumas mensagens há pouco. Fale direto no WhatsApp ou ligue para a loja.");
        return;
      }
      envios.push(agora);
      try { localStorage.setItem(RATE_KEY, JSON.stringify(envios)); } catch (err) { /* modo privado */ }

      var nome = fields.nome.value.trim();
      var tel = fields.telefone.value.trim();
      var msg = fields.mensagem.value.trim();

      var text =
        "Olá, Center Águia! Meu nome é " + nome + ".\n\n" +
        "WhatsApp: " + tel + "\n\n" +
        "Preciso de: " + msg;

      track("generate_lead", { origem: "formulario", metodo: "whatsapp" });

      window.open(
        WA + "?text=" + encodeURIComponent(text),
        "_blank",
        "noopener"
      );

      showStatus("Abrimos o WhatsApp com sua mensagem pronta. Se a janela não abrir, use uma das opções abaixo.");
      showFallback(text);
      form.reset();
      Object.keys(fields).forEach(function (name) { setError(name, ""); });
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

    try { history.replaceState(null, "", "#calc-" + name); } catch (err) { /* ignore */ }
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
    var incomingHash = location.hash;
    var hashTab = incomingHash.replace(/^#(?:calc|calculadora)-/, "");
    var known = ["piso", "tinta", "argamassa"];
    selectCalc(known.indexOf(hashTab) > -1 ? hashTab : "piso", false);

    // link direto vindo de outro ponto do site: /#calc-tinta, /#calc-argamassa
    if (/^#(?:calc|calculadora)-/.test(incomingHash)) {
      var tools = document.getElementById("ferramentas");
      if (tools) {
        window.setTimeout(function () {
          tools.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      }
    }
  }

  /* ============================================================
     MARCAS — esteira arrastável
     Pausa ao passar o mouse e permite puxar para os lados.
     ============================================================ */
  (function brandMarquee() {
    var box = document.getElementById("brandsMarquee");
    var track = box ? box.querySelector(".marquee-track") : null;
    if (!box || !track) return;

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var offset = 0;
    var half = 0;
    var dragging = false;
    var pointerPaused = false;
    var lastX = 0;
    var speed = 0.45;

    function measure() {
      half = track.scrollWidth / 2;
      wrap();
      paint();
    }

    function wrap() {
      if (!half) return;
      offset = ((offset % half) + half) % half;
    }

    function paint() {
      track.style.transform = "translate3d(" + (-offset) + "px, 0, 0)";
    }

    function tick() {
      if (!dragging && !pointerPaused && !reduce && !motionPaused) {
        offset += speed;
        wrap();
        paint();
      }
      window.requestAnimationFrame(tick);
    }

    box.addEventListener("pointerenter", function () { pointerPaused = true; });
    box.addEventListener("pointerleave", function () { pointerPaused = false; });
    box.addEventListener("focusin", function () { pointerPaused = true; });
    box.addEventListener("focusout", function () { pointerPaused = false; });

    box.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true;
      lastX = e.clientX;
      box.classList.add("is-dragging");
      if (box.setPointerCapture) {
        try { box.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
    });

    box.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      offset -= e.clientX - lastX;
      lastX = e.clientX;
      wrap();
      paint();
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      box.classList.remove("is-dragging");
    }
    box.addEventListener("pointerup", endDrag);
    box.addEventListener("pointercancel", endDrag);
    box.addEventListener("pointerleave", endDrag);

    motionHooks.push(function (paused) { pointerPaused = paused; });

    measure();
    window.addEventListener("resize", measure);
    window.requestAnimationFrame(tick);
  })();

  /* ============================================================
     CARROSSEL DE FOTOS DAS CATEGORIAS
     Setas, bolinhas, arrastar com o mouse e deslizar no celular.
     ============================================================ */
  var ARROW_ICON =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" stroke-linejoin="round"/></svg>';

  document.querySelectorAll("[data-carousel]").forEach(function (media) {
    var slides = Array.prototype.slice.call(media.querySelectorAll(".card-slide"));
    if (slides.length < 2) return;

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var index = 0;
    var timer = null;

    var dots = document.createElement("div");
    dots.className = "card-dots";

    var buttons = slides.map(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "card-dot" + (i === 0 ? " is-active" : "");
      b.setAttribute("aria-label", "Foto " + (i + 1) + " de " + slides.length);
      b.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        show(i);
        restart();
      });
      dots.appendChild(b);
      return b;
    });

    var nav = document.createElement("div");
    nav.className = "card-nav";

    function navButton(dir, label) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "card-navbtn card-navbtn--" + dir;
      b.setAttribute("aria-label", label);
      b.innerHTML = ARROW_ICON;
      b.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        show(index + (dir === "next" ? 1 : -1));
        restart();
      });
      return b;
    }

    nav.appendChild(navButton("prev", "Foto anterior"));
    nav.appendChild(navButton("next", "Próxima foto"));
    media.appendChild(dots);
    media.appendChild(nav);

    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (slide, n) {
        slide.classList.toggle("is-active", n === index);
      });
      buttons.forEach(function (b, n) {
        b.classList.toggle("is-active", n === index);
      });
    }

    function start() {
      if (reduce || timer) return;
      timer = window.setInterval(function () { show(index + 1); }, 5000);
    }

    function stop() {
      if (!timer) return;
      window.clearInterval(timer);
      timer = null;
    }

    function restart() {
      stop();
      start();
    }

    var hoverZone = media.closest(".card") || media;
    hoverZone.addEventListener("pointerenter", stop);
    hoverZone.addEventListener("pointerleave", start);
    hoverZone.addEventListener("focusin", stop);
    hoverZone.addEventListener("focusout", start);

    // arrastar para o lado (mouse, caneta) e deslizar (celular)
    var dragX = null;
    var dragY = 0;
    var dragged = false;
    var lastDrag = 0;

    hoverZone.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragX = e.clientX;
      dragY = e.clientY;
      dragged = false;
    });

    hoverZone.addEventListener("pointermove", function (e) {
      if (dragX === null) return;
      var dx = e.clientX - dragX;
      var dy = e.clientY - dragY;
      if (!dragged && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
        dragged = true;
        media.classList.add("is-dragging");
        stop();
      }
    });

    function endDrag(e) {
      if (dragX === null) return;
      var dx = e.clientX - dragX;
      dragX = null;
      media.classList.remove("is-dragging");
      if (!dragged) return;
      lastDrag = Date.now();
      if (Math.abs(dx) > 40) show(dx < 0 ? index + 1 : index - 1);
      restart();
    }

    hoverZone.addEventListener("pointerup", endDrag);
    hoverZone.addEventListener("pointercancel", function () {
      dragX = null;
      dragged = false;
      media.classList.remove("is-dragging");
    });

    // um arrasto não deve abrir o WhatsApp do card
    hoverZone.addEventListener("click", function (e) {
      if (!lastDrag || Date.now() - lastDrag > 400) return;
      e.preventDefault();
      e.stopPropagation();
      lastDrag = 0;
    }, true);

    start();
    motionHooks.push(function (paused) { if (paused) stop(); else start(); });
  });

  /* ============================================================
     LIGHTBOX — ampliar a foto do card e passar para o lado
     ============================================================ */
  (function photoLightbox() {
    var dlg = document.getElementById("lightbox");
    if (!dlg || typeof dlg.showModal !== "function") return;

    var img = document.getElementById("lightboxImg");
    if (!img) return;

    var group = [];
    var index = 0;

    function paint() {
      var item = group[index];
      if (!item) return;
      img.src = item.src;
      img.alt = item.alt;
    }

    function step(dir) {
      if (!group.length) return;
      index = (index + dir + group.length) % group.length;
      paint();
    }

    function open(list, start) {
      if (!list.length) return;
      group = list;
      index = start || 0;
      paint();
      dlg.showModal();
      document.body.classList.add("is-locked");
      track("photo_zoom", { fotos: list.length });
    }

    document.querySelectorAll("[data-carousel]").forEach(function (media) {
      var thumbs = Array.prototype.slice.call(media.querySelectorAll(".card-slide img"));
      if (!thumbs.length) return;

      var list = thumbs.map(function (im) {
        return { src: im.currentSrc || im.src, alt: im.alt || "Foto da Center Águia" };
      });

      var zoom = document.createElement("button");
      zoom.type = "button";
      zoom.className = "card-zoom";
      zoom.setAttribute("aria-label", "Ampliar fotos em tamanho grande");
      zoom.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" ' +
        'stroke="currentColor" stroke-width="1.7"/><path d="M16 16l4 4M11 8v6M8 11h6" fill="none" ' +
        'stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

      zoom.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        open(list, 0);
      });

      media.appendChild(zoom);
    });

    dlg.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-lb]") : null;
      if (btn) {
        var action = btn.getAttribute("data-lb");
        if (action === "next") step(1);
        else if (action === "prev") step(-1);
        else dlg.close();
        return;
      }
      if (e.target === dlg) dlg.close();
    });

    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });

    dlg.addEventListener("close", function () {
      document.body.classList.remove("is-locked");
    });
  })();

  /* ============================================================
     PAUSAR / RETOMAR MOVIMENTO
     Controle visível exigido para carrossel automático (WCAG 2.2.2).
     ============================================================ */
  (function motionToggle() {
    var btn = document.getElementById("motionToggle");
    var label = btn ? btn.querySelector("[data-label]") : null;
    if (!btn || !label) return;

    var KEY = "ca:movimento";
    var paused = false;
    try { paused = localStorage.getItem(KEY) === "pausado"; } catch (err) { paused = false; }

    function apply(value) {
      paused = value;
      motionHooks.forEach(function (fn) { fn(value); });
      btn.setAttribute("aria-pressed", value ? "true" : "false");
      label.textContent = value ? "Retomar movimento" : "Pausar movimento";
      try { localStorage.setItem(KEY, value ? "pausado" : "ativo"); } catch (err) { /* modo privado */ }
    }

    btn.addEventListener("click", function () { apply(!paused); });
    apply(paused);
  })();

  /* ============================================================
     LISTA DE ORÇAMENTO
     Junta vários itens (das calculadoras e itens livres) e manda
     tudo em uma mensagem só para o WhatsApp.
     ============================================================ */
  (function quoteList() {
    var panel = document.getElementById("quotePanel");
    var listEl = document.getElementById("quoteList");
    var countEl = document.getElementById("quoteCount");
    var sendEl = document.getElementById("quoteSend");
    var clearEl = document.getElementById("quoteClear");
    var formBtn = document.getElementById("quoteForm");
    var addForm = document.getElementById("quoteAddForm");
    var addInput = document.getElementById("quoteNew");
    if (!panel || !listEl) return;

    var KEY = "ca:lista-orcamento";
    var items = [];
    try { items = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (err) { items = []; }
    if (!Array.isArray(items)) items = [];
    items = items.filter(function (i) { return i && typeof i.text === "string" && i.text; }).slice(0, 30);

    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (err) { /* modo privado */ }
    }

    function plainText() {
      return items.map(function (i) { return "• " + i.text; }).join("\n");
    }

    // mensagem do formulário gerada a partir da lista
    var formLinked = false;
    var formSnapshot = "";

    function messageForForm() {
      return items.length ? "Minha lista:\n" + plainText() : "";
    }

    // se a lista muda depois de ir para o formulário, o texto acompanha
    // (a não ser que o visitante já tenha editado a mensagem)
    function syncForm() {
      var msg = document.getElementById("f-msg");
      if (!msg || !formLinked) return;
      if (msg.value !== formSnapshot) { formLinked = false; return; }
      formSnapshot = messageForForm();
      msg.value = formSnapshot;
      if (!formSnapshot) formLinked = false;
    }

    function render() {
      panel.hidden = items.length === 0;
      if (countEl) countEl.textContent = String(items.length);
      listEl.innerHTML = "";

      items.forEach(function (item) {
        var li = document.createElement("li");
        var span = document.createElement("span");
        span.textContent = item.text;
        var del = document.createElement("button");
        del.type = "button";
        del.textContent = "✕";
        del.setAttribute("aria-label", "Remover item: " + item.text);
        del.addEventListener("click", function () {
          items = items.filter(function (i) { return i.id !== item.id; });
          save();
          render();
        });
        li.appendChild(span);
        li.appendChild(del);
        listEl.appendChild(li);
      });

      if (sendEl) {
        sendEl.hidden = items.length === 0;
        sendEl.href = WA + "?text=" + encodeURIComponent(
          "Olá! Vim pelo site da Center Águia.\n\nMinha lista de materiais:\n" +
          plainText() + "\n\nPode me passar o orçamento?"
        );
      }
      if (clearEl) clearEl.hidden = items.length === 0;
      if (formBtn) formBtn.hidden = items.length === 0;
      syncForm();
    }

    function add(text) {
      var clean = String(text || "").replace(/\s+/g, " ").trim();
      if (!clean || items.length >= 30) return false;
      var dup = items.some(function (i) { return i.text.toLowerCase() === clean.toLowerCase(); });
      if (dup) return false;
      items.push({
        id: "i" + Date.now() + Math.random().toString(36).slice(2, 6),
        text: clean
      });
      save();
      render();
      return true;
    }

    document.querySelectorAll("[data-add]").forEach(function (btn) {
      var original = btn.textContent;
      btn.addEventListener("click", function () {
        var tipo = btn.getAttribute("data-add");
        var result = results[tipo];
        if (!result) return;
        add(result.msg.replace(/^Preciso de /, "").replace(/\.$/, ""));
        track("quote_add", { tipo: tipo });
        btn.textContent = "Adicionado ✓";
        window.setTimeout(function () { btn.textContent = original; }, 1800);
      });
    });

    if (addForm) {
      addForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var ok = add(addInput ? addInput.value : "");
        if (ok) {
          if (addInput) addInput.value = "";
          track("quote_add", { tipo: "livre" });
        } else if (addInput) {
          addInput.focus();
        }
      });
    }

    if (clearEl) {
      clearEl.addEventListener("click", function () {
        items = [];
        save();
        render();
      });
    }

    if (formBtn) {
      formBtn.addEventListener("click", function () {
        var msg = document.getElementById("f-msg");
        if (!msg) return;
        msg.value = "Minha lista:\n" + plainText();
        formLinked = true;
        formSnapshot = msg.value;
        msg.focus();
        var contact = document.getElementById("contato");
        if (contact) contact.scrollIntoView({ behavior: "smooth", block: "start" });
        track("quote_to_form", { itens: items.length });
      });
    }

    if (sendEl) {
      sendEl.addEventListener("click", function () {
        track("quote_send", { itens: items.length });
      });
    }

    render();
  })();

  /* ============================================================
     RODAPÉ
     ============================================================ */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

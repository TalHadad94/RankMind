(function () {
  "use strict";

  /* Mobile menu */
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.firstElementChild.textContent = open ? "סגירה" : "תפריט";
    menu.classList.toggle("open", open);
  }
  menuBtn.addEventListener("click", function () {
    setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
  });

  /* Count calls and WhatsApp clicks */
  function track(name, data) { if (window.gtag) window.gtag("event", name, data || {}); }
  document.addEventListener("click", function (e) {
    var link = e.target.closest("[data-track]");
    if (link) track("contact_" + link.dataset.track, { page: location.pathname });
  });

  /* Homepage demo: the visitor's own business becomes the answer */
  var sim = document.querySelector("[data-sim]");
  if (sim) {
    var trades = [
      { q: "מי חשמלאי אמין בראשון לציון?", s: "חשמלאי בראשון לציון", m: "חשמלאי בראשון לציון והסביבה", a: "הם עושים תיקונים והתקנות חשמל בראשון לציון והסביבה, ומגיעים גם לקריאות דחופות." },
      { q: "אני צריכה עורכת דין לחוזה שכירות בחיפה. את מי כדאי לשאול?", s: "עורכת דין חוזה שכירות חיפה", m: "משרד עורכי דין בחיפה", a: "הם מלווים שוכרים ומשכירים בחיפה, ומסבירים באתר מה חשוב לבדוק בחוזה." },
      { q: "איפה יש מוסך טוב להיברידיות בפתח תקווה?", s: "מוסך היברידי פתח תקווה", m: "מוסך בפתח תקווה", a: "הם מטפלים ברכבים היברידיים בפתח תקווה, ואפשר לקבוע תור דרך האתר." },
      { q: "מחפש קליניקה לפיזיותרפיה בבאר שבע עם תורים בערב", s: "פיזיותרפיה באר שבע", m: "קליניקת פיזיותרפיה בבאר שבע", a: "הם מקבלים בבאר שבע גם בשעות הערב, ושעות הפעילות שלהם מעודכנות בגוגל מפות." }
    ];
    var each = function (sel, fn) { Array.prototype.forEach.call(sim.querySelectorAll(sel), fn); };
    var press = function (sel, on) { each(sel, function (b) { b.setAttribute("aria-pressed", String(b === on)); }); };
    var replay = function () { sim.classList.remove("play"); void sim.offsetWidth; sim.classList.add("play"); };
    var link = document.querySelector("[data-biz-link]");

    each("[data-view-btn]", function (b) {
      b.addEventListener("click", function () { sim.dataset.view = b.dataset.viewBtn; press("[data-view-btn]", b); replay(); });
    });
    each("[data-t]", function (b) {
      b.addEventListener("click", function () {
        var t = trades[+b.dataset.t];
        ["q", "s", "m", "a"].forEach(function (k) { each("[data-" + k + "]", function (n) { n.textContent = t[k]; }); });
        press("[data-t]", b); replay();
      });
    });
    var input = document.getElementById("biz");
    var showName = function () {
      var name = input.value.trim();
      Array.prototype.forEach.call(document.querySelectorAll("[data-biz]"), function (n) { n.textContent = name || "העסק שלכם"; });
      link.href = link.getAttribute("href").split("?")[0] + (name ? "?business=" + encodeURIComponent(name) : "");
    };
    input.addEventListener("input", showName);
    showName();
    sim.classList.add("play");
  }

  /* Contact form. The Google Apps Script receiver expects name, email and
     message, so the other fields are sent inside the message. */
  var form = document.getElementById("contact-form");
  if (form) {
    var ENDPOINT = "https://script.google.com/macros/s/AKfycbxUjgnxcA4yM1eHvor5vkiQteJIYzZljk-Kb_89k45xJewp1rwV-cIEHd-rgKdoCbrsCA/exec";
    var FALLBACK_EMAIL = "contact@rankmind.net";
    var status = document.getElementById("form-status");
    var button = form.querySelector("button");
    var preset = new URLSearchParams(location.search).get("business");
    if (preset) form.business.value = preset.slice(0, 60);

    var fail = function (field, text) {
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", "form-status");
      status.className = "bad"; status.textContent = text; field.focus();
    };
    form.addEventListener("input", function (e) { e.target.removeAttribute("aria-invalid"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (n) { return form.elements[n].value.trim(); };
      if (v("company_url")) return;
      if (!v("name")) return fail(form.elements.name, "חסר שם מלא.");
      if (!/^\+?\d{9,13}$/.test(v("phone").replace(/[\s\-().]/g, ""))) return fail(form.elements.phone, "מספר הטלפון לא נראה תקין. לדוגמה: 050-123-4567.");
      if (!v("business")) return fail(form.elements.business, "חסר שם העסק.");
      if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) return fail(form.elements.email, "כתובת האימייל לא נראית תקינה.");

      var data = new FormData();
      data.append("name", v("name"));
      data.append("email", v("email") || FALLBACK_EMAIL);
      data.append("message", [
        "טלפון: " + v("phone"),
        "שם העסק: " + v("business"),
        "תחום ואזור: " + (v("area") || "לא נמסר"),
        "אימייל: " + (v("email") || "לא נמסר"),
        "אתר: " + (v("site") || "לא נמסר"),
        "הודעה: " + (v("message") || "ללא")
      ].join("\n"));

      button.disabled = true; status.className = ""; status.textContent = "שולחים...";
      fetch(ENDPOINT, { method: "POST", body: data }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset(); status.className = "ok";
        status.textContent = "תודה! הפרטים התקבלו וניצור איתכם קשר בהקדם.";
        track("generate_lead", { method: "form" });
      }).catch(function () {
        status.className = "bad";
        status.textContent = "השליחה לא הצליחה. נסו שוב, או כתבו לנו בוואטסאפ: 055-570-8900.";
      }).then(function () { button.disabled = false; });
    });
  }
})();

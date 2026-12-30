/* Interactive parts of the homepage and the Google Maps page. Everything here
   is extra: without it the text on the page is complete. */
(function () {
  "use strict";
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function track(name) { if (window.gtag) window.gtag("event", name); }
  function once(name) { var done; return function () { if (!done) { done = true; track(name); } }; }

  /* A small burst of map pins from the middle of an element */
  var COLORS = ["#ffd23f", "#154b8f", "#2864a8", "#ff8f6b", "#5cc9a7"];
  function burst(el, count) {
    if (calm || !el.animate) return;
    var r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (var i = 0; i < count; i++) {
      var s = document.createElement("div"), a = Math.random() * 6.28, d = 90 + Math.random() * 190;
      s.className = "spark"; s.setAttribute("aria-hidden", "true");
      s.style.left = x + "px"; s.style.top = y + "px";
      s.innerHTML = '<svg viewBox="0 0 24 28"><path fill="' + COLORS[i % 5] + '" d="M12 27C5 18 2 14 2 10a10 10 0 0 1 20 0c0 4-3 8-10 17Z"/><circle cx="12" cy="10" r="4" fill="#fff"/></svg>';
      document.body.appendChild(s);
      var dx = Math.cos(a) * d, dy = Math.sin(a) * d - 80, turn = (Math.random() - .5) * 500;
      s.animate([
        { transform: "translate(0,0) scale(.3)", opacity: 1 },
        { transform: "translate(" + dx + "px," + dy + "px) rotate(" + turn / 2 + "deg) scale(1.1)", opacity: 1, offset: .45, easing: "ease-in" },
        { transform: "translate(" + dx * 1.25 + "px," + (dy + 320) + "px) rotate(" + turn + "deg)", opacity: 0 }
      ], { duration: 1100 + Math.random() * 600, easing: "cubic-bezier(.1,.7,.4,1)" }).onfinish = s.remove.bind(s);
    }
  }

  /* Things that arrive as you scroll. Anything already on screen stays put. */
  if (!calm && "IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$(".wait", e.target).forEach(function (n) { n.classList.add("seen"); n.classList.remove("wait"); });
        seen.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -15%" });
    [[".two-ways", ".way"], [".pair", ".panel"], [".rows", "li"], [".bars", "li"], [".cols", ".cols>div"], [".price", ".price>div"]].forEach(function (g) {
      $$(g[0]).forEach(function (box) {
        if (box.getBoundingClientRect().top < innerHeight) return;
        $$(g[1], box).forEach(function (n, i) { n.style.setProperty("--i", i); n.classList.add("wait"); });
        seen.observe(box);
      });
    });
  }

  /* Celebrate when visitors put their own name in the answer */
  var biz = $("#biz");
  if (biz) {
    var timer, cheered;
    biz.addEventListener("input", function () {
      clearTimeout(timer);
      if (!cheered && biz.value.trim().length > 1) timer = setTimeout(function () {
        var spot = $$(".sim mark").filter(function (m) { return getComputedStyle(m).visibility === "visible"; })[0];
        cheered = true; burst(spot, 26); track("demo_name");
      }, 700);
    });
  }
  function name() { return biz ? biz.value.trim() : ""; }

  /* Switch a source off and the answer falls apart */
  var lab = $("[data-lab]");
  if (lab) {
    var buttons = $$(".switches button", lab), answer = $(".lab-answer", lab), power = $$(".power i", lab);
    var bits = $$(".bit", answer).map(function (b) { return b.outerHTML; });
    var gaps = ["מה בדיוק הם עושים", "לאן הם מגיעים", "מתי הם פתוחים", "מה חושבים עליהם לקוחות"];
    var used = once("demo_sources");
    var write = function () {
      var on = buttons.map(function (b) { return b.getAttribute("aria-checked") === "true"; });
      var have = bits.filter(function (b, i) { return on[i]; }), miss = gaps.filter(function (g, i) { return !on[i]; });
      var who = '<strong data-biz></strong>', text;
      if (have.length === 4) text = "הייתי פונה אל " + who + ". הם " + have.join(", ") + ".";
      else if (have.length === 3) text = "אפשר לבדוק את " + who + ". מצאתי ש: " + have.join(", ") + ". לא מצאתי " + miss[0] + ".";
      else if (have.length === 2) text = "יש עסק בשם " + who + ": " + have.join(", ") + ". לא ברור " + miss.join(" או ") + ", אז כדאי להשוות לאחרים.";
      else if (have.length === 1) text = "מצאתי מעט מאוד על " + who + ": " + have[0].replace(">ול", ">ל") + ". זה לא מספיק כדי להמליץ.";
      else text = "לא מצאתי מספיק מידע על " + who + ". הנה כמה עסקים אחרים באזור.";
      answer.innerHTML = text;
      $("[data-biz]", answer).textContent = name() || "העסק שלכם";
      power.forEach(function (p, i) { p.classList.toggle("off", i >= have.length); });
      answer.classList.remove("pop"); void answer.offsetWidth; answer.classList.add("pop");
      return have.length;
    };
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        b.setAttribute("aria-checked", String(b.getAttribute("aria-checked") !== "true"));
        used(); if (write() === 4) burst(answer, 22);
      });
    });
  }

  /* Tip wheel */
  var wheel = $("[data-wheel]");
  if (wheel) {
    var tips = $$(".tip-box li", wheel), svg = $(".wheel svg", wheel), spin = $(".wheel button", wheel);
    var fills = [["#154b8f", "#fff"], ["#fff", "#103463"], ["#2864a8", "#fff"], ["#c5daf3", "#103463"]];
    svg.innerHTML = '<circle r="198" fill="#103463"/><g class="disc">' + tips.map(function (t, i) {
      var x = 188 * Math.sin(Math.PI / 8), y = -188 * Math.cos(Math.PI / 8), f = fills[i % 4];
      return '<g transform="rotate(' + i * 45 + ')"><path fill="' + f[0] + '" d="M0 0L' + -x + " " + y + "A188 188 0 0 1 " + x + " " + y + 'Z"/><text y="-138" fill="' + f[1] + '">' + t.dataset.label + "</text></g>";
    }).join("") + "</g>";
    var disc = $(".disc", svg), angle = 0, left = [], busy = false, spun = once("tip_wheel");
    spin.addEventListener("click", function () {
      if (busy) return;
      if (!left.length) left = tips.map(function (t, i) { return i; });
      var pick = left.splice(Math.floor(Math.random() * left.length), 1)[0];
      var from = angle, rest = ((-pick * 45 - from) % 360 + 360) % 360;
      angle = from + rest + (calm ? 0 : 1440);
      spun();
      var land = function () {
        busy = false; disc.setAttribute("transform", "rotate(" + angle + ")");
        $(".tip-start", wheel).hidden = true;
        tips.forEach(function (t, i) { t.classList.toggle("on", i === pick); });
        spin.textContent = "עוד אחד";
        burst(spin, 30);
      };
      if (calm) return land();
      busy = true;
      var start = performance.now(), time = 3000;
      requestAnimationFrame(function step(now) {
        var t = Math.min(1, Math.max(0, (now - start) / time));
        disc.setAttribute("transform", "rotate(" + (from + (angle - from) * (1 - Math.pow(1 - t, 4))) + ")");
        if (t < 1) requestAnimationFrame(step); else land();
      });
    });
  }

  /* Three taps to a WhatsApp message */
  var builder = $("[data-builder]");
  if (builder) {
    var bubble = $(".bubble", builder), send = $("a.btn", builder), ready;
    builder.addEventListener("submit", function (e) { e.preventDefault(); });
    builder.addEventListener("change", function () {
      var v = function (n) { var c = $('input[name="' + n + '"]:checked', builder); return c ? c.value : ""; };
      var a = v("q1"), b = v("q2"), c = v("q3"), n = name();
      var text = ["היי RankMind!", a && "יש לנו " + a + (n ? " בשם " + n : "") + ".", b && "הכי חשוב לנו: " + b + ".", c].filter(Boolean).join(" ");
      bubble.textContent = text;
      send.href = builder.dataset.wa + "?text=" + encodeURIComponent(text);
      if (a && b && c && !ready) { ready = true; burst(send, 26); track("message_ready"); }
    });
  }

  /* Map: drag the pin, tick what is taken care of */
  var spots = $("[data-spots]");
  if (spots) {
    var map = $("svg", spots), pin = $(".mypin", spots), out = $("output", spots), boosts = $$(".boosts input", spots);
    var NS = "http://www.w3.org/2000/svg", me = { x: 250, y: 300 }, moved = once("demo_map");
    /* Made-up competitors: x, y, strength */
    var rivals = [[92, 96, 1.1], [196, 70, .8], [318, 112, 1.25], [452, 84, .95], [528, 176, 1.05], [78, 224, .9], [182, 196, 1.2], [402, 206, 1.15], [506, 300, .9], [96, 338, 1.15], [214, 318, .85], [330, 262, 1], [438, 364, 1.2], [544, 430, 1], [70, 440, .95], [176, 420, 1.1], [292, 398, .9]];
    var dots = [];
    for (var row = 0; row < 7; row++) for (var col = 0; col < 9; col++) {
      var c = document.createElementNS(NS, "circle"), t = document.createElementNS(NS, "text"), px = 44 + col * 64, py = 43 + row * 64;
      c.setAttribute("cx", px); c.setAttribute("cy", py); c.setAttribute("r", 20);
      t.setAttribute("x", px); t.setAttribute("y", py + 5);
      $(".dots", spots).append(c, t); dots.push({ x: px, y: py, c: c, t: t });
    }
    var draw = function () {
      var power = 1 + boosts.reduce(function (s, b) { return s + (b.checked ? +b.value : 0); }, 0) * .26, top = 0;
      dots.forEach(function (p) {
        var mine = power * Math.exp(-Math.hypot(p.x - me.x, p.y - me.y) / 210);
        var rank = 1 + rivals.filter(function (r) { return r[2] * Math.exp(-Math.hypot(p.x - r[0], p.y - r[1]) / 170) > mine; }).length;
        if (rank < 4) top++;
        p.c.setAttribute("fill", rank < 4 ? "#154b8f" : rank < 7 ? "#9dbfe6" : "#fff");
        p.t.setAttribute("fill", rank < 4 ? "#fff" : "#103463"); p.t.textContent = rank;
      });
      pin.setAttribute("transform", "translate(" + me.x + " " + me.y + ")");
      pin.setAttribute("aria-valuenow", top); pin.setAttribute("aria-valuetext", top + " נקודות בשלושת המקומות הראשונים");
      out.textContent = top;
    };
    var go = function (x, y) { me.x = Math.max(30, Math.min(570, x)); me.y = Math.max(72, Math.min(458, y)); moved(); draw(); };
    pin.addEventListener("pointerdown", function (e) { e.preventDefault(); pin.setPointerCapture(e.pointerId); pin.focus({ preventScroll: true }); });
    pin.addEventListener("pointermove", function (e) {
      if (!pin.hasPointerCapture(e.pointerId)) return;
      var r = map.getBoundingClientRect(); go((e.clientX - r.left) / r.width * 600, (e.clientY - r.top) / r.height * 470 + 26);
    });
    pin.addEventListener("keydown", function (e) {
      var d = { ArrowUp: [0, -20], ArrowDown: [0, 20], ArrowLeft: [-20, 0], ArrowRight: [20, 0] }[e.key];
      if (d) { e.preventDefault(); go(me.x + d[0], me.y + d[1]); }
    });
    boosts.forEach(function (b) { b.addEventListener("change", function () { moved(); draw(); if (boosts.every(function (x) { return x.checked; })) burst(out, 22); }); });
    draw();
  }
})();

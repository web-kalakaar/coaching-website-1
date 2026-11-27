/* Kaunteya classes - vanilla JS */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* mobile menu */
  var mb = $("#menuBtn"), links = $("#links");
  function setMenu(o) { links.classList.toggle("open", o); mb.setAttribute("aria-expanded", String(o)); mb.textContent = o ? "Close" : "Menu"; }
  mb.addEventListener("click", function () { setMenu(!links.classList.contains("open")); });
  $$("a", links).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* scroll reveal + nav highlight */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12 });
    rv.forEach(function (el) { io.observe(el); });
    var map = {};
    $$(".links a[href^='#']").forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && map[e.target.id]) { $$(".links a").forEach(function (l) { l.removeAttribute("aria-current"); }); map[e.target.id].setAttribute("aria-current", "true"); } });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  } else { rv.forEach(function (el) { el.classList.add("in"); }); }

  /* counters */
  function count(el) {
    var t = +el.dataset.count, suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = t.toLocaleString("en-IN") + suf; return; }
    var s = null;
    (function step(ts) { if (!s) s = ts; var p = Math.min((ts - s) / 1700, 1), v = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(t * v).toLocaleString("en-IN") + suf; if (p < 1) requestAnimationFrame(step); })(performance.now());
  }
  var cs = $$("[data-count]");
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }); }, { threshold: .6 });
    cs.forEach(function (c) { co.observe(c); });
  } else { cs.forEach(count); }

  /* marquee: duplicate content */
  var mt = $("#marqueeTrack");
  if (mt) { var c = mt.firstElementChild.cloneNode(true); c.setAttribute("aria-hidden", "true"); mt.appendChild(c); }

  /* programs rail */
  var rail = $("#rail"), bar = $("#railBar");
  if (rail) {
    function step() { return Math.min(360, rail.clientWidth * .85); }
    $("#railPrev").addEventListener("click", function () { rail.scrollBy({ left: -step(), behavior: reduce ? "auto" : "smooth" }); });
    $("#railNext").addEventListener("click", function () { rail.scrollBy({ left: step(), behavior: reduce ? "auto" : "smooth" }); });
    function prog() { var max = rail.scrollWidth - rail.clientWidth; var p = max > 0 ? rail.scrollLeft / max : 1; var w = Math.max(18, (rail.clientWidth / rail.scrollWidth) * 100); bar.style.width = w + "%"; bar.style.marginLeft = (100 - w) * p + "%"; }
    rail.addEventListener("scroll", prog, { passive: true }); window.addEventListener("resize", prog); prog();
  }

  /* program dialogs */
  $$("[data-open]").forEach(function (b) {
    b.addEventListener("click", function () { var d = document.getElementById(b.dataset.open); if (d && d.showModal) d.showModal(); });
  });
  $$("dialog.pd").forEach(function (d) {
    $$("[data-close]", d).forEach(function (x) { x.addEventListener("click", function () { d.close(); }); });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    $$("[data-pick]", d).forEach(function (a) { a.addEventListener("click", function () { var s = $("#f-prog"); if (s) s.value = a.dataset.pick; d.close(); }); });
  });
  $$("[data-pick]:not(dialog *)").forEach(function (a) { a.addEventListener("click", function () { var s = $("#f-prog"); if (s) s.value = a.dataset.pick; }); });

  /* enquiry form -> WhatsApp */
  var f = $("#enq"), msg = $("#fmsg");
  if (f) f.addEventListener("submit", function (e) {
    e.preventDefault();
    var ph = f.phone.value.replace(/[\s+-]/g, "").replace(/^91/, "");
    if (!/^[6-9]\d{9}$/.test(ph)) { msg.textContent = "Please enter a valid 10-digit mobile number."; f.phone.focus(); return; }
    var t = "Hello Kaunteya classes, I want to book a free counselling session.\nName: " + f.name.value.trim() + "\nPhone: " + f.phone.value.trim() + "\nQualification: " + f.cls.value + "\nProgram: " + f.prog.value + (f.note.value.trim() ? "\nMessage: " + f.note.value.trim() : "");
    msg.textContent = "Opening WhatsApp with your details. We will reply shortly.";
    window.open("https://wa.me/919928510110?text=" + encodeURIComponent(t), "_blank", "noopener"); f.reset();
  });
})();

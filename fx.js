(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  // scroll progress
  var bar = document.createElement("div"); bar.className = "scroll-bar"; document.body.appendChild(bar);
  // word split for section titles
  $$(".title").forEach(function (t) {
    if (t.querySelector(".w")) return;
    var words = t.textContent.trim().split(/\s+/);
    t.setAttribute("aria-label", t.textContent.trim());
    t.innerHTML = words.map(function (w, i) { return '<span class="w" aria-hidden="true"><i style="--i:' + i + '">' + w.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</i></span>"; }).join(" ");
    t.classList.add("words");
  });
  // stagger indexes
  $$(".chips").forEach(function (u) { $$("li", u).forEach(function (l, i) { l.style.setProperty("--i", i); }); });
  $$(".highlights li").forEach(function (l, i) { l.style.setProperty("--i", i); });
  $$(".form .field").forEach(function (f, i) { f.style.setProperty("--i", i); });
  $$(".why__card").forEach(function (c, i) {
    c.style.setProperty("--d", (i % 3) * 0.12 + Math.floor(i / 3) * 0.08 + "s");
    var b = document.createElement("span"); b.className = "bar"; b.setAttribute("aria-hidden", "true"); c.appendChild(b);
    $$("path", c).forEach(function (p) { p.setAttribute("pathLength", "1"); });
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); });
  });
  $$(".timeline li").forEach(function (l, i) { l.style.setProperty("--d", i * 0.12 + "s"); });
  var ai = document.querySelector(".about__img");
  if (ai && !reduce) { var g = document.createElement("span"); g.className = "glare"; ai.appendChild(g); }
  // timeline spark
  var tl = document.querySelector(".timeline"), spark;
  if (tl && !reduce && innerWidth > 1024) { spark = document.createElement("span"); spark.className = "spark"; tl.appendChild(spark); tl.style.setProperty("--tw", tl.offsetWidth + "px"); }
  // footer mega word
  var foot = document.querySelector(".footer__copy");
  if (foot) { var m = document.createElement("p"); m.className = "footer__mega"; m.setAttribute("aria-hidden", "true"); m.innerHTML = "CRK <span>Vegetables</span>"; foot.parentNode.insertBefore(m, foot); }
  // observer for new targets
  var tg = $$(".title, .why__card, .timeline li, .details, .form, .card");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.1 });
    tg.forEach(function (t) { io.observe(t); });
  } else tg.forEach(function (t) { t.classList.add("in"); });
  setTimeout(function () { tg.forEach(function (t) { if (t.getBoundingClientRect().top < innerHeight) t.classList.add("in"); }); }, 2500);
  // scroll-driven bits
  var mega = document.querySelector(".footer__mega"), tick = false;
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--sp", h > 0 ? (scrollY / h).toFixed(4) : 0);
    if (mega && !reduce) { var r = mega.getBoundingClientRect(); mega.style.setProperty("--fx", Math.max(0, (r.top - innerHeight + r.height) * 0.12).toFixed(1) + "px"); }
    tick = false;
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", function () { if (spark && tl) tl.style.setProperty("--tw", tl.offsetWidth + "px"); });
  onScroll();
})();

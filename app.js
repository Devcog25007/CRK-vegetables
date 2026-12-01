(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  doc.classList.add("js");

  /* split headlines into words */
  $$(".split").forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + "</span></span>";
    }).join(" ");
  });

  /* header, back to top, current nav */
  var header = $("#header"), toTop = $(".to-top");
  var navLinks = $$(".nav a");
  var sections = navLinks.map(function (a) { return $(a.getAttribute("href")); });

  /* mobile menu */
  var burger = $("#burger"), nav = $("#nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  navLinks.forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* hero slider */
  var hero = $(".hero");
  var layers = $$(".hero__layer"), slides = $$(".slide"), dots = $$(".dot");
  var cur = 0, timer = null, DUR = 7000;
  function playVideo(v) {
    if (!v || reduce) return;
    if (!v.dataset.bound) {
      v.dataset.bound = 1;
      v.addEventListener("playing", function () { v.classList.add("is-playing"); });
    }
    v.preload = "auto";
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  function go(n) {
    n = (n + slides.length) % slides.length;
    layers.forEach(function (l, i) {
      var on = i === n, v = $("video", l);
      l.classList.toggle("is-active", on);
      if (v) { if (on) playVideo(v); else v.pause(); }
    });
    slides.forEach(function (s, i) {
      s.classList.toggle("is-active", i === n);
      s.setAttribute("aria-hidden", i !== n);
    });
    dots.forEach(function (d, i) {
      d.classList.remove("is-active");
      d.setAttribute("aria-selected", i === n);
    });
    void hero.offsetWidth;
    dots[n].classList.add("is-active");
    cur = n;
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (reduce && !hero.classList.contains("is-paused")) timer = setTimeout(function () { go(cur + 1); }, DUR);
  }
  dots.forEach(function (d, i) {
    d.addEventListener("click", function () { go(i); });
    d.addEventListener("animationend", function () { if (i === cur) go(cur + 1); });
  });
  function pause(on) { hero.classList.toggle("is-paused", on); schedule(); }
  $(".hero__bar").addEventListener("mouseenter", function () { pause(true); });
  $(".hero__bar").addEventListener("mouseleave", function () { pause(false); });
  hero.addEventListener("focusin", function () { pause(true); });
  hero.addEventListener("focusout", function () { pause(false); });
  document.addEventListener("visibilitychange", function () { pause(document.hidden); });
  playVideo($("video", layers[0]));
  schedule();

  /* rotating word */
  var rot = $$(".rotator__word span"), r = 0;
  if (rot.length) setInterval(function () {
    r = (r + 1) % rot.length;
    rot.forEach(function (s) { s.style.transform = "translateY(" + -r * 100 + "%)"; });
  }, 2200);

  /* reveals */
  var targets = $$(".reveal, .wipe, .gold-line, .kinetic");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentElement ? $$(":scope > .reveal", el.parentElement) : [];
        var idx = sib.indexOf(el);
        if (idx > 0 && sib.length > 2) el.style.setProperty("--d", Math.min(idx, 6) * 0.09 + "s");
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
    setTimeout(function () { targets.forEach(function (t) { if (t.getBoundingClientRect().top < innerHeight) t.classList.add("in"); }); }, 2500);
    addEventListener("scroll", function () { $$(".wipe:not(.in)").forEach(function (t) { var r = t.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) t.classList.add("in"); }); }, { passive: true });

    /* band videos play only while visible */
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) playVideo(e.target); else e.target.pause(); });
    }, { threshold: 0.2 });
    $$(".lazyvid").forEach(function (v) { vio.observe(v); });
  } else {
    targets.forEach(function (t) { t.classList.add("in"); });
  }

  /* scroll: header, top button, nav state, parallax, timeline line */
  var par = $$(".parallax, .band__media"), tl = $(".timeline"), ticking = false;
  if (tl && !reduce) tl.style.setProperty("--p", 0);
  function onScroll() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    header.classList.toggle("is-scrolled", y > 40);
    toTop.classList.toggle("show", y > vh);
    var active = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * 0.4) active = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle("is-current", i === active); });
    if (reduce) return;
    par.forEach(function (el) {
      var b = el.parentElement.getBoundingClientRect();
      if (b.bottom < 0 || b.top > vh) return;
      var k = (b.top + b.height / 2 - vh / 2) / vh;
      el.style.transform = "translate3d(0," + (k * -60).toFixed(1) + "px,0)";
    });
    if (tl) {
      var t = tl.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.85 - t.top) / (t.height + vh * 0.3)));
      tl.style.setProperty("--p", p.toFixed(3));
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* pointer-only effects */
  if (fine && !reduce) {
    $$(".magnetic").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.25 + "px," + (e.clientY - r.top - r.height / 2) * 0.35 + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "rotateY(" + x * 10 + "deg) rotateX(" + -y * 10 + "deg) translateZ(0)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    doc.classList.add("has-cursor");
    var cur$ = $(".cursor"), cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cur$.style.transform = "translate(" + cx + "px," + cy + "px)";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", function (e) {
      cur$.classList.toggle("big", !!e.target.closest("a, button, input, select, textarea, .card"));
    });
  }

  /* product buttons preselect the form */
  var sel = $("#f-product");
  $$("[data-product]").forEach(function (a) {
    a.addEventListener("click", function () { sel.value = a.dataset.product; });
  });

  /* enquiry form -> WhatsApp */
  var form = $("#enquiry"), err = $("#f-err"), nameIn = $("#f-name");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    if (!f.name.value.trim()) {
      err.textContent = "Please enter your name.";
      nameIn.setAttribute("aria-invalid", "true");
      nameIn.focus();
      return;
    }
    err.textContent = "";
    nameIn.removeAttribute("aria-invalid");
    var lines = ["Hello CRK Vegetables, I'd like a quote.", "Name: " + f.name.value.trim()];
    if (f.company.value.trim()) lines.push("Company: " + f.company.value.trim());
    if (f.country.value.trim()) lines.push("Country: " + f.country.value.trim());
    lines.push("Product: " + f.product.value);
    if (f.quantity.value.trim()) lines.push("Quantity: " + f.quantity.value.trim());
    if (f.message.value.trim()) lines.push("Message: " + f.message.value.trim());
    window.open("https://wa.me/917871954408?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
  });
})();

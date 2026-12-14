/* Shared page script: header shadow on scroll, mobile menu. */
(function () {
  "use strict";

  var header = document.getElementById("site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  var toggle = document.getElementById("nav-toggle");
  var menu = document.getElementById("nav-menu");
  if (toggle && menu) {
    var setOpen = function (open) {
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    };

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (e) {
      if (menu.classList.contains("open") && !menu.contains(e.target) && !toggle.contains(e.target)) {
        setOpen(false);
      }
    });
  }

  /* Theme toggle: the theme itself is set early by head.html. */
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    var root = document.documentElement;
    var meta = document.querySelector('meta[name="theme-color"]');
    var apply = function (dark) {
      if (dark) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
      if (meta) meta.setAttribute("content", dark ? "#14180f" : "#ffffff");
    };
    apply(root.getAttribute("data-theme") === "dark");
    themeBtn.addEventListener("click", function () {
      var dark = root.getAttribute("data-theme") !== "dark";
      apply(dark);
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
    });
    // Follow system changes until the visitor picks a theme themselves.
    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
        var saved = null;
        try { saved = localStorage.getItem("theme"); } catch (err) {}
        if (!saved) apply(e.matches);
      });
    }
  }

  /* Work page: filter projects by topic. The buttons stay hidden without JS. */
  var filters = document.getElementById("work-filters");
  if (filters) {
    var items = document.querySelectorAll(".work-list > li[data-category]");
    var groups = document.querySelectorAll(".work-group");
    var status = document.getElementById("filter-status");
    var buttons = filters.querySelectorAll("[data-filter]");
    var show = function (topic) {
      var count = 0;
      Array.prototype.forEach.call(items, function (li) {
        var match = topic === "all" || li.getAttribute("data-category").split(" ").indexOf(topic) !== -1;
        li.hidden = !match;
        if (match) count++;
      });
      // Hide a whole group (heading included) when none of its projects match.
      Array.prototype.forEach.call(groups, function (g) {
        g.hidden = !g.querySelector(".work-list > li:not([hidden])");
      });
      Array.prototype.forEach.call(buttons, function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-filter") === topic ? "true" : "false");
      });
      if (status) status.textContent = count + (count === 1 ? " project" : " projects") + " shown";
    };
    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener("click", function () { show(b.getAttribute("data-filter")); });
    });
    filters.hidden = false;
  }

  /* Gentle motion: blocks below the first screen fade up once as they come
     into view, and plain numbers count up once. Skipped entirely when the
     visitor asks for reduced motion or the browser lacks IntersectionObserver. */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  var REVEAL = [
    ".does-item", ".section-head", "section > .section-title", ".work-list > li",
    ".xp-row", ".card-grid > li", ".stats", ".release-row", ".tags-spaced",
    ".steps > li", ".split > *", ".chart", ".posts > figure", ".detail-note", ".detail-section .prose"
  ].join(",");

  var below = function (el) { return el.getBoundingClientRect().top > window.innerHeight; };

  var revealObserver = new IntersectionObserver(function (entries) {
    var shown = entries.filter(function (e) { return e.isIntersecting; });
    shown.forEach(function (e, i) {
      e.target.style.setProperty("--delay", Math.min(i * 0.06, 0.24) + "s");
      e.target.classList.add("in");
      revealObserver.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });

  // Only hide what the visitor hasn't seen yet, so nothing on screen blinks.
  Array.prototype.forEach.call(document.querySelectorAll(REVEAL), function (el) {
    if (!below(el) || el.parentElement.closest(".reveal")) return;
    el.classList.add("reveal");
    revealObserver.observe(el);
  });

  // Count up numbers like 80%, 175, 3,969 or 637k. Others (<1s, Now) stay as they are.
  var countUp = function (el) {
    var m = el.textContent.trim().match(/^(\d{1,3}(?:,\d{3})*|\d+)(%|k)?$/);
    if (!m) return;
    var target = parseInt(m[1].replace(/,/g, ""), 10);
    var suffix = m[2] || "";
    var final = el.textContent;
    var start = null;
    // Screen readers get the final value once; the moving digits are hidden from them.
    var spoken = document.createElement("span");
    spoken.className = "sr-only";
    spoken.textContent = final.trim();
    var shown = document.createElement("span");
    shown.setAttribute("aria-hidden", "true");
    el.textContent = "";
    el.appendChild(spoken);
    el.appendChild(shown);
    var tick = function (now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / 1000, 1);
      var v = Math.round(target * (1 - Math.pow(1 - t, 3)));
      shown.textContent = t < 1 ? v.toLocaleString("en-US") + suffix : final.trim();
      if (t < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  };

  var countObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      countUp(e.target);
      countObserver.unobserve(e.target);
    });
  }, { threshold: 0.6 });

  Array.prototype.forEach.call(document.querySelectorAll(".stat-value"), function (el) {
    countObserver.observe(el);
  });
})();

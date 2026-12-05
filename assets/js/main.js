/* ============================================================
   TERMINAL THEME - shared page script
   ============================================================ */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Typing animation (home page only) ----
  var typingEl = document.getElementById("typing-text");
  if (typingEl && !reduceMotion) {
    var roles = [
      "a Software Engineer",
      "a CAD Developer",
      "an AI Enthusiast",
      "a Physics grad turned software developer"
    ];
    var roleIndex = 0;
    var charIndex = roles[0].length;
    var isDeleting = true;

    var typeRole = function () {
      var current = roles[roleIndex];
      charIndex += isDeleting ? -1 : 1;
      typingEl.textContent = current.substring(0, charIndex);

      var delay = isDeleting ? 40 : 80;
      if (!isDeleting && charIndex === current.length) {
        delay = 2000;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 400;
      }
      setTimeout(typeRole, delay);
    };

    setTimeout(typeRole, 2000);
  }

  // ---- Navbar shadow on scroll ----
  var navbar = document.getElementById("navbar");
  if (navbar) {
    var onScroll = function () {
      navbar.classList.toggle("scrolled", window.scrollY > 50);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ---- Mobile menu ----
  var navToggle = document.getElementById("nav-toggle");
  var navMenu = document.getElementById("nav-menu");
  if (navToggle && navMenu) {
    var setOpen = function (open) {
      navMenu.classList.toggle("active", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    };

    navToggle.addEventListener("click", function () {
      setOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });

    navMenu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navMenu.classList.contains("active")) {
        setOpen(false);
        navToggle.focus();
      }
    });
  }
})();

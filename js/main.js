// American Council for Africa — shared front-end behavior
(function () {
  "use strict";

  /* American Council for Africa — shared front-end behavior */
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile nav drawer */
  var toggle = document.querySelector(".menu-toggle");
  var drawer = document.querySelector(".mobile-drawer");

  function openDrawer() {
    drawer.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer(returnFocus) {
    drawer.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (returnFocus) toggle.focus();
  }

  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      var isOpen = drawer.classList.contains("is-open");
      if (isOpen) {
        closeDrawer(false);
      } else {
        openDrawer();
      }
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeDrawer(false);
      });
    });

    /* Click outside the drawer panel closes it */
    drawer.addEventListener("click", function (e) {
      if (e.target === drawer) closeDrawer(false);
    });

    /* Escape closes it and returns focus to the toggle */
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer(true);
      }
    });
  }

  /* Sticky header: subtle elevation + hide-on-scroll-down, reveal-on-scroll-up.
     Disabled while the mobile drawer is open so the toggle stays reachable. */
  var header = document.querySelector(".site-header");
  if (header && !prefersReduced) {
    var lastY = window.scrollY;
    var ticking = false;

    var updateHeader = function () {
      var y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 8);

      var drawerOpen = drawer && drawer.classList.contains("is-open");
      if (!drawerOpen && y > lastY && y > 140) {
        header.classList.add("header-hidden");
      } else {
        header.classList.remove("header-hidden");
      }
      lastY = y;
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateHeader);
          ticking = true;
        }
      },
      { passive: true }
    );
  } else if (header) {
    // Reduced motion: keep the elevation cue, skip the hide/reveal motion.
    window.addEventListener(
      "scroll",
      function () {
        header.classList.toggle("is-scrolled", window.scrollY > 8);
      },
      { passive: true }
    );
  }

  /* Scroll reveal */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i % 4, 3) * 90 + "ms";
        observer.observe(el);
      });
    }
  }

  /* Contact form validation (front-end only — placeholder success state.
     TODO: wire to POST /api/contact once the Node/Express backend is live. */
  var form = document.getElementById("contact-form");
  if (form) {
    var successBox = document.getElementById("form-success");

    var validators = {
      name: function (v) { return v.trim().length >= 2; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); },
      subject: function (v) { return v.trim().length > 0; },
      message: function (v) { return v.trim().length >= 10; }
    };

    function setFieldError(fieldEl, hasError) {
      var wrapper = fieldEl.closest(".field");
      if (!wrapper) return;
      wrapper.classList.toggle("has-error", hasError);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;

      Object.keys(validators).forEach(function (name) {
        var field = form.querySelector('[name="' + name + '"]');
        if (!field) return;
        var ok = validators[name](field.value || "");
        setFieldError(field, !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        var firstError = form.querySelector(".has-error input, .has-error textarea, .has-error select");
        if (firstError) firstError.focus();
        return;
      }

      // Placeholder submission — no backend wired yet.
      form.reset();
      form.style.display = "none";
      if (successBox) successBox.classList.add("is-visible");
    });

    form.querySelectorAll("input, textarea, select").forEach(function (el) {
      el.addEventListener("input", function () {
        var wrapper = el.closest(".field");
        if (wrapper) wrapper.classList.remove("has-error");
      });
    });
  }

  /* Footer year */
  var yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

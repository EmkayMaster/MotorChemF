(function () {
  "use strict";

  /* ---------------- Footer year ---------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- Mobile nav ---------------- */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");

  function closeNav() {
    mainNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
    document.addEventListener("click", function (e) {
      if (!mainNav.contains(e.target) && !navToggle.contains(e.target)) closeNav();
    });
  }

  /* ---------------- Scrollspy ---------------- */
  var navLinks = document.querySelectorAll("[data-nav]");
  var spySections = [];
  navLinks.forEach(function (link) {
    var id = link.getAttribute("href").replace("#", "");
    var el = document.getElementById(id);
    if (el) spySections.push({ id: id, el: el, link: link });
  });

  if (spySections.length && "IntersectionObserver" in window) {
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            spySections.forEach(function (s) { s.link.classList.remove("is-active"); });
            var match = spySections.find(function (s) { return s.el === entry.target; });
            if (match) match.link.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    spySections.forEach(function (s) { spyObserver.observe(s.el); });
  }

  /* ---------------- Card reveal on scroll ---------------- */
  var allCards = document.querySelectorAll(".card");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    allCards.forEach(function (card) { revealObserver.observe(card); });
  } else {
    allCards.forEach(function (card) { card.classList.add("is-visible"); });
  }

  /* ---------------- Product search + category filter ---------------- */
  function setupProductFilter(config) {
    var grid = document.getElementById(config.gridId);
    var searchInput = document.getElementById(config.searchId);
    var pillsWrap = document.getElementById(config.pillsId);
    var emptyState = document.getElementById(config.emptyId);
    if (!grid || !searchInput || !pillsWrap) return;

    var cards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
    var pills = Array.prototype.slice.call(pillsWrap.querySelectorAll(".pill"));
    var activeFilter = "all";

    function applyFilters() {
      var term = searchInput.value.trim().toLowerCase();
      var visibleCount = 0;

      cards.forEach(function (card) {
        var matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
        var haystack = (card.dataset.search || "") + " " + card.textContent.toLowerCase();
        var matchesSearch = term === "" || haystack.toLowerCase().indexOf(term) !== -1;
        var show = matchesCategory && matchesSearch;
        card.hidden = !show;
        if (show) visibleCount++;
      });

      if (emptyState) emptyState.hidden = visibleCount !== 0;
    }

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        pills.forEach(function (p) { p.classList.remove("is-active"); });
        pill.classList.add("is-active");
        activeFilter = pill.dataset.filter;
        applyFilters();
      });
    });

    searchInput.addEventListener("input", applyFilters);
  }

  setupProductFilter({ gridId: "motorGrid", searchId: "motorSearch", pillsId: "motorPills", emptyId: "motorEmpty" });
  setupProductFilter({ gridId: "hwGrid", searchId: "hwSearch", pillsId: "hwPills", emptyId: "hwEmpty" });

  /* ---------------- Back to top ---------------- */
  var backToTop = document.getElementById("backToTop");
  if (backToTop) {
    window.addEventListener(
      "scroll",
      function () {
        backToTop.classList.toggle("is-visible", window.scrollY > 600);
      },
      { passive: true }
    );
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------- Contact form ---------------- */
  var contactForm = document.getElementById("contactForm");
  var formStatus = document.getElementById("formStatus");

  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var submitBtn = contactForm.querySelector("button[type=submit]");
      var originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
      if (formStatus) formStatus.textContent = "";

      var data = new FormData(contactForm);

      fetch(contactForm.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" }
      })
        .then(function (response) {
          if (response.ok) {
            contactForm.reset();
            if (formStatus) formStatus.textContent = "Thanks — your enquiry has been sent. We'll be in touch shortly.";
          } else {
            throw new Error("Form submission failed");
          }
        })
        .catch(function () {
          if (formStatus) {
            formStatus.textContent = "Something went wrong sending this automatically — please email motorchemsa@gmail.com directly.";
          }
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        });
    });
  }
})();

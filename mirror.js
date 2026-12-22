// Browser script for the static public copy (served as /mirror.js).
// Plain ES2017, no dependencies: the Next scripts are stripped from the copy.
(function () {
  "use strict";

  // Keep in sync with components/portfolio/filter-chip-classes.ts (a test checks this).
  var CHIP_ACTIVE = "border-foreground bg-foreground text-background";
  var CHIP_INACTIVE = "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground";
  var FILTER_KEYS = ["company", "group", "status"];
  var EMPTY_TITLE = "조건에 맞는 프로젝트가 없습니다.";
  var EMPTY_DESCRIPTION = "필터를 바꾸거나 '전체'를 선택해 보세요.";

  function tokens(value) {
    return value.split(/\s+/).filter(Boolean);
  }

  function initTheme() {
    var button = document.querySelector("[data-theme-toggle]");
    if (!button) return;
    button.addEventListener("click", function () {
      var root = document.documentElement;
      var dark = root.classList.toggle("dark");
      root.style.colorScheme = dark ? "dark" : "light";
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        // storage unavailable: the toggle still works for this page view
      }
    });
  }

  function initMobileNav() {
    var trigger = document.querySelector("[data-mobile-nav-trigger]");
    var nav = document.querySelector("[data-site-nav]");
    if (!trigger || !nav) return;

    var panel = document.createElement("div");
    panel.id = "mirror-mobile-nav";
    panel.hidden = true;
    panel.style.cssText =
      "position:fixed;top:0;right:0;bottom:0;z-index:50;width:18rem;max-width:85vw;" +
      "padding:4rem 1.5rem 1.5rem;display:flex;flex-direction:column;gap:1rem;" +
      "overflow-y:auto;background:var(--background,#fff);color:var(--foreground,#111);" +
      "border-left:1px solid var(--border,#ddd);box-shadow:0 0 2rem rgba(0,0,0,.2)";
    nav.querySelectorAll("a").forEach(function (link) {
      panel.appendChild(link.cloneNode(true));
    });
    document.body.appendChild(panel);

    function setOpen(open) {
      panel.hidden = !open;
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    }

    trigger.addEventListener("click", function (event) {
      event.stopPropagation();
      setOpen(panel.hidden);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) setOpen(false);
    });
    document.addEventListener("click", function (event) {
      if (!panel.hidden && !panel.contains(event.target)) setOpen(false);
    });
  }

  function initFilters() {
    var list = document.querySelector("[data-project-list]");
    if (!list) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-project-card]"));
    var chips = Array.prototype.slice.call(document.querySelectorAll("a[data-filter-key]"));

    var empty = document.createElement("div");
    empty.id = "mirror-filter-empty";
    empty.hidden = true;
    empty.className =
      "rounded-xl border border-border bg-muted px-6 py-12 text-center";
    var title = document.createElement("p");
    title.className = "text-xl font-semibold tracking-tight";
    title.textContent = EMPTY_TITLE;
    var description = document.createElement("p");
    description.className = "mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground";
    description.textContent = EMPTY_DESCRIPTION;
    empty.appendChild(title);
    empty.appendChild(description);
    list.parentNode.insertBefore(empty, list.nextSibling);

    var params = new URLSearchParams(location.search);

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var match = FILTER_KEYS.every(function (key) {
          var wanted = params.get(key);
          return !wanted || card.getAttribute("data-" + key) === wanted;
        });
        card.hidden = !match;
        if (match) shown += 1;
      });
      chips.forEach(function (chip) {
        var key = chip.getAttribute("data-filter-key");
        var active = (params.get(key) || "") === chip.getAttribute("data-filter-value");
        chip.setAttribute("data-active", active ? "true" : "false");
        tokens(CHIP_ACTIVE + " " + CHIP_INACTIVE).forEach(function (name) {
          chip.classList.remove(name);
        });
        tokens(active ? CHIP_ACTIVE : CHIP_INACTIVE).forEach(function (name) {
          chip.classList.add(name);
        });
      });
      empty.hidden = shown !== 0;
    }

    function updateAddress() {
      var next = new URLSearchParams();
      FILTER_KEYS.forEach(function (key) {
        var value = params.get(key);
        if (value) next.set(key, value);
      });
      var query = next.toString();
      history.replaceState(null, "", "/projects/" + (query ? "?" + query : ""));
    }

    document.addEventListener("click", function (event) {
      var target = event.target;
      var chip = target && target.closest ? target.closest("a[data-filter-key]") : null;
      if (!chip) return;
      event.preventDefault();
      var key = chip.getAttribute("data-filter-key");
      var value = chip.getAttribute("data-filter-value");
      if (value) params.set(key, value);
      else params.delete(key);
      updateAddress();
      apply();
    });

    apply();
  }

  initTheme();
  initMobileNav();
  initFilters();
})();

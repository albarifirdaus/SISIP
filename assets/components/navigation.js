(() => {
  "use strict";

  function create({ menuButton, mobileNav } = {}) {
    if (!menuButton || !mobileNav) throw new Error("Navigation controls are required.");

    function setOpen(open) {
      mobileNav.classList.toggle("is-open", Boolean(open));
      menuButton.setAttribute("aria-expanded", String(Boolean(open)));
      menuButton.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
      return Boolean(open);
    }

    function close() { return setOpen(false); }
    function toggle() { return setOpen(!mobileNav.classList.contains("is-open")); }
    function onMenuClick() { toggle(); }
    function onNavClick(event) { if (event.target.closest("a")) close(); }

    menuButton.addEventListener("click", onMenuClick);
    mobileNav.addEventListener("click", onNavClick);

    return {
      close,
      open: () => setOpen(true),
      toggle,
      destroy() {
        menuButton.removeEventListener("click", onMenuClick);
        mobileNav.removeEventListener("click", onNavClick);
      }
    };
  }

  function bindSearchShortcut({ button, target, input, delay = 500, scheduler, resolveActive } = {}) {
    if (!button || !target || !input) throw new Error("Search shortcut controls are required.");
    const clock = scheduler || window;
    const onClick = () => {
      if (typeof resolveActive === "function") {
        const active = resolveActive();
        if (active === true) return;
        if (active?.input) {
          (active.target || active.input).scrollIntoView({ behavior:"smooth", block:"center" });
          clock.setTimeout(() => active.input.focus(), active.delay ?? 120);
          return;
        }
      }
      target.scrollIntoView({ behavior:"smooth", block:"start" });
      clock.setTimeout(() => input.focus(), delay);
    };
    button.addEventListener("click", onClick);
    return () => button.removeEventListener("click", onClick);
  }

  function syncActiveLinks(pathname = window.location.pathname) {
    const clean = String(pathname || "/").replace(/\/+$/, "") || "/";
    const section = clean === "/looks" || clean.startsWith("/looks/") || clean.startsWith("/styles/")
      ? "/looks"
      : clean === "/products" || clean.startsWith("/products/")
        ? "/products"
        : clean === "/curators" || clean.startsWith("/curators/")
          ? "/curators"
          : clean === "/journal" || clean.startsWith("/journal/")
            ? "/journal"
            : clean === "/about"
              ? "/about"
              : "";
    document.querySelectorAll(".desktop-nav a[href], .mobile-nav-primary a[href]").forEach((link) => {
      const href = String(link.getAttribute("href") || "").replace(/\/+$/, "") || "/";
      const active = Boolean(section && href === section);
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  window.COMOOTDNavigation = Object.freeze({ create, bindSearchShortcut, syncActiveLinks });
})();

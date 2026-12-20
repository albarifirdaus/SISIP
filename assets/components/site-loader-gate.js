(() => {
  try {
    document.documentElement.classList.add("skip-site-loader");
    sessionStorage.setItem("comootd:intro-seen", "1");
  } catch {}
})();

(() => {
  const loader = document.getElementById("siteLoader");
  document.body.classList.remove("site-loading");
  if (loader) {
    loader.hidden = true;
    loader.remove();
  }
})();

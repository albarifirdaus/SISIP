(() => {
  "use strict";

  function create(options = {}) {
    const {
      getState, esc, slugify, money, safeImage, getLookTotal, marketplaces, productCategories,
      marketplaceOf, marketplaceLabel, lookVisual, productArt, lookAttribution,
      curatorMetricsMarkup, lookLikeButton, saveButton, articleCategoryLabel
    } = options;
    if (typeof getState !== "function") throw new Error("Catalogue state provider is required.");
    const doc = options.document || window.document;
    const browserWindow = options.window || window;
    const HEART_MINI_ICON = `<svg class="look-mini-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>`;
    const SEARCH_ICON = `<svg class="dir-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
    const FILTER_ICON = `<svg class="dir-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>`;
    const defaults = { q:"", gender:"all", style:"all", sort:"popular", category:"all", price:"all", marketplace:"all" };
    const filters = { ...defaults };
    const views = new Map();
    const pager = window.COMOOTDPagination.create(browserWindow);
    const pages = new Map();
    let pageError = "", loadingKey = "", filtersOpen = false;
    let filterPath = "", renderedPath = "", suspendedPath = "";
    const path = () => browserWindow.location.pathname.replace(/\/+$/, "") || "/";
    const compactCount = (value) => {
      const n = Math.max(0, Number(value) || 0);
      if (n >= 1000000) return `${(n / 1000000).toFixed(n >= 10000000 ? 0 : 1).replace(/\.0$/, "")}m`;
      if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
      return String(n);
    };
    const lookOwnerShort = (entry) => {
      const handle = String(entry?.curator?.handle || "").trim();
      if (handle) return `@${handle}`;
      if (entry?.publisherType === "curator") return "Curator";
      return "COMOOTD";
    };
    const computeLookTotal = (entry) => {
      if (typeof getLookTotal === "function") return Number(getLookTotal(entry) || 0);
      return (entry?.items || []).reduce((sum, item) => sum + Number(item?.price || 0), 0);
    };
    const activeAdvancedCount = (route) => {
      const keys = route.key === "products"
        ? ["gender", "category", "marketplace", "price"]
        : ["gender", "style", "sort"];
      return keys.filter((key) => filters[key] !== defaults[key]).length;
    };
    function syncFilters() {
      const next = path() + browserWindow.location.search;
      if (next === filterPath) return;
      if (filterPath) views.set(filterPath, { ...views.get(filterPath), filters:{ ...filters } });
      Object.assign(filters, pager.readFilters(defaults));
      filterPath = next;
    }
    function remember() {
      if (!renderedPath) return;
      views.set(renderedPath, { ...views.get(renderedPath), filters:{ ...filters }, scroll:ensureLayer().scrollTop });
      suspendedPath = renderedPath;
    }

    function readRoute() {
      const pathname = browserWindow.location.pathname.replace(/\/+$/, "") || "/";
      const entries = {
        "/looks": { key:"looks", title:"All Looks", deck:"Kumpulan look dari tim COMOOTD dan kurator komunitas, lengkap dengan rincian item dan tautan langsung ke toko." },
        "/looks/comootd": { key:"comootd", title:"Looks by COMOOTD", deck:"Pilihan outfit dari tim COMOOTD untuk referensi padu padan harian." },
        "/looks/curators": { key:"curators", title:"Looks by Curators", deck:"Kurasi outfit dari kurator komunitas dengan karakter gaya dan referensi postur masing-masing." },
        "/products": { key:"products", title:"Products", deck:"Temukan item fashion pilihan berdasarkan kategori, warna, marketplace, dan rentang harga." },
        "/journal": { key:"journal", title:"Style Journal", deck:"Catatan padu padan, proporsi, dan panduan memilih item untuk referensi outfit harian." }
      };
      if (entries[pathname]) return entries[pathname];
      const styleMatch = pathname.match(/^\/styles\/([a-z0-9]+(?:-[a-z0-9]+)*)$/);
      if (styleMatch) {
        const style = (getState().styleTags || []).map((item) => typeof item === "string" ? item : item?.name).find((name) => slugify(name) === styleMatch[1]);
        if (style) return { key:"style", styleName:style, title:`${style} Looks`, deck:`Kumpulan look ${style} dari COMOOTD dan kurator komunitas, lengkap dengan detail produk dan tautan ke toko.` };
      }
      return null;
    }

    function ensureLayer() {
      let layer = doc.getElementById("catalogueRouteLayer");
      if (!layer) {
        layer = doc.createElement("div");
        layer.id = "catalogueRouteLayer";
        layer.className = "catalogue-route-layer";
        layer.addEventListener("click", (event) => {
          const toggle = event.target.closest("[data-toggle-directory-filters]");
          if (toggle) {
            filtersOpen = !filtersOpen;
            const panel = layer.querySelector("[data-directory-filters]");
            if (panel) panel.hidden = !filtersOpen;
            toggle.setAttribute("aria-expanded", String(filtersOpen));
            toggle.classList.toggle("is-active", filtersOpen || activeAdvancedCount(readRoute() || { key:"looks" }) > 0);
            return;
          }
          const quick = event.target.closest("[data-quick-filter-key]");
          if (quick) {
            const key = String(quick.dataset.quickFilterKey || "");
            const val = String(quick.dataset.quickFilterValue || "all");
            if (key === "all") {
              filters.gender = "all";
              filters.style = "all";
              filters.category = "all";
            } else if (key === "gender") {
              filters.gender = filters.gender === val ? "all" : val;
            } else if (key === "style") {
              filters.style = filters.style === val ? "all" : val;
            } else if (key === "category") {
              filters.category = filters.category === val ? "all" : val;
            }
            pager.writeFilters(filters, defaults);
            loadingKey = "";
            render();
            return;
          }
          const reset = event.target.closest("[data-reset-directory-filters]");
          if (reset) {
            Object.assign(filters, defaults);
            pager.writeFilters(filters, defaults);
            loadingKey = "";
            render();
            layer.querySelector('[data-directory-filter="q"]')?.focus();
          }
        });
        doc.body.append(layer);
      }
      return layer;
    }

    function routeBar() {
      return `<header class="catalogue-route-bar"><a class="catalogue-route-brand" href="/" data-close-catalogue-route><img src="/assets/branding/comootd-wordmark-sisip-v1.png" width="540" height="180" alt="COMOOTD" decoding="async" /></a><a class="catalogue-route-back" href="/" data-close-catalogue-route>← Beranda</a></header>`;
    }

    function lookCard(entry) {
      const isCuratorLook = entry.publisherType === "curator" || (entry.items || []).every((item) => !item?.productId);
      const totalPrice = isCuratorLook ? 0 : computeLookTotal(entry);
      const priceLabel = totalPrice > 0 ? money(totalPrice) : "";
      const primaryStyle = entry.styles?.[0] || entry.gender || "";
      const itemCount = (entry.items || []).length;
      return `<article class="catalogue-look-card look-card--clean"><div class="look-card-media-wrap"><button class="catalogue-look-image" type="button" data-open-look="${esc(entry.id)}" aria-label="Buka ${esc(entry.title)}">${lookVisual(entry)}</button></div><div class="catalogue-look-copy"><h2 class="catalogue-look-title"><button type="button" class="look-card-title-btn" data-open-look="${esc(entry.id)}">${esc(entry.title)}</button></h2><p class="look-card-sub">${esc(lookOwnerShort(entry))}${primaryStyle ? ` · ${esc(primaryStyle)}` : ""}</p><div class="look-card-price-row"><div class="look-card-price-meta">${priceLabel ? `<strong class="look-card-price">${esc(priceLabel)}</strong>` : ""}<span class="look-card-count">${itemCount} item</span></div><div class="look-card-inline-actions">${lookLikeButton(entry,true)}${saveButton?.("look",entry.id,true) || ""}</div></div></div></article>`;
    }

    function productCard(entry) {
      const catLabel = productCategories?.[entry.category] || entry.badge || "Produk";
      return `<article class="catalogue-product-card product-card--clean"><div class="product-card-media-wrap"><button class="catalogue-product-image" type="button" data-open-product="${esc(entry.id)}" aria-label="Buka ${esc(entry.name)}">${productArt(entry,entry.variants?.[0])}</button></div><div class="catalogue-product-copy"><div class="product-card-row-top"><h2><button type="button" class="look-card-title-btn" data-open-product="${esc(entry.id)}">${esc(entry.name)}</button></h2><strong class="product-card-price">${money(entry.price)}</strong></div><div class="product-card-meta-row"><p class="look-card-sub">${esc(catLabel)} · ${esc(marketplaceLabel(entry))}</p><div class="look-card-inline-actions">${saveButton?.("product",entry.id,true) || ""}</div></div></div></article>`;
    }

    function journalCard(entry) {
      return `<article class="catalogue-journal-card"><button type="button" data-open-article="${esc(entry.id)}">${entry.coverImage ? `<img ${window.COMOOTDImageOptimizer?.attributes(safeImage(entry.coverImage))||''} src="${esc(safeImage(entry.coverImage))}" alt="${esc(entry.coverAlt || entry.title)}" />` : ""}<span>${esc(articleCategoryLabel(entry.category))}</span><h2>${esc(entry.title)}</h2><p>${esc(entry.excerpt || "Catatan style dari COMOOTD.")}</p></button></article>`;
    }

    function quickPillsMarkup(route, styles) {
      if (route.key === "journal") return "";
      if (route.key === "products") {
        const cats = Object.entries(productCategories || {});
        return `<div class="catalogue-quick-pills" role="group" aria-label="Filter kategori cepat"><button class="dir-quick-pill${filters.category === "all" ? " is-active" : ""}" type="button" data-quick-filter-key="all" data-quick-filter-value="all">Semua</button>${cats.map(([value, label]) => `<button class="dir-quick-pill${filters.category === value ? " is-active" : ""}" type="button" data-quick-filter-key="category" data-quick-filter-value="${esc(value)}">${esc(label)}</button>`).join("")}</div>`;
      }
      const isAll = filters.gender === "all" && filters.style === "all";
      const genderPills = ["Pria", "Wanita", "Uniseks"].map((g) => `<button class="dir-quick-pill${filters.gender === g ? " is-active" : ""}" type="button" data-quick-filter-key="gender" data-quick-filter-value="${g}">${g}</button>`).join("");
      const stylePills = route.key === "style" ? "" : styles.slice(0, 7).map((s) => `<button class="dir-quick-pill${filters.style === s ? " is-active" : ""}" type="button" data-quick-filter-key="style" data-quick-filter-value="${esc(s)}">${esc(s)}</button>`).join("");
      return `<div class="catalogue-quick-pills" role="group" aria-label="Filter cepat"><button class="dir-quick-pill${isAll ? " is-active" : ""}" type="button" data-quick-filter-key="all" data-quick-filter-value="all">Semua</button>${genderPills}${stylePills}</div>`;
    }

    function filterMarkup(route) {
      const state = getState();
      if (route.key === "journal") return "";
      const advCount = activeAdvancedCount(route);
      const anyActive = Object.keys(defaults).some((key) => filters[key] !== defaults[key]);
      const placeholder = route.key === "products" ? "Cari produk, warna, kategori…" : "Cari look, style, kurator…";
      const styles = [...new Set([...(state.styleTags || []).map(item => typeof item === "string" ? item : item.name), ...state.looks.flatMap(item => item.styles || [])])].filter(Boolean).sort();
      const searchBar = `<div class="catalogue-toolbar"><div class="catalogue-search-box">${SEARCH_ICON}<input type="search" data-directory-filter="q" value="${esc(filters.q)}" placeholder="${placeholder}" aria-label="Cari katalog" /></div><button class="catalogue-filter-toggle${filtersOpen || advCount > 0 ? " is-active" : ""}" type="button" data-toggle-directory-filters aria-expanded="${String(filtersOpen)}">${FILTER_ICON}<span>Filter</span>${advCount > 0 ? `<b class="filter-badge">${advCount}</b>` : ""}</button>${anyActive ? `<button class="catalogue-reset-chip" type="button" data-reset-directory-filters aria-label="Reset semua filter">Reset</button>` : ""}</div>`;
      const panelInner = route.key === "products"
        ? `<label><span>Gender</span><select data-directory-filter="gender"><option value="all">Semua gender</option><option value="Pria"${filters.gender === "Pria" ? " selected" : ""}>Pria</option><option value="Wanita"${filters.gender === "Wanita" ? " selected" : ""}>Wanita</option><option value="Uniseks"${filters.gender === "Uniseks" ? " selected" : ""}>Uniseks</option></select></label><label><span>Kategori</span><select data-directory-filter="category"><option value="all">Semua kategori</option>${Object.entries(productCategories).map(([value,label]) => `<option value="${value}"${filters.category === value ? " selected" : ""}>${label}</option>`).join("")}</select></label><label><span>Marketplace</span><select data-directory-filter="marketplace"><option value="all">Semua marketplace</option>${Object.entries(marketplaces).map(([value,item]) => `<option value="${value}"${filters.marketplace === value ? " selected" : ""}>${esc(item.label)}</option>`).join("")}</select></label><label><span>Harga</span><select data-directory-filter="price"><option value="all">Semua harga</option><option value="under100"${filters.price === "under100" ? " selected" : ""}>Di bawah Rp100 ribu</option><option value="100to250"${filters.price === "100to250" ? " selected" : ""}>Rp100–250 ribu</option><option value="250to500"${filters.price === "250to500" ? " selected" : ""}>Rp250–500 ribu</option><option value="over500"${filters.price === "over500" ? " selected" : ""}>Di atas Rp500 ribu</option></select></label>`
        : `<label><span>Gender</span><select data-directory-filter="gender"><option value="all">Semua gender</option><option value="Pria"${filters.gender === "Pria" ? " selected" : ""}>Pria</option><option value="Wanita"${filters.gender === "Wanita" ? " selected" : ""}>Wanita</option><option value="Uniseks"${filters.gender === "Uniseks" ? " selected" : ""}>Uniseks</option></select></label><label><span>Style</span><select data-directory-filter="style"><option value="all">Semua style</option>${styles.map((style) => `<option value="${esc(style)}"${filters.style === style ? " selected" : ""}>${esc(style)}</option>`).join("")}</select></label><label><span>Urutkan</span><select data-directory-filter="sort"><option value="popular"${filters.sort === "popular" ? " selected" : ""}>Paling populer</option><option value="newest"${filters.sort === "newest" ? " selected" : ""}>Terbaru</option><option value="az"${filters.sort === "az" ? " selected" : ""}>A–Z</option></select></label>`;
      return `${searchBar}${quickPillsMarkup(route, styles)}<div class="catalogue-filter" data-directory-filters${filtersOpen ? "" : " hidden"}>${panelInner}</div>`;
    }

    function filteredEntries(route) {
      syncFilters();
      const state = getState();
      let source = route.key === "products" ? [...state.products] : route.key === "journal" ? [...state.articles] : route.key === "comootd" ? state.looks.filter((item) => item.publisherType !== "curator" && !item.curator?.handle) : route.key === "curators" ? state.looks.filter((item) => item.publisherType === "curator" || item.curator?.handle) : [...state.looks];
      if (route.key === "style") source = source.filter((item) => (item.styles || []).some((style) => String(style).toLowerCase() === String(route.styleName).toLowerCase()));
      if (route.key === "journal") return source;
      const q = filters.q.trim().toLowerCase();
      if (q) source = source.filter((item) => [item.title,item.name,item.gender,item.genderTarget,item.badge,item.category,productCategories[item.category],item.curator?.displayName,item.curator?.handle,...(item.styles || []),...(item.variants || []).flatMap((variant) => [variant.name,variant.hex])].filter(Boolean).join(" ").toLowerCase().includes(q));
      if (filters.gender !== "all") source = source.filter((item) => (item.gender || ({ pria:"Pria", wanita:"Wanita", unisex:"Uniseks" }[item.genderTarget])) === filters.gender);
      if (route.key === "products" && filters.category !== "all") source = source.filter((item) => (item.category || "other") === filters.category);
      if (route.key === "products" && filters.marketplace !== "all") source = source.filter((item) => marketplaceOf(item) === filters.marketplace);
      if (route.key === "products" && filters.price !== "all") source = source.filter((item) => { const price = Number(item.price || 0); return filters.price === "under100" ? price < 100000 : filters.price === "100to250" ? price >= 100000 && price < 250000 : filters.price === "250to500" ? price >= 250000 && price < 500000 : price >= 500000; });
      if (route.key !== "products" && filters.style !== "all") source = source.filter((item) => (item.styles || []).includes(filters.style));
      if (filters.sort === "az") source.sort((a,b) => String(a.title || a.name).localeCompare(String(b.title || b.name),"id"));
      else if (filters.sort === "newest") source.sort((a,b) => String(b.publishedAt || b.createdAt || "").localeCompare(String(a.publishedAt || a.createdAt || "")));
      else source.sort((a,b) => Number(b.popularity || 0) - Number(a.popularity || 0));
      return source;
    }

    function setMetaContent(id, value) { const node = doc.getElementById(id); if (node) node.setAttribute("content", value); }
    function updateMetadata(route) {
      const canonical = new URL(pager.canonical());
      const title = `${route.title} | COMOOTD${pager.page()>1 ? ` · Page ${pager.page()}` : ""}`;
      doc.title = title;
      doc.getElementById("pageTitle")?.replaceChildren(title);
      doc.getElementById("canonicalUrl")?.setAttribute("href", canonical.href);
      setMetaContent("pageDescription", route.deck); setMetaContent("openGraphType", "website"); setMetaContent("openGraphTitle", title);
      setMetaContent("openGraphDescription", route.deck); setMetaContent("openGraphUrl", canonical.href); setMetaContent("twitterCard", "summary");
      setMetaContent("twitterTitle", title); setMetaContent("twitterDescription", route.deck);
      doc.getElementById("openGraphImage")?.remove(); doc.getElementById("twitterImage")?.remove();
    }

    let rendering = false;
    function render() {
      if(rendering) return Boolean(readRoute());
      rendering=true;
      try { return renderView(); } finally { rendering=false; }
    }
    function renderView() {
      const route = readRoute();
      const layer = ensureLayer();
      if (!route) { if (renderedPath) remember(); renderedPath = ""; layer.classList.remove("is-open"); layer.innerHTML = ""; doc.body.classList.remove("catalogue-route-open"); return false; }
      syncFilters();
      const nextPath = path() + browserWindow.location.search;
      const scroll = renderedPath === nextPath ? layer.scrollTop : suspendedPath === nextPath ? views.get(nextPath)?.scroll || 0 : 0;
      const focused = doc.activeElement;
      const focusedFilter = focused?.getAttribute?.("data-directory-filter");
      const caret = focusedFilter === "q" ? focused.selectionStart : null;
      const paginated = true;
      const requestKey = JSON.stringify([path(),pager.page(),filters]);
      let result = pages.get(requestKey);
      if(result) options.onPage?.(result.catalogue);
      if (paginated && options.loadPage && !result && loadingKey !== requestKey) {
        loadingKey = requestKey; pageError = "";
        options.loadPage(route.key,pager.page(),{ ...filters, ...(route.styleName ? {style:route.styleName} : {}) }).then(value => {
          pages.set(requestKey,value);
          if (pages.size>5) pages.delete(pages.keys().next().value);
          if (JSON.stringify([path(),pager.page(),pager.readFilters(defaults)])!==requestKey) return;
          options.onPage?.(value.catalogue);
          if (value.page!==pager.page()) browserWindow.history.replaceState(browserWindow.history.state,"",pager.url(value.page));
          render();
        }).catch(error => {
          if (JSON.stringify([path(),pager.page(),pager.readFilters(defaults)])!==requestKey) return;
          pageError = "Katalog belum berhasil dimuat. Coba lagi.";
          console.warn("Directory page failed",error); render();
        });
      }
      const all = paginated && options.loadPage ? [] : filteredEntries(route);
      if (!result) result = { total:all.length,page:Math.min(pager.page(),Math.max(1,Math.ceil(all.length/24))),pageSize:24,entries:all };
      const source = paginated ? options.loadPage ? result.entries : all.slice((result.page-1)*24,result.page*24) : all;
      const content = route.key === "products" ? source.map(productCard).join("") : route.key === "journal" ? source.map(journalCard).join("") : source.map(lookCard).join("");
      const className = route.key === "products" ? "catalogue-product-grid" : route.key === "journal" ? "catalogue-journal-grid" : "catalogue-look-grid";
      const tabs = (route.key === "products" || route.key === "journal")
        ? ""
        : `<nav class="catalogue-route-tabs" aria-label="Pilihan katalog"><a href="/looks" class="${route.key === "looks" ? "is-active" : ""}">All Looks</a><a href="/looks/comootd" class="${route.key === "comootd" ? "is-active" : ""}">By COMOOTD</a><a href="/looks/curators" class="${route.key === "curators" ? "is-active" : ""}">By Curators</a>${route.key === "style" ? `<span class="is-active">${esc(route.styleName)}</span>` : ""}</nav>`;
      const headingExtra = route.key === "journal" ? `<p class="catalogue-route-deck">${esc(route.deck)}</p>` : "";
      layer.innerHTML = `<div class="catalogue-route-shell">${routeBar()}<main class="catalogue-route-body"><div class="catalogue-route-heading catalogue-route-heading--compact"><div class="catalogue-route-title-row"><h1>${esc(route.title)}</h1>${route.key !== "journal" ? `<span class="catalogue-result-count">${source.length} hasil</span>` : ""}</div>${headingExtra}</div>${tabs}${filterMarkup(route)}<section class="${className}">${content || `<p class="catalogue-empty">Belum ada konten yang cocok dengan filter ini.</p>`}</section></main></div>`;
      layer.classList.add("is-open"); doc.body.classList.add("catalogue-route-open"); updateMetadata(route);
      layer.querySelectorAll(`.${className} img`).forEach((img,index)=>{img.loading=index<4?"eager":"lazy";img.decoding="async";});
      if (paginated) {
        const count = layer.querySelector(".catalogue-result-count");
        if (count) count.textContent = result.total ? `${result.total} hasil` : "0 hasil";
        layer.querySelector("main")?.insertAdjacentHTML("beforeend",pager.markup(result.page,result.total,result.pageSize));
        if (options.loadPage && !pages.has(requestKey)) {
          const grid = layer.querySelector(`.${className}`);
          const skeletonCard = route.key === "journal"
            ? '<article class="catalogue-skeleton-card is-journal" aria-hidden="true"><span class="skel-media"></span><span class="skel-line skel-short"></span><span class="skel-line"></span></article>'
            : `<article class="catalogue-skeleton-card${route.key === "products" ? " is-square" : ""}" aria-hidden="true"><span class="skel-media"></span><span class="skel-line"></span><span class="skel-line skel-short"></span></article>`;
          grid.innerHTML = pageError
            ? '<div class="directory-error" role="alert">Katalog belum berhasil dimuat. <button type="button" data-page-retry>Coba lagi</button></div>'
            : `${Array.from({ length: route.key === "journal" ? 3 : 6 }, () => skeletonCard).join("")}<p class="sr-only" role="status">Memuat katalog…</p>`;
          grid.setAttribute("aria-busy", String(!pageError));
          if (count) count.textContent = "";
          grid.querySelector("[data-page-retry]")?.addEventListener("click",()=>{loadingKey="";render();});
        } else {
          layer.querySelector(`.${className}`)?.removeAttribute("aria-busy");
        }
      }
      renderedPath = nextPath;
      suspendedPath = "";
      const empty = layer.querySelector(".catalogue-empty");
      if (empty) {
        const activeFilters = Object.keys(defaults).some((key) => filters[key] !== defaults[key]);
        empty.textContent = activeFilters ? "Tidak ada hasil yang cocok. Coba kata lain atau reset filter." : "Konten sedang disiapkan. Kamu bisa memeriksa kembali nanti.";
      }
      if (focusedFilter) {
        const control = layer.querySelector(`[data-directory-filter="${focusedFilter}"]`);
        control?.focus({ preventScroll:true });
        if (caret !== null) control?.setSelectionRange(caret, caret);
      }
      layer.scrollTop = scroll;
      return true;
    }

    function setFilter(name, value) { syncFilters(); if (Object.prototype.hasOwnProperty.call(filters, name)) filters[name] = String(value || ""); pager.writeFilters(filters,defaults); }

    return { readRoute, ensureLayer, render, setFilter, filteredEntries, remember };
  }

  window.COMOOTDCatalogueDirectory = Object.freeze({ create });
})();

(() => {
  "use strict";

  function create({ safeImage, esc, tones: TONES, lookAttribution }) {
    function productArt(productItem, variant, small = false, detail = false) {
      const img = safeImage(variant?.image || productItem?.image);
      const frame = "image-frame--square";
      if (img) return `<div class="product-art ${frame} ${small ? "is-small" : ""}"><img ${detail?'':window.COMOOTDImageOptimizer?.attributes(img,small?'120px':undefined)||''} src="${esc(img)}" width="400" height="400" loading="${detail ? "eager" : "lazy"}" decoding="async" alt="${esc(`${productItem?.name || "Produk"} ${variant?.name || ""}`.trim())}" /></div>`;
      const bg = variant?.hex ? blendHex(variant.hex, "#e7e1da", .55) : productItem?.artBg || "#d5ccc3";
      const ink = variant?.hex || productItem?.artInk || "#242220";
      return `<div class="product-art ${frame} ${small ? "is-small" : ""}" style="--product-bg:${esc(bg)};--product-ink:${esc(ink)}"><span class="product-code meta">${esc(productItem?.category || "COMOOTD")}</span><span class="garment"></span></div>`;
    }
    function blendHex(a, b, weight) {
      const toRgb = (hex) => { const raw = hex.replace("#", ""); const full = raw.length === 3 ? raw.split("").map((c) => c+c).join("") : raw; return [0,2,4].map((i) => parseInt(full.slice(i,i+2),16)); };
      try { const x=toRgb(a), y=toRgb(b); const rgb=x.map((n,i)=>Math.round(n*(1-weight)+y[i]*weight)); return `#${rgb.map((n)=>n.toString(16).padStart(2,"0")).join("")}`; } catch { return "#d5ccc3"; }
    }
    function lookMediaEntries(lookItem) {
      const values=Array.isArray(lookItem?.media) ? lookItem.media : [];
      const sources=values.length ? values : [{image:lookItem?.coverImage,alt:lookItem?.coverAlt || ""}];
      const seen=new Set();
      return sources.map((entry)=>({ image:safeImage(entry?.image || entry?.url || entry?.path), alt:String(entry?.alt || entry?.altText || "").trim() })).filter((entry)=>{
        if(!entry.image || seen.has(entry.image)) return false;
        seen.add(entry.image); return true;
      }).slice(0,3);
    }
    function lookVisual(lookItem, detail = false) {
      const media=lookMediaEntries(lookItem);
      if (media.length) {
        const primary=media[0];
        const isHero = detail === "hero";
        const eagerAttrs = isHero ? ' fetchpriority="high" loading="eager" decoding="async"' : detail ? ' loading="eager" decoding="async"' : ' loading="lazy" decoding="async"';
        if (detail === true && media.length > 1) {
          const slides = media.map((entry, idx) => `<div class="look-carousel-slide${idx === 0 ? " is-active" : ""}"><img class="look-media-collage__primary" src="${esc(entry.image)}" width="600" height="800" alt="${esc(entry.alt || `Foto ${idx + 1} look ${lookItem.title}`)}" loading="${idx === 0 ? "eager" : "lazy"}" decoding="async" /></div>`).join("");
          const dots = media.map((_, idx) => `<button type="button" class="look-carousel-dot${idx === 0 ? " is-active" : ""}" data-carousel-dot="${idx}" aria-label="Foto ${idx + 1}"></button>`).join("");
          return `<div class="look-detail-carousel" data-look-carousel data-carousel-index="0"><div class="look-carousel-track">${slides}</div><button class="look-carousel-nav look-carousel-prev" type="button" data-carousel-move="-1" aria-label="Foto sebelumnya">‹</button><button class="look-carousel-nav look-carousel-next" type="button" data-carousel-move="1" aria-label="Foto berikutnya">›</button><span class="look-carousel-counter" data-carousel-counter>1 / ${media.length}</span><div class="look-carousel-dots">${dots}</div></div>`;
        }
        const support=media.slice(1).map((entry, idx)=>`<img ${detail?'':window.COMOOTDImageOptimizer?.attributes(entry.image)||''} src="${esc(entry.image)}" width="600" height="800" alt="${esc(entry.alt || `Foto ${idx + 2} look ${lookItem.title}`)}" loading="lazy" decoding="async" />`).join("");
        return `<div class="look-media-collage" data-count="${media.length}"><img class="look-media-collage__primary" ${detail?'':window.COMOOTDImageOptimizer?.attributes(primary.image)||''} src="${esc(primary.image)}" width="600" height="800" alt="${esc(primary.alt || `Foto look ${lookItem.title}`)}"${eagerAttrs} />${support ? `<span class="look-media-collage__support">${support}</span>` : ""}</div>`;
      }
      const tone = TONES[lookItem.tone] || TONES.carbon;
      return `<div class="look-art ${lookItem.createdOrder % 2 === 0 ? "flip" : ""} ${tone.light ? "light" : ""}" style="--art-bg:${tone.bg};--art-accent:${tone.accent};--garment:${tone.garment};--bottom:${tone.bottom};--figure:${tone.figure};--skin:${tone.skin};--skin-dark:${tone.skinDark};--hair:${tone.hair};--art-label:${tone.label};">
        <span class="art-index meta">COMOOTD LOOK</span><span class="stripe"></span>
        <div class="figure secondary" aria-hidden="true"><span class="hair"></span><span class="head"></span><span class="neck"></span><span class="body"></span><span class="arm left"></span><span class="arm right"></span><span class="leg left"></span><span class="leg right"></span></div>
        <div class="figure" aria-hidden="true"><span class="hair"></span><span class="head"></span><span class="neck"></span><span class="body"></span><span class="arm left"></span><span class="arm right"></span><span class="leg left"></span><span class="leg right"></span></div>
        <span class="art-caption meta">${esc(lookAttribution(lookItem))}</span>
      </div>`;
    }

    return Object.freeze({ productArt, blendHex, lookMediaEntries, lookVisual });
  }

  window.COMOOTDCatalogMedia = Object.freeze({ create });
})();

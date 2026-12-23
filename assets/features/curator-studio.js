/*
 * COMOOTD Curator experience.
 * The catalogue stays a plain HTML app; this module adds the contributor layer
 * without taking ownership of the existing admin Studio.
 */
(() => {
  "use strict";

  if (window.__COMOOTD_CURATOR_EXPERIENCE__) return;
  window.__COMOOTD_CURATOR_EXPERIENCE__ = true;

  const ROUTE_ROOT = "/curators";
  const DEFAULT_QUOTA = 30;
  const MIN_REFERENCES = 1;
  const MAX_REFERENCES = 5;
  const TRASH_ICON = `<svg class="curator-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/></svg>`;
  // The existing database still stores a tone for every Look. New curator
  // submissions keep this as an internal fallback, without making visual tone
  // another decision the curator has to make in the editor.
  const DEFAULT_LOOK_TONE = "carbon";
  const HEART_ICON = `<svg class="curator-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>`;
  const HEART_MINI_ICON = `<svg class="curator-mini-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>`;
  const SHARE_ICON = `<svg class="curator-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m21 3-7.7 18-3.15-7.15L3 10.7 21 3Z"/><path d="m10.15 13.85 4.35-4.35"/></svg>`;
  const ARROW_ICON = `<svg class="curator-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const BACK_ICON = `<svg class="curator-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`;
  const SEARCH_ICON = `<svg class="dir-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
  const FILTER_ICON = `<svg class="dir-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>`;
  const SOCIAL_LABELS = {
    instagram: "Instagram",
    tiktok: "TikTok",
    pinterest: "Pinterest",
    youtube: "YouTube",
    website: "Website"
  };
  const SOCIAL_ICONS = {
    instagram: `<svg class="curator-social-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="is-filled" cx="17.4" cy="6.6" r="1"/></svg>`,
    tiktok: `<svg class="curator-social-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 3v11.2a4.6 4.6 0 1 1-4-4.56"/><path d="M14.2 3c.55 3.05 2.2 4.65 5.2 4.9"/></svg>`,
    pinterest: `<svg class="curator-social-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 21c.8-2.6 1.4-4.4 1.9-7.1-.4-.8-.5-1.8-.2-2.8.4-1.4 1.4-2.3 2.5-2 1 .3 1.3 1.4.9 2.7-.4 1.6-1.1 3.3.4 3.6 1.4.3 2.9-1.5 3.3-3.7.6-3.3-1.9-5.8-5.5-5.8-4 0-6.2 2.9-6.2 5.9 0 1.1.4 2.3 1.3 3.1"/><circle cx="12" cy="12" r="9"/></svg>`,
    youtube: `<svg class="curator-social-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="4"/><path class="is-filled" d="m10 9 5 3-5 3Z"/></svg>`,
    website: `<svg class="curator-social-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3c2.2 2.45 3.35 5.45 3.35 9S14.2 18.55 12 21M12 3C9.8 5.45 8.65 8.45 8.65 12S9.8 18.55 12 21"/></svg>`
  };
  const PRODUCT_CATEGORIES = [
    ["top", "Atasan"], ["bottom", "Bawahan"], ["outerwear", "Outerwear"],
    ["dress", "Dress / Set"], ["footwear", "Sepatu"], ["bag", "Tas"],
    ["accessory", "Aksesori"], ["hijab", "Hijab"], ["jewelry", "Perhiasan"], ["other", "Lainnya"]
  ];
  const MARKETPLACES = {
    shopee: { label:"Shopee", placeholder:"https://shopee.co.id/..." },
    tiktok_shop: { label:"TikTok Shop", placeholder:"https://www.tiktok.com/..." },
    website: { label:"Website", placeholder:"https://brand.com/product/..." }
  };
  // Keep these in lock-step with the public COMOOTD filter taxonomy. A curator
  // can only publish with the same language that visitors can actually search.
  const STYLE_OPTIONS = [
    "Clean", "Casual", "Formal", "Streetwear", "Modest",
    "Sporty", "Vintage", "Korean-inspired", "Workwear", "Party"
  ];
  const COLOR_OPTIONS = [
    ["Hitam", "#151515"], ["Putih", "#F7F7F2"], ["Ivory", "#F1EBDD"],
    ["Cream", "#E8D9C5"], ["Beige", "#CBB89D"], ["Taupe", "#988477"],
    ["Cokelat", "#704B38"], ["Abu-abu", "#8B8D8F"], ["Charcoal", "#3F4143"],
    ["Navy", "#1D2942"], ["Biru", "#4F73A1"], ["Denim", "#6E87A5"],
    ["Merah", "#A43A32"], ["Burgundy", "#6D2635"], ["Pink", "#D8A3AD"],
    ["Oranye", "#C86B32"], ["Kuning", "#D4AE3B"], ["Hijau", "#52705A"],
    ["Olive", "#6C7047"], ["Ungu", "#765A83"], ["Silver", "#B9BBC0"],
    ["Gold", "#B89A52"], ["Multicolor", "#B8AEA1"]
  ];
  const PERSONAL_PROFILE_TAG_OPTIONS = [
    "Stylist", "Fashion Creator", "Content Creator", "Creative Director",
    "Photographer", "Model", "Designer", "Writer", "Visual Artist",
    "Fashion Student", "Brand / Marketing", "Marketing", "Student",
    "Fashion Enthusiast", "Hardworker", "Minimalist", "Thrift Hunter",
    "Sneakerhead", "Style Explorer", "Wardrobe Curator"
  ];
  const PRODUCT_BADGE_OPTIONS = [
    "COMOOTD Pick", "Wardrobe Staple", "Statement Piece", "Layering Essential",
    "Occasion Ready", "New Find", "Best Value"
  ];
  const state = {
    catalogue: { looks: [], curators: [] },
    user: null,
    curator: null,
    application: null,
    liked: new Set(),
    followedCuratorIds: null,
    studioTab: "looks",
    editingLook: null,
    routeOpen: false,
    refreshVersion: 0,
    initialTitle: document.title,
    renderedRoutePath: "",
    toastTimer: 0
  };
  const curatorFilters = { q:"", tag:"all", sort:"popular" };
  const curatorFilterDefaults = { ...curatorFilters };
  let curatorFiltersOpen = false;
  const profileFilters = { style:"all" };
  const profileFilterDefaults = { ...profileFilters };
  const directoryPages = new Map(), directoryPending = new Set(), routeScroll = new Map(), curatorStyleCache = new Map();
  let directoryResult = null, profileResult = null;
  const pagination = window.COMOOTDPagination;
  function mergeCatalogue(catalogue) {
    if (!catalogue) return;
    for (const key of ["looks","products","curators","articles"]) {
      const map = new Map(asArray(state.catalogue[key]).map(entry=>[entry.id || entry.userId,entry]));
      asArray(catalogue[key]).forEach(entry=>map.set(entry.id || entry.userId,entry));
      state.catalogue[key]=[...map.values()];
    }
    window.dispatchEvent(new CustomEvent("comootd:catalogue-page",{detail:catalogue}));
  }
  async function fetchRouteData(route,key) {
    directoryPending.add(key);
    try {
      let result;
      if (route.type==="directory") result=await cloud().loadDirectoryPage("directory-curators",pagination.page(),{...curatorFilters});
      else {
        const catalogue=await cloud().loadPublicContent("curator",route.handle);
        const curator=catalogue?.curators?.[0];
        const lookFilters={ creator:curator?.userId || "", sort:"newest" };
        if (profileFilters.style && profileFilters.style !== "all") lookFilters.style = profileFilters.style;
        result=curator ? await cloud().loadDirectoryPage("looks",pagination.page(),lookFilters) : {entries:[],total:0,page:1,pageSize:24,catalogue:{},missing:true};
        if(curator) {
          result.catalogue.curators=[...result.catalogue.curators.filter(c=>c.id!==curator.id),curator];
          if (!lookFilters.style) {
            const discovered = [...new Set(asArray(result.entries).flatMap((entry) => normaliseLook(entry).styles || []))];
            if (discovered.length) curatorStyleCache.set(route.handle, [...new Set([...(curatorStyleCache.get(route.handle) || []), ...discovered])]);
          }
        }
      }
      directoryPages.set(key,result);
      if(directoryPages.size>8) directoryPages.delete(directoryPages.keys().next().value);
    } catch(error) {
      console.warn("Curator directory load failed",error);
      directoryPages.set(key,{error:true});
    } finally {
      directoryPending.delete(key);
      if(location.pathname+location.search===key) {
        const result=directoryPages.get(key);
        if(result && !result.error && result.page!==pagination.page()) {
          history.replaceState(history.state,"",pagination.url(result.page));
          directoryPages.set(location.pathname+location.search,result);
        }
        renderRoute();
      }
    }
  }

  const esc = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", "\"": "&quot;"
  }[char]));
  const asArray = (value) => Array.isArray(value) ? value : (value ? [value] : []);
  const compact = (value) => String(value ?? "").trim().replace(/\s+/g, " ");
  const tagList = (value, maximum = 12) => [...new Set(asArray(value)
    .flatMap((entry) => String(entry ?? "").split(","))
    .map(compact)
    .filter(Boolean))].slice(0, maximum);
  const plural = (amount, word) => `${amount} ${word}${amount === 1 ? "" : "s"}`;
  const optionMap = (options) => new Map(options.map((option) => [option.toLowerCase(), option]));
  function controlledTagList(value, options, maximum = 3) {
    const allowed = optionMap(options);
    return [...new Set(tagList(value, options.length)
      .map((tag) => allowed.get(tag.toLowerCase()))
      .filter(Boolean))].slice(0, maximum);
  }
  function controlledTagPickerMarkup({ name, options, selected, maximum = 3, label, note = "" }) {
    // Preserve existing choices until the curator explicitly replaces them.
    const preserved = tagList(selected, 24);
    const available = [...new Set([...options, ...preserved])];
    const chosen = new Set(controlledTagList(selected, available, available.length));
    return `<fieldset class="curator-choice-picker" data-curator-choice-picker data-max-selections="${maximum}">
      <legend>${esc(label)} <span data-curator-choice-count>${chosen.size} / ${maximum}</span></legend>
      <div class="curator-choice-list" hidden>${available.map((option) => `<label class="curator-choice${chosen.has(option) ? " is-selected" : ""}"><input type="checkbox" name="${esc(name)}" value="${esc(option)}" data-style-current="${options.includes(option)}"${chosen.has(option) ? " checked" : ""} /><span>${esc(option)}</span></label>`).join("")}</div>
      ${note ? `<p class="curator-file-note">${esc(note)}</p>` : ""}
    </fieldset>`;
  }
  function controlledValuesFromForm(form, name, options, maximum = 3) {
    const values = [...(form?.querySelectorAll(`input[name="${name}"]:checked`) || [])].map((input) => input.value);
    return controlledTagList(values, options, maximum);
  }
  function activeStyleOptions() {
    const remote = asArray(state.catalogue.styleTags || state.catalogue.style_tags)
      .map((item) => compact(typeof item === "string" ? item : item?.name))
      .filter(Boolean);
    return remote.length ? [...new Set(remote)] : STYLE_OPTIONS;
  }
  function curatorProfileTagOptions() {
    return [...new Set([...activeStyleOptions(), ...PERSONAL_PROFILE_TAG_OPTIONS])];
  }
  function normaliseCustomStyleTag(value) {
    const tag = compact(value).slice(0, 48);
    return tag && /[\p{L}\p{N}]/u.test(tag) ? tag : "";
  }
  function normaliseLookStyleTags(value, maximum = 3) {
    const presets = optionMap(activeStyleOptions());
    const seen = new Set();
    const output = [];
    tagList(value, 24).forEach((rawTag) => {
      const tag = presets.get(rawTag.toLowerCase()) || "";
      const key = tag.toLowerCase();
      if (!tag || seen.has(key) || output.length >= maximum) return;
      seen.add(key);
      output.push(tag);
    });
    return output;
  }
  function lookStylePickerMarkup(selected = []) {
    const selectedStyles = normaliseLookStyleTags(selected, 3);
    return `<div data-curator-look-style-field>${controlledTagPickerMarkup({ name:"styles", options:activeStyleOptions(), selected:selectedStyles, maximum:3, label:"Tag style", note:"Pilih maksimal 3 tag resmi COMOOTD. Style baru hanya dapat dibuat oleh admin." })}</div>`;
  }

  function cloud() { return window.SISIPCloud || null; }
  function publicImage(path) {
    const value = compact(path);
    if (!value) return "";
    if (/^https?:\/\//i.test(value) || value.startsWith("data:image/")) return value;
    try { return typeof cloud()?.publicUrl === "function" ? cloud().publicUrl(value) : value; } catch { return value; }
  }
  function imageAspect(value, fallback = "portrait") {
    const source = compact(value).toLowerCase();
    if (source === "square" || /(?:^|[\/_.-])square(?:[\/_.-]|$)/.test(source)) return "square";
    if (source === "portrait" || /(?:^|[\/_.-])portrait(?:[\/_.-]|$)/.test(source)) return "portrait";
    return fallback === "square" ? "square" : "portrait";
  }
  function preparedImageFile(input) {
    if (!input?.files?.length && input?._draftPhoto?.file) {
      if (!input._draftPhoto.ready) throw new Error("Lanjutkan crop foto dari draf terlebih dahulu.");
      return input._draftPhoto.file;
    }
    if (!input?.files?.length) return null;
    const cropper = window.COMOOTDImageCropper;
    if (!cropper) return input.files[0];
    const prepared = cropper.getFile(input);
    if (!prepared) throw new Error("Selesaikan pengaturan crop foto terlebih dahulu.");
    return prepared;
  }
  function selectedImageAspect(input, fallback = "portrait") {
    if (!input?.files?.length && input?._draftPhoto) return imageAspect(input._draftPhoto.aspect, fallback);
    return imageAspect(window.COMOOTDImageCropper?.getAspect?.(input), fallback);
  }
  function bindImageCropper(input, options) {
    if (input && window.COMOOTDImageCropper?.bind) window.COMOOTDImageCropper.bind(input, options);
  }
  function optionalMetric(value, minimum, maximum, decimals = 0) {
    const source = compact(value);
    if (!source) return null;
    const numeric = Number(source);
    if (!Number.isFinite(numeric) || numeric < minimum || numeric > maximum) return null;
    const factor = 10 ** decimals;
    return Math.round(numeric * factor) / factor;
  }
  function truthyFlag(value) {
    if (value === true) return true;
    return ["1", "true", "yes", "on"].includes(compact(value).toLowerCase());
  }
  function stripPublicMediaPrefix(value) {
    const raw = compact(value);
    if (!raw) return "";
    const marker = "/storage/v1/object/public/sisip-media/";
    const idx = raw.indexOf(marker);
    if (idx >= 0) {
      const after = raw.slice(idx + marker.length).split(/[?#]/)[0];
      try { return decodeURIComponent(after).replace(/^\/+/, ""); } catch { return after.replace(/^\/+/, ""); }
    }
    return raw;
  }
  function normaliseGalleryEntry(raw, fallbackAspect = "portrait") {
    if (typeof raw === "string") {
      const path = stripPublicMediaPrefix(raw);
      return path ? { path, aspect: imageAspect("", fallbackAspect), alt: "" } : null;
    }
    if (!raw || typeof raw !== "object") return null;
    const path = stripPublicMediaPrefix(raw.path || raw.imagePath || raw.image_path || raw.currentPath || raw.current_path || raw.coverImagePath || raw.cover_image_path || raw.image || raw.url || raw.imageUrl || raw.image_url || raw.coverImage || "");
    if (!path) return null;
    return {
      id: compact(raw.id || raw.imageId || raw.image_id || ""),
      path,
      aspect: imageAspect(raw.aspect || raw.imageAspect || raw.image_aspect || raw.coverAspect || raw.cover_aspect, fallbackAspect),
      alt: compact(raw.alt || raw.imageAlt || raw.image_alt || raw.coverAlt || raw.cover_alt || "")
    };
  }
  function normaliseLookGallery(raw = {}, coverImage = "", coverAspect = "portrait") {
    const source = raw.media ?? raw.gallery ?? raw.galleryImages ?? raw.gallery_images ?? raw.lookImages ?? raw.look_images ?? raw.images ?? [];
    const entries = Array.isArray(source) ? source : (Array.isArray(source?.images) ? source.images : asArray(source));
    const output = [];
    const paths = new Set();
    const add = (entry) => {
      const normalised = normaliseGalleryEntry(entry, coverAspect);
      if (!normalised || paths.has(normalised.path)) return;
      paths.add(normalised.path);
      output.push(normalised);
    };
    entries.forEach(add);
    if (coverImage) {
      const coverNormalised = normaliseGalleryEntry({ path: coverImage, aspect: coverAspect, alt: raw.coverAlt || raw.cover_alt || raw.title || "" }, coverAspect);
      if (coverNormalised && !paths.has(coverNormalised.path)) {
        paths.add(coverNormalised.path);
        output.unshift(coverNormalised);
      }
    }
    return output.slice(0, 3);
  }
  function initials(value) {
    const chars = compact(value).split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("");
    return chars.toUpperCase() || "CO";
  }
  function imageMarkup(path, alt, className, fallbackName) {
    const src = publicImage(path);
    const isAvatar = /\bavatar\b/i.test(String(className || ""));
    const dims = isAvatar ? 'width="88" height="88"' : 'width="600" height="800"';
    return src
      ? `<img class="${className}" src="${esc(src)}" ${dims} alt="${esc(alt || "")}" loading="lazy" decoding="async" />`
      : `<div class="${className}-fallback" aria-hidden="true">${esc(initials(fallbackName || alt))}</div>`;
  }
  function normaliseSocialLinks(raw) {
    const source = raw?.socialLinks || raw?.social_links || raw?.contributor_social_links || raw?.socials || raw || [];
    const output = [];
    if (Array.isArray(source)) {
      source.forEach((entry) => {
        const platform = compact(entry?.platform || entry?.type).toLowerCase();
        const url = compact(entry?.url || entry?.href);
        if (platform && url) output.push({ platform, url });
      });
    } else if (source && typeof source === "object") {
      Object.entries(source).forEach(([platform, url]) => {
        const value = compact(typeof url === "object" ? url?.url : url);
        if (value) output.push({ platform: compact(platform).toLowerCase(), url: value });
      });
    }
    return output.filter((entry, index, items) => /^[a-z0-9_-]+$/.test(entry.platform) && /^https:\/\//i.test(entry.url) && items.findIndex((item) => item.platform === entry.platform) === index);
  }
  function normaliseCurator(raw = {}) {
    const profile = raw.profile || raw.profiles || raw.user_profile || {};
    const bodyMetrics = raw.bodyMetrics || raw.body_metrics || profile.bodyMetrics || profile.body_metrics || {};
    const userId = raw.userId || raw.user_id || raw.id || profile.id || "";
    const displayName = compact(raw.displayName || raw.display_name || profile.displayName || profile.display_name || raw.name || "") || "COMOOTD Curator";
    const handle = compact(raw.handle || raw.username || "").replace(/^@+/, "").toLowerCase();
    return {
      raw,
      lookCount: raw.lookCount,
      totalLikes: raw.totalLikes,
      coverImagePath: raw.coverImagePath,
      userId: String(userId || ""),
      handle,
      displayName,
      avatarPath: raw.avatarPath || raw.avatar_path || profile.avatarPath || profile.avatar_path || "",
      bio: compact(raw.bio || raw.description || ""),
      jobTags: controlledTagList(raw.jobTags ?? raw.job_tags ?? raw.tags, curatorProfileTagOptions(), 5),
      trustLevel: compact(raw.trustLevel ?? raw.trust_level ?? "emerging").toLowerCase(),
      followerCount: Math.max(0, Number(raw.followerCount ?? raw.follower_count ?? 0) || 0),
      heightCm: optionalMetric(raw.heightCm ?? raw.height_cm ?? bodyMetrics.heightCm ?? bodyMetrics.height_cm ?? bodyMetrics.height, 100, 250),
      weightKg: optionalMetric(raw.weightKg ?? raw.weight_kg ?? bodyMetrics.weightKg ?? bodyMetrics.weight_kg ?? bodyMetrics.weight, 25, 300, 1),
      bodyMetricsPublic: truthyFlag(raw.bodyMetricsPublic ?? raw.body_metrics_public ?? bodyMetrics.public ?? bodyMetrics.isPublic),
      socials: normaliseSocialLinks(raw),
      isActive: raw.isActive ?? raw.is_active ?? true,
      maxPublishedLooks: Number(raw.maxPublishedLooks ?? raw.max_published_looks ?? DEFAULT_QUOTA) || DEFAULT_QUOTA
    };
  }
  function normaliseReference(raw = {}) {
    const rawLinks = asArray(raw.marketplaceLinks || raw.marketplace_links)
      .map((link) => ({
        id: String(link?.id || ""),
        marketplace: compact(link?.marketplace || link?.affiliatePlatform || link?.affiliate_platform || ""),
        affiliateUrl: compact(link?.affiliateUrl || link?.affiliate_url || link?.url || ""),
        label: compact(link?.label || ""),
        status: compact(link?.status || "active"),
        isPrimary: Boolean(link?.isPrimary ?? link?.is_primary)
      }))
      .filter((link) => link.marketplace && link.affiliateUrl && link.status !== "disabled")
      .sort((left, right) => Number(right.isPrimary) - Number(left.isPrimary));
    const legacyPlatform = compact(raw.affiliatePlatform || raw.affiliate_platform || "shopee");
    const legacyUrl = compact(raw.affiliateUrl || raw.affiliate_url || raw.url || raw.link || "");
    const marketplaceLinks = rawLinks.length ? rawLinks : (legacyUrl ? [{ id:"", marketplace:legacyPlatform, affiliateUrl:legacyUrl, label:"", status:"active", isPrimary:true }] : []);
    const primaryLink = marketplaceLinks.find((link) => link.isPrimary) || marketplaceLinks[0] || { marketplace:legacyPlatform, affiliateUrl:legacyUrl };
    return {
      id: raw.id || "",
      productId: String(raw.productId || raw.product_id || ""),
      category: compact(raw.category || raw.category_label || "other") || "other",
      name: compact(raw.name || raw.productName || raw.product_name || raw.label || ""),
      colorLabel: compact(raw.colorLabel || raw.color_label || raw.variantName || raw.variant_name || ""),
      price: Number(raw.price ?? raw.priceIdr ?? raw.price_idr ?? 0) || 0,
      affiliatePlatform: primaryLink.marketplace || "shopee",
      affiliateUrl: primaryLink.affiliateUrl || "",
      marketplaceLinks
    };
  }
  function normaliseLook(raw = {}) {
    const creator = raw.creator || raw.contributor || raw.contributor_profile || raw.contributor_profiles || null;
    const coverPath = stripPublicMediaPrefix(raw.coverImagePath || raw.cover_image_path || raw.coverImage || raw.cover_image || "");
    const coverAspect = imageAspect(raw.coverAspect || raw.cover_aspect || raw.coverImageAspect || raw.cover_image_aspect, "portrait");
    const gallery = normaliseLookGallery(raw, coverPath, coverAspect);
    return {
      raw,
      id: String(raw.id || ""),
      creatorId: String(raw.creatorId || raw.creator_id || creator?.userId || creator?.user_id || ""),
      creator: creator ? normaliseCurator(creator) : null,
      title: compact(raw.title || "Untitled look") || "Untitled look",
      excerpt: compact(raw.excerpt || raw.description || ""),
      slug: compact(raw.slug || raw.id || ""),
      styles: normaliseLookStyleTags(raw.styles || raw.styleTags || raw.style_tags, 3),
      gender: compact(raw.gender || "Uniseks") || "Uniseks",
      tone: compact(raw.tone || raw.mood || ""),
      coverImage: coverPath || gallery[0]?.path || "",
      coverImagePath: coverPath || gallery[0]?.path || "",
      coverAspect,
      coverAlt: compact(raw.coverAlt || raw.cover_alt || raw.title || ""),
      gallery,
      status: compact(raw.status || "published").toLowerCase(),
      popularity: Number(raw.popularity || raw.likeCount || raw.like_count || 0) || 0,
      publishedAt: raw.publishedAt || raw.published_at || raw.createdAt || raw.created_at || "",
      items: asArray(raw.items || raw.look_reference_items || raw.referenceItems).map(normaliseReference).filter((item) => item.name || item.affiliateUrl || item.productId)
    };
  }
  function allCurators() {
    const byId = new Map();
    asArray(state.catalogue.curators).map(normaliseCurator).forEach((curator) => {
      if (curator.userId || curator.handle) byId.set(curator.userId || curator.handle, curator);
    });
    asArray(state.catalogue.looks).map(normaliseLook).forEach((look) => {
      if (look.creator) {
        const key = look.creator.userId || look.creator.handle;
        if (key && !byId.has(key)) byId.set(key, look.creator);
      }
    });
    return [...byId.values()].filter((curator) => curator.handle && curator.isActive !== false);
  }
  function allLooks() { return asArray(state.catalogue.looks).map(normaliseLook); }
  function curatorLooks(curator) {
    if (!curator) return [];
    return allLooks().filter((look) => look.status === "published" && (look.creatorId === curator.userId || look.creator?.handle === curator.handle));
  }
  function ownCuratorLooks() {
    if (!state.curator || !state.user) return [];
    const userId = String(state.user.id || "");
    return allLooks().filter((look) => look.creatorId === userId || look.creator?.userId === userId);
  }
  function publishedOwnLookCount() { return ownCuratorLooks().filter((look) => look.status === "published").length; }
  function cardImageForCurator(curator) {
    const latest = curatorLooks(curator).sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)))[0];
    return latest?.coverImage || curator.coverImagePath || curator.avatarPath || "";
  }
  function humanDate(value) {
    if (!value) return "Baru diterbitkan";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Baru diterbitkan" : date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }
  function safeHandle(handle) { return compact(handle).toLowerCase().replace(/[^a-z0-9_-]/g, ""); }
  function socialLabel(platform) { return SOCIAL_LABELS[platform] || platform; }
  function socialIcon(platform) { return SOCIAL_ICONS[platform] || SOCIAL_ICONS.website; }
  function categoryLabel(category) { return PRODUCT_CATEGORIES.find(([value]) => value === category)?.[1] || "Produk"; }
  function marketplaceFromUrl(value) {
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== "https:" || !parsed.hostname.includes(".")) return "";
      const host = parsed.hostname.toLowerCase();
      if (host === "shopee.co.id" || host.endsWith(".shopee.co.id") || host === "shope.ee") return "shopee";
      if (host === "tiktok.com" || host.endsWith(".tiktok.com")) return "tiktok_shop";
      return "website";
    } catch { return ""; }
  }
  function trustBadgeMarkup(curator, iconOnly = false) {
    const level = compact(curator?.trustLevel || "emerging").toLowerCase();
    const label = level === "editorial" ? "COMOOTD Editorial" : level === "verified" ? "Verified Curator" : "";
    if (!label) return "";
    if (iconOnly) return `<span class="curator-trust-badge curator-trust-badge--icon ${level === "editorial" ? "is-editorial" : ""}" role="img" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.75 14.2 5l3.14-.1.82 3.04 2.6 1.77-1.07 2.95 1.07 2.95-2.6 1.77-.82 3.04-3.14-.1L12 22.55l-2.2-2.23-3.14.1-.82-3.04-2.6-1.77 1.07-2.95-1.07-2.95 2.6-1.77.82-3.04L9.8 5 12 2.75Z"/><path d="m8.25 12.35 2.35 2.35 5.15-5.2"/></svg></span>`;
    if (level === "editorial") return `<span class="curator-trust-badge is-editorial">${label}</span>`;
    return `<span class="curator-trust-badge">${label}</span>`;
  }

  function ensureLayers() {
    if (!document.getElementById("curatorRouteLayer")) {
      const routeLayer = document.createElement("div");
      routeLayer.id = "curatorRouteLayer";
      routeLayer.className = "curator-route-layer";
      routeLayer.setAttribute("aria-live", "polite");
      document.body.append(routeLayer);
    }
    if (!document.getElementById("curatorStudioDialog")) {
      const studio = document.createElement("dialog");
      studio.id = "curatorStudioDialog";
      studio.className = "curator-studio-dialog";
      studio.setAttribute("aria-label", "COMOOTD Curator Studio");
      studio.addEventListener("close", () => { state.editingLook = null; });
      studio.addEventListener("cancel", (event) => {
        event.preventDefault();
        void window.COMOOTDLookDrafts.leave(studio.querySelector("[data-curator-look-form]")).then((allowed) => { if (allowed) studio.close(); });
      });
      document.body.append(studio);
    }
    if (!document.getElementById("curatorOnboardDialog")) {
      const onboard = document.createElement("dialog");
      onboard.id = "curatorOnboardDialog";
      onboard.className = "curator-onboard-dialog";
      onboard.setAttribute("aria-label", "Jadi Curator COMOOTD");
      onboard.innerHTML = onboardMarkup();
      document.body.append(onboard);
    }
    if (!document.getElementById("curatorToast")) {
      const toast = document.createElement("div");
      toast.id = "curatorToast";
      toast.className = "curator-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.append(toast);
    }
  }
  function showToast(message) {
    const toast = document.getElementById("curatorToast");
    if (!toast) return;
    clearTimeout(state.toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    state.toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3400);
  }

  function curatorCardMarkup(curator, index = 0, directory = false) {
    const cover = cardImageForCurator(curator);
    const looks = curatorLooks(curator);
    const lookCount = curator.lookCount ?? looks.length;
    const totalLikes = curator.totalLikes ?? looks.reduce((total, look) => total + look.popularity, 0);
    const cardBadge = trustBadgeMarkup(curator, true);
    if (!directory) {
      return `<article class="curator-card curator-card--compact">
        <div class="curator-compact-top">
          ${imageMarkup(curator.avatarPath, "", "curator-avatar", curator.displayName)}
          <div class="curator-compact-id">
            <div class="curator-compact-name-row">
              <h3 class="curator-card-name">${esc(curator.displayName)}</h3>
              ${cardBadge}
            </div>
            <p class="curator-card-handle">@${esc(curator.handle)}</p>
          </div>
        </div>
        ${curator.bio ? `<p class="curator-compact-bio">${esc(curator.bio)}</p>` : ""}
        <div class="curator-card-stats curator-compact-stats" aria-label="Statistik ${esc(curator.displayName)}"><span><strong>${compactCount(lookCount)}</strong><small>Looks</small></span><span><strong>${compactCount(totalLikes)}</strong><small>Likes</small></span><span><strong>${compactCount(curator.followerCount)}</strong><small>Followers</small></span></div>
        <a href="${ROUTE_ROOT}/${encodeURIComponent(curator.handle)}" data-curator-route="${esc(curator.handle)}" aria-label="Lihat kurasi ${esc(curator.displayName)}" class="curator-card-link"></a>
      </article>`;
    }
    const coverSrc = publicImage(cover);
    const banner = coverSrc
      ? `<div class="curator-dir-banner"><img ${window.COMOOTDImageOptimizer?.attributes(coverSrc)||''} src="${esc(coverSrc)}" alt="" loading="lazy" /></div>`
      : `<div class="curator-dir-banner curator-dir-banner--empty" aria-hidden="true"></div>`;
    return `<article class="curator-directory-card curator-directory-card--light">
      ${banner}
      <div class="curator-dir-body">
        <div class="curator-dir-head">
          ${imageMarkup(curator.avatarPath, "", "curator-avatar curator-dir-avatar", curator.displayName)}
          <div class="curator-dir-id">
            <div class="curator-compact-name-row">
              <h3 class="curator-card-name">${esc(curator.displayName)}</h3>
              ${cardBadge}
            </div>
            <p class="curator-card-handle">@${esc(curator.handle)}</p>
          </div>
        </div>
        ${curator.bio ? `<p class="curator-card-bio">${esc(curator.bio)}</p>` : ""}
        ${curator.jobTags.length ? `<div class="curator-card-tags">${curator.jobTags.slice(0, 3).map((tag) => `<span>${esc(tag)}</span>`).join("")}</div>` : ""}
        <div class="curator-card-stats" aria-label="Statistik ${esc(curator.displayName)}"><span><strong>${compactCount(lookCount)}</strong><small>Looks</small></span><span><strong>${compactCount(totalLikes)}</strong><small>Likes</small></span><span><strong>${compactCount(curator.followerCount)}</strong><small>Followers</small></span></div>
      </div>
      <a href="${ROUTE_ROOT}/${encodeURIComponent(curator.handle)}" data-curator-route="${esc(curator.handle)}" aria-label="Lihat kurasi ${esc(curator.displayName)}" class="curator-card-link"></a>
    </article>`;
  }
  function renderHome() {
    const mount = document.getElementById("curatorsMount");
    if (!mount) return;
    const curators = allCurators();
    const hasCurator = Boolean(state.curator?.isActive !== false && state.curator?.handle);
    const pending = state.application?.status === "submitted";
    const leadAction = state.user
      ? (hasCurator
        ? `<button class="button-outline curator-compact-cta" type="button" data-open-curator-studio>Curator Studio</button>`
        : `<button class="button-outline curator-compact-cta" type="button" data-open-curator-onboard>${pending ? "Cek pengajuan" : "Ajukan diri sebagai Curator"}</button>`)
      : `<button class="button-outline curator-compact-cta" type="button" data-open-curator-account>Ajukan diri sebagai Curator</button>`;
    mount.innerHTML = `<section class="section curator-section curator-section--compact" id="curators" aria-labelledby="curatorsTitle">
      <div class="section-heading section-heading--compact">
        <div>
          <p class="section-number eyebrow">KURATOR TERPILIH</p>
          <h2 class="section-title" id="curatorsTitle">Community <em>Curators</em></h2>
          <p class="curator-home-sub">Kurator terpilih dengan karakter gaya masing-masing. Temukan referensi outfit sesuai style dan posturmu.</p>
        </div>
        <div class="curator-heading-actions"><a class="text-link" href="${ROUTE_ROOT}" data-curator-directory>Lihat semua kurator</a>${leadAction}</div>
      </div>
      ${curators.length ? `<div class="discovery-rail-shell" data-discovery-carousel="curators"><div class="discovery-rail-controls" aria-label="Navigasi Curator"><span class="eyebrow" data-discovery-status aria-live="polite">01 / 01</span><button type="button" data-discovery-move="-1" aria-label="Curator sebelumnya">←</button><button type="button" data-discovery-move="1" aria-label="Curator berikutnya">→</button></div><div class="curator-home-grid curator-home-grid--compact discovery-rail" tabindex="0" role="region" aria-label="Curator yang dapat digeser">${curators.slice(0, 12).map((curator, index) => curatorCardMarkup(curator, index)).join("")}</div></div>` : `<div class="curator-home-empty">Profil kurator terpilih akan tampil di sini. Ajukan dirimu jika ingin membagikan katalog outfitmu.</div>`}
    </section>`;
    window.COMOOTDSyncDiscoveryRails?.();
  }
  function compactCount(value) {
    const numeric = Math.max(0, Number(value) || 0);
    if (numeric >= 1000000) return `${(numeric / 1000000).toFixed(numeric >= 10000000 ? 0 : 1).replace(/\.0$/, "")}m`;
    if (numeric >= 1000) return `${(numeric / 1000).toFixed(numeric >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
    return String(numeric);
  }
  function formatRupiah(value) {
    const numeric = Math.round(Number(value) || 0);
    return numeric > 0 ? `Rp${numeric.toLocaleString("id-ID")}` : "";
  }
  function lookTotalPrice(look) {
    const productsById = new Map(asArray(state.catalogue.products).map((entry) => [String(entry.id || ""), entry]));
    return asArray(look?.items).reduce((sum, item) => {
      const direct = Number(item?.price || 0);
      if (direct > 0) return sum + direct;
      const linked = item?.productId ? productsById.get(String(item.productId)) : null;
      const linkedPrice = Number(linked?.price ?? linked?.priceIdr ?? linked?.price_idr ?? 0);
      return linkedPrice > 0 ? sum + linkedPrice : sum;
    }, 0);
  }
  function curatorProfileStyles(curator, looks) {
    const cached = curatorStyleCache.get(curator.handle) || [];
    const fromLooks = asArray(looks).flatMap((look) => look.styles || []);
    const fromAll = curatorLooks(curator).flatMap((look) => look.styles || []);
    const official = new Set(activeStyleOptions().map((tag) => tag.toLowerCase()));
    const fromProfileTags = (curator.jobTags || []).filter((tag) => official.has(tag.toLowerCase()));
    const combined = [...new Set([...cached, ...fromLooks, ...fromAll, ...fromProfileTags])].filter(Boolean);
    if (profileFilters.style && profileFilters.style !== "all" && !combined.some((tag) => tag.toLowerCase() === profileFilters.style.toLowerCase())) {
      combined.push(profileFilters.style);
    }
    return combined;
  }
  function profileSocialMarkup(curator) {
    const socials = curator.socials.filter((social) => /^https:\/\//i.test(social.url));
    const follow = window.COMOOTDRetentionInstance?.followButton?.(curator.userId) || "";
    const socialLinks = socials.map((social) => `<a class="curator-social-link" href="${esc(social.url)}" target="_blank" rel="noopener noreferrer" aria-label="Buka ${esc(socialLabel(social.platform))} ${esc(curator.displayName)}" title="${esc(socialLabel(social.platform))}">${socialIcon(social.platform)}</a>`).join("");
    const shareButton = `<button type="button" class="curator-share-button curator-share-icon-button" data-share-curator="${esc(curator.handle)}" aria-label="Bagikan profil ${esc(curator.displayName)}" title="Bagikan profil">${SHARE_ICON}</button>`;
    return `<div class="curator-socials curator-profile-actions">${socialLinks}${follow}${shareButton}</div>`;
  }
  function publicBodyMetricsMarkup(curator) {
    if (!curator) return "";
    const metrics = [];
    if (curator.heightCm !== null && curator.heightCm !== undefined) metrics.push(`Tinggi ${curator.heightCm} cm`);
    if (curator.weightKg !== null && curator.weightKg !== undefined) metrics.push(`Berat ${curator.weightKg} kg`);
    return metrics.length ? `<div class="curator-profile-tags curator-profile-metrics" aria-label="Informasi tinggi dan berat curator">${metrics.map((metric) => `<span class="curator-tag">${esc(metric)}</span>`).join("")}</div>` : "";
  }
  function lookCardMarkup(look) {
    const galleryImages = [...new Set([
      ...asArray(look.gallery).map((entry) => publicImage(entry?.image || entry?.path || entry?.url)),
      publicImage(look.coverImage)
    ].filter(Boolean))].slice(0, 3);
    const liked = state.liked.has(look.id);
    const aspect = imageAspect(look.coverAspect || look.coverImage, "portrait");
    const itemCount = asArray(look.items).length;
    const subtitle = look.styles.length ? look.styles.slice(0, 2).join(" · ") : look.gender;
    const mediaMarkup = galleryImages.length > 1
      ? `<div class="look-media-collage" data-count="${galleryImages.length}"><img class="look-media-collage__primary" ${window.COMOOTDImageOptimizer?.attributes(galleryImages[0])||''} src="${esc(galleryImages[0])}" width="600" height="800" alt="${esc(look.coverAlt || look.title)}" loading="lazy" decoding="async" /><span class="look-media-collage__support">${galleryImages.slice(1).map((src, idx) => `<img ${window.COMOOTDImageOptimizer?.attributes(src)||''} src="${esc(src)}" width="600" height="800" alt="${esc(`Foto ${idx + 2} ${look.title}`)}" loading="lazy" decoding="async" />`).join("")}</span></div>`
      : (galleryImages[0]
          ? `<img ${window.COMOOTDImageOptimizer?.attributes(galleryImages[0])||''} src="${esc(galleryImages[0])}" width="600" height="800" alt="${esc(look.coverAlt || look.title)}" loading="lazy" decoding="async" />`
          : `<div class="curator-look-media-fallback" aria-hidden="true">${esc(initials(look.title))}</div>`);
    return `<article class="curator-look-card image-frame--${aspect}">
      <div class="curator-look-media">
        ${mediaMarkup}
      </div>
      <div class="curator-look-body">
        <h3 class="curator-look-card-title">${esc(look.title)}</h3>
        <p class="curator-look-card-meta">${esc(subtitle)}</p>
        <div class="curator-look-price-row">
          <div class="curator-look-price-meta">
            <span class="curator-look-item-count">${itemCount ? `${itemCount} item` : esc(look.gender)}</span>
          </div>
          <button class="curator-icon-button curator-look-like-inline" type="button" data-toggle-curator-like="${esc(look.id)}" aria-pressed="${liked ? "true" : "false"}" aria-label="${liked ? "Batalkan suka" : "Sukai"} ${esc(look.title)}" title="${liked ? "Disukai" : "Sukai look"}">${HEART_ICON}<span data-curator-look-like-count="${esc(look.id)}">${compactCount(look.popularity)}</span></button>
        </div>
      </div>
      <a class="curator-look-open" href="/looks/${encodeURIComponent(look.slug)}" data-curator-open-look="${esc(look.id)}" aria-label="Buka ${esc(look.title)}"><span>Lihat look</span></a>
    </article>`;
  }
  function routeBarMarkup() {
    return `<header class="curator-route-bar"><button class="curator-route-brand" type="button" data-close-curator-route aria-label="COMOOTD, kembali ke beranda"><img class="curator-route-wordmark" src="/assets/branding/comootd-wordmark-sisip-v1.png" width="540" height="180" alt="" decoding="async" /></button><button class="curator-route-back" type="button" data-close-curator-route>← Beranda</button></header>`;
  }
  function directoryMarkup() {
    let curators = allCurators();
    const q = curatorFilters.q.trim().toLowerCase();
    if (q) curators = curators.filter((curator) => [curator.displayName, curator.handle, curator.bio, ...curator.jobTags].join(" ").toLowerCase().includes(q));
    if (curatorFilters.tag !== "all") curators = curators.filter((curator) => curator.jobTags.includes(curatorFilters.tag));
    curators.sort((a,b)=>curatorFilters.sort === "az" ? a.displayName.localeCompare(b.displayName,"id") : curatorFilters.sort === "newest" ? String(b.raw?.createdAt||b.raw?.created_at||"").localeCompare(String(a.raw?.createdAt||a.raw?.created_at||"")) : curatorLooks(b).reduce((sum,look)=>sum+look.popularity,0)-curatorLooks(a).reduce((sum,look)=>sum+look.popularity,0));
    const total=directoryResult?.total ?? curators.length;
    const current=directoryResult?.page ?? Math.min(pagination.page(),Math.max(1,Math.ceil(total/12)));
    curators=directoryResult ? directoryResult.entries.map(normaliseCurator) : curators.slice((current-1)*12,current*12);
    const tags=[...new Set([...activeStyleOptions(),...allCurators().flatMap((curator)=>curator.jobTags)])].sort();
    const advCount = (curatorFilters.tag !== "all" ? 1 : 0) + (curatorFilters.sort !== "popular" ? 1 : 0);
    const anyActive = Boolean(q || advCount > 0);
    const quickTagPills = `<div class="catalogue-quick-pills" role="group" aria-label="Filter tag kurator"><button class="dir-quick-pill${curatorFilters.tag === "all" ? " is-active" : ""}" type="button" data-curator-quick-tag="all">Semua</button>${tags.slice(0, 9).map((tag) => `<button class="dir-quick-pill${curatorFilters.tag === tag ? " is-active" : ""}" type="button" data-curator-quick-tag="${esc(tag)}">${esc(tag)}</button>`).join("")}</div>`;
    return `<div class="curator-route-shell"><main class="curator-route-body">
      <div class="catalogue-route-heading catalogue-route-heading--compact">
        <div class="catalogue-route-title-row">
          <h1 id="curatorDirectoryTitle">Curators</h1>
          <span class="curator-directory-result">${total} kurator</span>
        </div>
      </div>
      <div class="catalogue-toolbar">
        <div class="catalogue-search-box">${SEARCH_ICON}<input type="search" data-curator-directory-filter="q" value="${esc(curatorFilters.q)}" placeholder="Cari nama, @handle, atau style…" aria-label="Cari kurator" /></div>
        <button class="catalogue-filter-toggle${curatorFiltersOpen || advCount > 0 ? " is-active" : ""}" type="button" data-toggle-curator-filters aria-expanded="${String(curatorFiltersOpen)}">${FILTER_ICON}<span>Filter</span>${advCount > 0 ? `<b class="filter-badge">${advCount}</b>` : ""}</button>
        ${anyActive ? `<button class="catalogue-reset-chip" type="button" data-reset-curator-filters aria-label="Reset filter kurator">Reset</button>` : ""}
      </div>
      ${quickTagPills}
      <div class="curator-directory-filters" data-curator-filters-panel${curatorFiltersOpen ? "" : " hidden"}><label><span>Style</span><select data-curator-directory-filter="tag"><option value="all">Semua style</option>${tags.map((tag)=>`<option value="${esc(tag)}"${curatorFilters.tag===tag?" selected":""}>${esc(tag)}</option>`).join("")}</select></label><label><span>Urutkan</span><select data-curator-directory-filter="sort"><option value="popular"${curatorFilters.sort==="popular"?" selected":""}>Paling populer</option><option value="newest"${curatorFilters.sort==="newest"?" selected":""}>Terbaru</option><option value="az"${curatorFilters.sort==="az"?" selected":""}>A–Z</option></select></label></div>
      <section class="curator-directory-grid" aria-label="Daftar Curator">${curators.length ? curators.map((curator, index) => curatorCardMarkup(curator, index, true)).join("") : `<div class="curator-empty">${q || curatorFilters.tag !== "all" ? "Tidak ada kurator yang cocok. Coba nama lain atau pilih Semua tag." : "Belum ada kurator aktif. Profil kurator akan tampil di sini setelah disetujui."}</div>`}</section>
      ${pagination.markup(current,total,12)}
    </main></div>`;
  }
  function profileMarkup(curator) {
    const rawLooks = profileResult ? profileResult.entries.map(normaliseLook) : curatorLooks(curator).sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
    const activeStyle = profileFilters.style || "all";
    const looks = !profileResult && activeStyle !== "all"
      ? rawLooks.filter((look) => look.styles.some((tag) => tag.toLowerCase() === activeStyle.toLowerCase()))
      : rawLooks;
    const totalLookCount = curator.lookCount ?? (activeStyle === "all" ? (profileResult?.total ?? rawLooks.length) : curatorLooks(curator).length);
    const visibleLookTotal = profileResult ? profileResult.total : looks.length;
    const totalLikes = curator.totalLikes ?? rawLooks.reduce((total, look) => total + look.popularity, 0);
    const bannerSrc = publicImage(cardImageForCurator(curator));
    const verifiedBadge = trustBadgeMarkup(curator, true);
    const subtitleParts = [`@${curator.handle}`, ...curator.jobTags.slice(0, 2)].filter(Boolean);
    const stylePills = curatorProfileStyles(curator, rawLooks);
    const stylePillsMarkup = stylePills.length
      ? `<div class="curator-style-pills" role="group" aria-label="Filter style katalog"><button class="curator-style-pill${activeStyle === "all" ? " is-active" : ""}" type="button" data-curator-profile-style="all" aria-pressed="${activeStyle === "all" ? "true" : "false"}">Semua</button>${stylePills.map((tag) => {
          const selected = activeStyle.toLowerCase() === tag.toLowerCase();
          return `<button class="curator-style-pill${selected ? " is-active" : ""}" type="button" data-curator-profile-style="${esc(tag)}" aria-pressed="${selected ? "true" : "false"}">${esc(tag)}</button>`;
        }).join("")}</div>`
      : "";
    return `<div class="curator-route-shell curator-route-shell--profile">${routeBarMarkup()}<main class="curator-route-body curator-route-body--profile">
      <section class="curator-profile-hero" aria-labelledby="curatorProfileTitle" data-insight-curator-id="${esc(curator.userId)}" data-curator-profile-handle="${esc(curator.handle)}">
        <div class="curator-profile-banner${bannerSrc ? "" : " is-fallback"}">
          ${bannerSrc ? `<img class="curator-profile-banner-img" ${window.COMOOTDImageOptimizer?.attributes(bannerSrc)||''} src="${esc(bannerSrc)}" alt="" aria-hidden="true" />` : ""}
          <button class="curator-profile-back" type="button" data-curator-directory aria-label="Kembali ke daftar kurator" title="Kembali ke daftar kurator">${BACK_ICON}</button>
        </div>
        <div class="curator-profile-main">
          <div class="curator-profile-avatar-wrap">
            ${imageMarkup(curator.avatarPath, `Foto ${curator.displayName}`, "curator-profile-avatar", curator.displayName)}
          </div>
          <div class="curator-profile-identity">
            <div class="curator-profile-name-row">
              <h1 class="curator-profile-title" id="curatorProfileTitle">${esc(curator.displayName)}</h1>
              ${verifiedBadge}
            </div>
            <p class="curator-profile-subtitle">${esc(subtitleParts.join(" · "))}</p>
          </div>
          ${curator.bio ? `<div class="curator-profile-intro"><p class="curator-profile-bio">${esc(curator.bio)}</p></div>` : `<div class="curator-profile-intro" hidden></div>`}
          ${publicBodyMetricsMarkup(curator)}
          ${profileSocialMarkup(curator)}
          <div class="curator-profile-stats" role="group" aria-label="Statistik ${esc(curator.displayName)}">
            <div class="curator-profile-stat" title="${totalLookCount} Looks"><strong data-curator-stat="looks">${compactCount(totalLookCount)}</strong><span>Looks</span></div>
            <div class="curator-profile-stat" title="${curator.followerCount} Followers"><strong data-curator-stat="followers">${compactCount(curator.followerCount)}</strong><span>Followers</span></div>
            <div class="curator-profile-stat" title="${totalLikes} Likes"><strong data-curator-stat="likes">${compactCount(totalLikes)}</strong><span>Likes</span></div>
          </div>
        </div>
      </section>
      <section class="curator-catalog-section" aria-labelledby="curatorLookTitle">
        <div class="curator-profile-looks-head">
          <h2 id="curatorLookTitle">Kurasi Look</h2>
          <span class="curator-catalog-count">${visibleLookTotal} ${visibleLookTotal === 1 ? "look" : "looks"}</span>
        </div>
        ${stylePillsMarkup}
        ${looks.length ? `<div class="curator-look-grid">${looks.map(lookCardMarkup).join("")}</div>` : `<div class="curator-empty">${activeStyle !== "all" ? `Belum ada look dengan style “${esc(activeStyle)}”. <button class="curator-inline-reset" type="button" data-curator-profile-style="all">Lihat semua look</button>` : "Kurator ini belum mempublikasikan look."}</div>`}
      </section>
      ${profileResult ? pagination.markup(profileResult.page,profileResult.total,24) : ""}
    </main></div>`;
  }
  function notFoundMarkup(handle) {
    return `<div class="curator-route-shell">${routeBarMarkup()}<main class="curator-route-body"><section class="curator-directory-head"><div><p class="eyebrow" style="color:var(--clay)">404 / CURATOR</p><h1>Profil<br /><span>tidak ditemukan.</span></h1></div><p class="curator-directory-copy">Kami belum menemukan akun @${esc(handle)}. Mungkin handle sudah berubah atau profil belum aktif.</p></section><p style="margin-top:1.4rem"><a class="button" href="${ROUTE_ROOT}" data-curator-directory>Lihat semua kurator</a></p></main></div>`;
  }
  function routeInfo() {
    const parts = location.pathname.split("/").filter(Boolean);
    if (parts[0] !== "curators") return { type: "none" };
    if (parts.length === 1) return { type: "directory" };
    if (parts.length === 2) return { type: "profile", handle: safeHandle(decodeURIComponent(parts[1])) };
    return { type: "none" };
  }
  function closeRoute({ navigate = false } = {}) {
    const layer = document.getElementById("curatorRouteLayer");
    if (!layer) return;
    layer.classList.remove("is-open");
    layer.innerHTML = "";
    state.routeOpen = false;
    state.renderedRoutePath = "";
    document.body.classList.remove("curator-route-open");
    document.title = state.initialTitle;
    if (navigate && routeInfo().type !== "none") history.pushState({}, "", "/");
    window.dispatchEvent(new CustomEvent("comootd:nav-sync"));
  }
  let renderingRoute=false;
  function renderRoute() {
    if(renderingRoute) return;
    renderingRoute=true;
    try { renderRouteView(); } finally {renderingRoute=false;}
  }
  function syncRouteMetadata(route, curator = null) {
    if (route.type === "directory") {
      document.title = "Curators | COMOOTD";
    } else if (route.type === "profile") {
      document.title = curator ? `${curator.displayName} (@${curator.handle}) | COMOOTD` : "Curator tidak ditemukan | COMOOTD";
    }
    if (pagination.page() > 1) document.title += ` · Page ${pagination.page()}`;
    document.getElementById("canonicalUrl")?.setAttribute("href", pagination.canonical());
    document.getElementById("openGraphUrl")?.setAttribute("content", pagination.canonical());
    document.getElementById("openGraphTitle")?.setAttribute("content", document.title);
    document.getElementById("twitterTitle")?.setAttribute("content", document.title);
    window.dispatchEvent(new CustomEvent("comootd:nav-sync"));
  }
  function renderRouteView() {
    const layer = document.getElementById("curatorRouteLayer");
    if (!layer) return;
    const route = routeInfo();
    if (route.type === "none") {
      const keepForModal = state.routeOpen && typeof history.state?.contentReturn === "string" && history.state.contentReturn.startsWith("/curators");
      if (!keepForModal) closeRoute();
      return;
    }
    const routePath = location.pathname+location.search;
    if (route.type === "directory") Object.assign(curatorFilters, pagination.readFilters(curatorFilterDefaults));
    else Object.assign(profileFilters, pagination.readFilters(profileFilterDefaults));
    const focused=document.activeElement, field=focused?.dataset?.curatorDirectoryFilter;
    const caret=field==="q" ? focused.selectionStart : null;
    const savedScroll=layer.scrollTop;
    const remote=typeof cloud()?.loadDirectoryPage==="function";
    const result=directoryPages.get(routePath);
    directoryResult=route.type==="directory" && result && !result.error ? result : null;
    profileResult=route.type!=="directory" && result && !result.error ? result : null;
    if (remote && !result) {
      if(!directoryPending.has(routePath)) void fetchRouteData(route,routePath);
      layer.classList.add("is-open"); document.body.classList.add("curator-route-open");
      state.routeOpen=true;
      if(route.type==="directory") {
        directoryResult={entries:[],total:0,page:1,pageSize:12};
        layer.innerHTML=directoryMarkup();
        const dirGrid = layer.querySelector(".curator-directory-grid");
        if (dirGrid) {
          dirGrid.setAttribute("aria-busy", "true");
          dirGrid.innerHTML = `${Array.from({ length: 6 }, () => '<article class="catalogue-skeleton-card is-curator" aria-hidden="true"><span class="skel-media"></span><span class="skel-line"></span><span class="skel-line skel-short"></span></article>').join("")}<p class="sr-only" role="status">Memuat kurator…</p>`;
        }
        layer.querySelector(".curator-directory-result").textContent="";
      } else {
        const renderedHandle = layer.querySelector("[data-curator-profile-handle]")?.dataset.curatorProfileHandle || "";
        const catalogSection = renderedHandle === route.handle ? layer.querySelector(".curator-catalog-section") : null;
        if (catalogSection) {
          catalogSection.querySelectorAll("[data-curator-profile-style]").forEach((pill) => {
            const selected = (pill.dataset.curatorProfileStyle || "all").toLowerCase() === (profileFilters.style || "all").toLowerCase();
            pill.classList.toggle("is-active", selected);
            pill.setAttribute("aria-pressed", String(selected));
          });
          const grid = catalogSection.querySelector(".curator-look-grid, .curator-empty");
          if (grid) grid.outerHTML = `<div class="curator-look-grid" aria-busy="true">${Array.from({ length: 4 }, () => '<article class="catalogue-skeleton-card" aria-hidden="true"><span class="skel-media"></span><span class="skel-line"></span><span class="skel-line skel-short"></span></article>').join("")}<p class="sr-only" role="status">Memuat kurasi…</p></div>`;
        } else {
          layer.innerHTML='<main class="curator-route-body curator-route-body--profile"><div class="curator-profile-skeleton" aria-busy="true"><span class="skel-banner"></span><span class="skel-avatar"></span><span class="skel-line skel-title"></span><span class="skel-line skel-short"></span></div><p class="sr-only" role="status">Memuat profil…</p></main>';
        }
      }
      if(field){const input=layer.querySelector(`[data-curator-directory-filter="${field}"]`);input?.focus({preventScroll:true});if(caret!==null) input?.setSelectionRange(caret,caret);}
      return;
    }
    if(result?.error) {
      layer.innerHTML='<main class="curator-route-body"><p role="alert">Kurator belum berhasil dimuat.</p><button type="button" data-curator-page-retry>Coba lagi</button></main>';
      layer.querySelector("[data-curator-page-retry]").onclick=()=>{directoryPages.delete(routePath);renderRoute();};
      return;
    }
    if(result) mergeCatalogue(result.catalogue);
    const routeChanged = state.renderedRoutePath !== routePath;
    const sameProfilePath = route.type === "profile" && state.renderedRoutePath.split("?")[0] === location.pathname;
    layer.classList.add("is-open");
    state.routeOpen = true;
    document.body.classList.add("curator-route-open");
    if (route.type === "directory") {
      layer.innerHTML = directoryMarkup();
      if (directoryResult) {
        const resEl = layer.querySelector(".curator-directory-result");
        if (resEl) resEl.textContent = `${directoryResult.total} kurator`;
      }
      layer.querySelectorAll(".curator-dir-banner img").forEach((img) => {
        img.addEventListener("error", () => { img.remove(); }, { once: true });
      });
      syncRouteMetadata(route);
    } else {
      const curator = allCurators().find((entry) => entry.handle === route.handle);
      layer.innerHTML = curator ? profileMarkup(curator) : notFoundMarkup(route.handle);
      if (curator) {
        const bannerImg = layer.querySelector(".curator-profile-banner-img");
        if (bannerImg) bannerImg.addEventListener("error", () => bannerImg.remove(), { once: true });
        const totalLooks = curator.lookCount ?? (profileFilters.style === "all" ? (profileResult?.total ?? 0) : curatorLooks(curator).length);
        const lookStat = layer.querySelector('[data-curator-stat="looks"]');
        if (lookStat) lookStat.textContent = compactCount(totalLooks);
        const visibleCount = profileResult?.total ?? layer.querySelectorAll(".curator-look-card").length;
        const count = layer.querySelector(".curator-catalog-count");
        if (count) count.textContent = `${visibleCount} ${visibleCount === 1 ? "look" : "looks"}`;
        void window.COMOOTDRetentionInstance?.recordView?.("curator", curator.userId);
      }
      syncRouteMetadata(route, curator);
    }
    state.renderedRoutePath = routePath;
    layer.scrollTop = routeChanged ? (sameProfilePath ? savedScroll : (routeScroll.get(routePath) || 0)) : savedScroll;
    if(field){const input=layer.querySelector(`[data-curator-directory-filter="${field}"]`);input?.focus({preventScroll:true});if(caret!==null) input?.setSelectionRange(caret,caret);}
  }
  function goToCurator(handle) {
    routeScroll.set(location.pathname+location.search,document.getElementById("curatorRouteLayer")?.scrollTop || 0);
    const safe = safeHandle(handle);
    if (!safe) return;
    history.pushState({}, "", `${ROUTE_ROOT}/${encodeURIComponent(safe)}`);
    window.scrollTo(0, 0);
    renderRoute();
  }
  function goToDirectory() {
    history.pushState({}, "", ROUTE_ROOT);
    window.scrollTo(0, 0);
    renderRoute();
  }

  function onboardMarkup() {
    const application = state.application || {};
    if (application.status === "submitted") {
      return `<div class="curator-onboard-shell"><button class="icon-button modal-close" type="button" data-close-curator-onboard aria-label="Tutup">×</button><p class="eyebrow" style="color:var(--clay)">PENGAJUAN CURATOR</p><h2>Pengajuan diterima.</h2><div class="curator-application-status"><strong>Pengajuan @${esc(application.requestedHandle)}</strong><span>Dikirim ${esc(humanDate(application.submittedAt))}</span><p>Tim COMOOTD sedang meninjau orisinalitas, konsistensi karakter gaya, dan kualitas referensimu. Hasil peninjauan akan muncul di ikon notifikasi di beranda.</p></div><p class="curator-onboard-copy">Untuk berkas tambahan, hubungi <a href="mailto:comootd@gmail.com">comootd@gmail.com</a>.</p><button class="button-outline" type="button" data-withdraw-curator-application>Batalkan pengajuan</button></div>`;
    }
    const rejected = application.status === "rejected";
    return `<div class="curator-onboard-shell"><button class="icon-button modal-close" type="button" data-close-curator-onboard aria-label="Tutup">×</button><p class="eyebrow" style="color:var(--clay)">CURATOR APPLICATION</p><h2>Bergabung sebagai Curator COMOOTD.</h2><p class="curator-onboard-copy">COMOOTD adalah ruang kurasi selektif bagi kreator dengan sudut pandang gaya yang kuat. Setiap pengajuan ditinjau untuk menjaga kualitas katalog komunitas.</p><ul class="curator-onboard-benefits"><li><strong>Katalog publik terkurasi</strong><span>Halaman profil rapi dengan filter style dan referensi postur yang siap dibagikan ke audiensmu.</span></li><li><strong>Tautan produk mandiri</strong><span>Gunakan tautan toko atau affiliate milikmu sendiri secara langsung dan transparan.</span></li><li><strong>Insight performa</strong><span>Pantau views, klik produk, dan sumber kunjungan dari satu grafik ringkas.</span></li></ul>${rejected ? `<div class="curator-review-note"><strong>Pengajuan sebelumnya belum disetujui.</strong><p>${esc(application.adminNote || "Perbaiki informasi yang masih kurang, lalu kirim ulang.")}</p></div>` : ""}<form class="curator-form" data-curator-onboard-form>
      <div class="curator-form-grid"><div class="curator-field"><label for="curatorOnboardName">Nama tampil</label><input id="curatorOnboardName" name="displayName" maxlength="80" required placeholder="Nama kamu" value="${esc(application.displayName || "")}" /></div><div class="curator-field"><label for="curatorOnboardHandle">Handle</label><input id="curatorOnboardHandle" name="handle" minlength="3" maxlength="32" pattern="[a-z0-9]+(?:[a-z0-9_-]*[a-z0-9])?" required placeholder="contoh: araedits" autocomplete="off" value="${esc(application.requestedHandle || "")}" /><p class="curator-file-note">3–32 karakter: huruf kecil, angka, _ atau -.</p></div></div>
      <div class="curator-field"><label for="curatorOnboardEmail">Email kontak</label><input id="curatorOnboardEmail" name="contactEmail" type="email" maxlength="254" required value="${esc(application.contactEmail || state.user?.email || "")}" /></div>
      ${controlledTagPickerMarkup({ name:"profileTags", options:activeStyleOptions(), selected:application.profileTags || [], maximum:3, label:"Style utama", note:"Pilih hingga 3 style yang paling mewakili kurasimu." })}
      <div class="curator-field"><label for="curatorOnboardBio">Cerita singkat style kamu</label><textarea id="curatorOnboardBio" name="bio" maxlength="500" placeholder="Karakter gaya apa yang paling kamu kuasai dan bagaimana kamu memadukan outfit?">${esc(application.bio || "")}</textarea></div>
      <div class="curator-form-grid"><div class="curator-field"><label for="curatorOnboardInstagram">Instagram (opsional)</label><input id="curatorOnboardInstagram" name="instagramUrl" type="url" placeholder="https://instagram.com/..." value="${esc(application.instagramUrl || "")}" /></div><div class="curator-field"><label for="curatorOnboardTikTok">TikTok (opsional)</label><input id="curatorOnboardTikTok" name="tiktokUrl" type="url" placeholder="https://tiktok.com/@..." value="${esc(application.tiktokUrl || "")}" /></div></div>
      <div class="curator-field"><label for="curatorOnboardPortfolio">Portofolio / link-in-bio (opsional)</label><input id="curatorOnboardPortfolio" name="portfolioUrl" type="url" placeholder="https://" value="${esc(application.portfolioUrl || "")}" /></div>
      <div class="curator-field"><label for="curatorOnboardMotivation">Kenapa ingin bergabung sebagai Curator COMOOTD?</label><textarea id="curatorOnboardMotivation" name="motivation" minlength="20" maxlength="1200" required placeholder="Ceritakan jenis look yang ingin kamu kurasi, siapa audiensmu, dan bagaimana kamu menjaga kurasi tetap autentik.">${esc(application.motivation || "")}</textarea></div>
      <p class="curator-file-note">Pengajuan ditinjau langsung oleh tim COMOOTD. Berkas tambahan dapat dikirim ke <a href="mailto:comootd@gmail.com">comootd@gmail.com</a>.</p>
      <p class="curator-form-status" data-curator-onboard-status role="alert"></p><button class="button" type="submit">Kirim pengajuan Curator</button></form></div>`;
  }
  function openAccount() {
    document.getElementById("accountButton")?.click();
  }
  function openOnboarding() {
    if (!state.user) { showToast("Masuk atau buat akun terlebih dahulu untuk membuka profil curator."); openAccount(); return; }
    const dialog = document.getElementById("curatorOnboardDialog");
    if (!dialog) return;
    dialog.innerHTML = onboardMarkup();
    const input = dialog.querySelector("[name=displayName]");
    if (input && !input.value) input.value = compact(state.user.user_metadata?.display_name || state.user.user_metadata?.name || state.user.email?.split("@")[0] || "");
    if (!dialog.open) dialog.showModal();
    window.setTimeout(() => dialog.querySelector("[name=handle], [data-withdraw-curator-application]")?.focus(), 0);
  }

  function profileEditorMarkup(curator) {
    const socialMap = Object.fromEntries(curator.socials.map((item) => [item.platform, item.url]));
    const heightValue = curator.heightCm ?? "";
    const weightValue = curator.weightKg ?? "";
    return `<section class="curator-studio-panel" data-curator-studio-panel="profile"><p class="eyebrow" style="color:var(--clay)">PROFIL PUBLIK</p><h3>Profil kurator kamu.</h3><p class="curator-studio-lede">Lengkapi foto, bio, referensi postur, dan tautan sosial. Informasi ini tampil di halaman profil publikmu.</p>
      <form class="curator-form" data-curator-profile-form><div class="curator-profile-photo-row">${imageMarkup(curator.avatarPath, "", "curator-profile-avatar", curator.displayName)}<div class="curator-field" style="flex:1"><label for="curatorAvatarInput">Foto profil</label><input id="curatorAvatarInput" name="avatarFile" type="file" accept="image/jpeg,image/png,image/webp" /><p class="curator-file-note">Rekomendasi square 1:1 (400 × 400 px) · JPG, PNG, WebP hingga 20 MB (otomatis di-resize).</p></div></div>
      <div class="curator-form-grid"><div class="curator-field"><label for="curatorDisplayName">Nama tampil</label><input id="curatorDisplayName" name="displayName" maxlength="80" value="${esc(curator.displayName)}" required /></div><div class="curator-field"><label for="curatorHandle">Handle</label><input id="curatorHandle" name="handle" minlength="3" maxlength="32" value="${esc(curator.handle)}" pattern="[a-z0-9]+(?:[a-z0-9_-]*[a-z0-9])?" required /><p class="curator-file-note">Handle menjadi alamat profil kamu.</p></div></div>
      ${controlledTagPickerMarkup({ name:"profileTags", options:activeStyleOptions(), selected:curator.jobTags, maximum:3, label:"Style utama", note:"Pilih hingga 3 style yang paling mewakili kurasimu." })}<div class="curator-field"><label for="curatorBio">Bio</label><textarea id="curatorBio" name="bio" maxlength="500" placeholder="Sudut pandang style kamu.">${esc(curator.bio)}</textarea></div>
      <div class="curator-form-grid"><div class="curator-field"><label for="curatorHeightCm">Tinggi badan (cm)</label><input id="curatorHeightCm" name="heightCm" type="number" min="100" max="250" step="1" inputmode="numeric" value="${esc(heightValue)}" placeholder="Contoh: 170" /></div><div class="curator-field"><label for="curatorWeightKg">Berat badan (kg)</label><input id="curatorWeightKg" name="weightKg" type="number" min="25" max="300" step="0.1" inputmode="decimal" value="${esc(weightValue)}" placeholder="Contoh: 58" /></div></div>
      <p class="curator-file-note">Tinggi dan berat badan bersifat opsional. Jika diisi, data akan otomatis tampil pada profil publik dan look yang kamu buat.</p>
      <div><p class="curator-inline-label">Social links</p><div class="curator-social-fields">${Object.entries(SOCIAL_LABELS).map(([platform, label]) => `<div class="curator-field"><label for="curatorSocial${platform}">${esc(label)}</label><input id="curatorSocial${platform}" name="social-${esc(platform)}" type="url" placeholder="https://" value="${esc(socialMap[platform] || "")}" /></div>`).join("")}</div></div>
      <div class="curator-form-actions"><p class="curator-form-status" data-curator-profile-status role="alert"></p><button class="button" type="submit">Simpan profil</button></div></form></section>`;
  }
  function syncReferenceSource(row) {
    const own = row.querySelector('[name="referenceSource"]').value !== "comootd";
    row.querySelector('[data-curator-library-field]').hidden = own;
    const variant = row.querySelector('[data-library-variant-field]');
    if (variant) variant.hidden = own;
  }
  function productReferenceMarkup(item = {}, index = 0) {
    const reference = normaliseReference(item);
    const secondary = reference.marketplaceLinks.find((link) => !link.isPrimary) || reference.marketplaceLinks[1] || null;
    return `<div class="curator-product-reference" data-curator-reference-row>
      <div class="curator-field curator-field-full"><label>Sumber link produk<select name="referenceSource" data-curator-reference-source><option value="own">Link sendiri</option><option value="comootd">Dari COMOOTD</option></select></label><p class="curator-file-note">Pakai link toko atau link afiliasimu, atau pilih produk dari katalog COMOOTD.</p></div>
      <div class="curator-field curator-field-full" data-curator-library-field hidden><label>Produk COMOOTD<select name="referenceLibrary" data-curator-library-product><option value="">Pilih produk COMOOTD</option>${asArray(state.catalogue.products).map((product) => `<option value="${esc(product.id)}">${esc(product.name)}</option>`).join("")}</select></label><p class="curator-file-note">Detail dan link produk akan disalin. Cek kembali sebelum terbit; produk di katalog tidak berubah.</p></div>
      <div class="curator-field"><label>Kategori</label><select name="referenceCategory">${PRODUCT_CATEGORIES.map(([value, label]) => `<option value="${value}"${reference.category === value ? " selected" : ""}>${esc(label)}</option>`).join("")}</select></div>
      <div class="curator-field"><label>Nama produk</label><input name="referenceName" maxlength="160" value="${esc(reference.name)}" placeholder="Contoh: Linen Relaxed Shirt" required /></div>
      <div class="curator-field curator-field-full"><label>Link produk utama</label><input name="referenceUrl" type="url" value="${esc(reference.affiliateUrl)}" placeholder="https://shopee.co.id/... atau https://brand.com/product" required /><p class="curator-file-note">Shopee, TikTok Shop, dan website umum dikenali otomatis.</p></div>
      <div class="curator-field curator-field-full curator-secondary-destination"><label>Link alternatif (opsional)</label><input name="referenceSecondaryUrl" type="url" value="${esc(secondary?.affiliateUrl || "")}" placeholder="https://shop.tiktok.com/... atau https://brand.com/product" /><p class="curator-file-note">Marketplace otomatis diprioritaskan jika dipasangkan dengan website umum.</p></div>
      <button class="curator-remove-reference" type="button" data-remove-curator-reference aria-label="Hapus produk ${index + 1}" title="Hapus produk">${TRASH_ICON}<span>Hapus</span></button>
    </div>`;
  }
  function lookEditorMarkup(editing = null) {
    const isExistingLook = Boolean(editing?.id);
    const references = editing?.items?.length ? editing.items.slice(0, MAX_REFERENCES) : [{}];
    return `<section class="curator-studio-panel" data-curator-studio-panel="editor"><p class="eyebrow" style="color:var(--clay)">${isExistingLook ? "EDIT LOOK" : "NEW CURATION"}</p><h3>${isExistingLook ? "Perbarui kurasimu." : "Buat kurasi baru."}</h3><p class="curator-studio-lede">Upload hingga 3 foto sekaligus, tambahkan 1–5 produk, lalu langsung terbitkan ke profil publikmu.</p>
      <form class="curator-form" novalidate data-curator-look-form data-curator-edit-id="${esc(editing?.id || "")}"><div class="curator-form-grid">
        <div class="curator-field curator-field-full"><label for="curatorLookTitle">Judul look</label><input id="curatorLookTitle" name="title" maxlength="160" value="${esc(editing?.title || "")}" placeholder="Contoh: Monday in Olive" required /></div>
        <div class="curator-field"><label for="curatorLookGender">Gender</label><select id="curatorLookGender" name="gender"><option value="Uniseks"${editing?.gender === "Uniseks" ? " selected" : ""}>Uniseks</option><option value="Pria"${editing?.gender === "Pria" ? " selected" : ""}>Pria</option><option value="Wanita"${editing?.gender === "Wanita" ? " selected" : ""}>Wanita</option></select></div>
        ${lookStylePickerMarkup(editing?.styles || [])}
        <div class="curator-field curator-field-full">
          <label for="curatorLookPhotos">Foto look (maks. 3 foto)</label>
          <div class="curator-multi-upload" data-curator-multi-upload>
            <input id="curatorLookPhotos" class="curator-multi-upload-input" name="lookPhotos" type="file" accept="image/jpeg,image/png,image/webp" multiple data-curator-gallery-multi />
            <label class="curator-upload-dropzone" for="curatorLookPhotos" data-curator-upload-dropzone>
              <span class="curator-upload-plus" aria-hidden="true">+</span>
              <span class="curator-upload-copy"><strong>Pilih 1–3 foto sekaligus</strong><small>Rekomendasi portrait 3:4 (1200 × 1600 px) · JPG, PNG, WebP hingga 20 MB (otomatis di-resize &amp; dikompres)</small></span>
            </label>
            <div class="curator-photo-strip" data-curator-photo-strip></div>
            <p class="curator-photo-status" data-curator-photo-status aria-live="polite"></p>
          </div>
        </div>
      </div>
      <div class="curator-reference-head"><h4>Produk dalam look</h4><span class="curator-reference-count" data-curator-reference-count>${references.length} / ${MAX_REFERENCES}</span></div>
      <div class="curator-reference-list" data-curator-reference-list>${references.map(productReferenceMarkup).join("")}</div>
      <button class="curator-small-button" type="button" data-add-curator-reference${references.length >= MAX_REFERENCES ? " disabled" : ""}>+ Tambah produk</button>
      <div class="curator-form-actions"><button class="curator-small-button" type="button" data-cancel-curator-edit>Keluar editor</button><button class="curator-small-button" type="button" data-look-step-back>Kembali</button><div><p class="curator-form-status" data-curator-look-status role="alert"></p><button class="button" type="button" data-look-step-next>Lanjut</button><button class="button" type="submit">${isExistingLook ? "Simpan perubahan" : "Terbitkan look"}</button></div></div>
      </form></section>`;
  }
  function initializeLookSteps(form) {
    if (!form) return;
    const concept = document.createElement("section");
    concept.dataset.lookStep = "1";
    concept.append(form.querySelector(".curator-form-grid"));
    const products = document.createElement("section");
    products.dataset.lookStep = "2";
    [".curator-reference-head", "[data-curator-reference-list]", "[data-add-curator-reference]"].forEach((selector) => products.append(form.querySelector(selector)));
    const review = document.createElement("section");
    review.dataset.lookStep = "3";
    review.className = "curator-look-review";
    review.setAttribute("aria-label", "Pratinjau look sebelum terbit");
    const progress = document.createElement("nav");
    progress.className = "curator-editor-steps";
    progress.setAttribute("aria-label", "Langkah membuat look");
    progress.innerHTML = ["Konsep look", "Susun produk", "Tinjau"].map((label, index) => `<button type="button" data-look-step-go="${index + 1}">${index + 1}. ${label}</button>`).join("");
    form.prepend(progress, concept, products, review);
    form.querySelectorAll("[data-curator-reference-row]").forEach(labelReferenceFields);
    updateReferenceControls(form);
    showLookStep(form, 1, false);
  }
  function labelReferenceFields(row) {
    row.querySelectorAll(".curator-field").forEach((field) => {
      const label = field.querySelector("label");
      const control = field.querySelector("input,select");
      if (label && control && !label.contains(control)) control.setAttribute("aria-label", label.textContent);
    });
  }
  function referenceSummary(row) {
    const value = (name) => row.querySelector(`[name="${name}"]`)?.value || "";
    const name = value("referenceName").trim() || "Produk belum diisi";
    const category = value("referenceCategory") || "other";
    const categoryMap = { top:"Atasan", bottom:"Bawahan", outerwear:"Outerwear", dress:"Dress / Set", footwear:"Sepatu", bag:"Tas", accessory:"Aksesori", hijab:"Hijab", jewelry:"Perhiasan", other:"Lainnya" };
    return { name, detail:[categoryMap[category] || "Produk", value("referenceSource") === "comootd" ? "Dari COMOOTD" : "Link sendiri"].filter(Boolean).join(" · ") };
  }
  function setReferenceExpanded(row, expanded) {
    row.querySelector('[data-reference-editor]').hidden = !expanded;
    const button = row.querySelector('[data-reference-toggle]');
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? "Tutup" : "Edit";
    const summary = referenceSummary(row);
    row.querySelector('[data-reference-title]').textContent = summary.name;
    row.querySelector('[data-reference-description]').textContent = summary.detail;
  }
  function prepareReferenceCard(row) {
    if (row.querySelector('[data-reference-editor]')) return;
    const editor = document.createElement('div');
    editor.className = 'curator-reference-editor';
    editor.dataset.referenceEditor = '';
    editor.id = `reference-${crypto.randomUUID()}`;
    const remove = row.querySelector('[data-remove-curator-reference]');
    [...row.children].filter((child) => child !== remove).forEach((child) => editor.append(child));
    const optional = editor.querySelector('.curator-secondary-destination');
    const details = document.createElement('details');
    details.className = 'curator-reference-extra curator-field-full';
    details.innerHTML = '<summary>Link alternatif (opsional)</summary>';
    if (optional) details.append(optional);
    editor.querySelectorAll('.curator-file-note').forEach((note) => { if (!details.contains(note)) details.append(note); });
    details.open = Boolean(optional?.querySelector('input')?.value);
    editor.append(details);
    const done = document.createElement('button');
    done.type = 'button'; done.className = 'curator-small-button'; done.dataset.referenceDone = '';
    done.textContent = 'Selesai mengisi produk'; editor.append(done);
    const header = document.createElement('div');
    header.className = 'curator-reference-summary';
    header.innerHTML = `<div><strong data-reference-title></strong><p data-reference-description></p></div><div class="curator-reference-summary-actions"><button type="button" class="curator-small-button" data-reference-toggle aria-controls="${editor.id}"></button></div>`;
    if (remove) header.querySelector('.curator-reference-summary-actions').append(remove);
    row.prepend(header, editor);
    setReferenceExpanded(row, ![...editor.querySelectorAll('input,select')].every((control) => control.checkValidity()));
  }
  function revealInvalidControl(control) {
    const row = control.closest('[data-curator-reference-row]');
    if (row) setReferenceExpanded(row, true);
    let ancestor = control.parentElement;
    while (ancestor) { if (ancestor.tagName === 'DETAILS') ancestor.open = true; ancestor = ancestor.parentElement; }
    control.reportValidity();
    control.focus();
  }
  function validateLookStep(form, step) {
    const section = form.querySelector(`[data-look-step="${step}"]`);
    for (const control of section.querySelectorAll("input,select,textarea")) {
      if (!control.checkValidity()) { showLookStep(form, step); revealInvalidControl(control); return false; }
    }
    let payload;
    try { payload = collectLookPayload(form); } catch (error) { showLookStep(form, 1); setFormStatus(form.querySelector("[data-curator-look-status]"), error.message); return false; }
    const message = step === 1
      ? (!payload.styles.length
          ? "Pilih minimal satu tag style."
          : (!payload.gallery.length
              ? "Pilih minimal 1 foto untuk kurasi ini."
              : (payload.galleryFiles.some((file) => file.size > 20 * 1024 * 1024) ? "Ukuran file sumber maksimal 20 MB per foto." : "")))
      : validateLookPayload(payload, Boolean(form.dataset.curatorEditId));
    if (message) { showLookStep(form, step); setFormStatus(form.querySelector("[data-curator-look-status]"), message); return false; }
    return true;
  }
  function showLookStep(form, step, focus = true) {
    form.dataset.currentStep = String(step);
    form.querySelectorAll("[data-look-step]").forEach((section) => { section.hidden = Number(section.dataset.lookStep) !== step; });
    form.querySelectorAll("[data-look-step-go]").forEach((button) => { if (Number(button.dataset.lookStepGo) === step) button.setAttribute("aria-current", "step"); else button.removeAttribute("aria-current"); });
    form.querySelector("[data-look-step-back]").hidden = step === 1;
    form.querySelector("[data-look-step-next]").hidden = step === 3;
    form.querySelector('[type="submit"]').hidden = step !== 3;
    setFormStatus(form.querySelector("[data-curator-look-status]"), "");
    if (step === 3) renderLookReview(form);
    if (focus) form.querySelector(`[data-look-step-go="${step}"]`).focus();
  }
  function goLookStep(form, step) {
    const current = Number(form.dataset.currentStep || 1);
    if (step > current) for (let index = 1; index < step; index++) if (!validateLookStep(form, index)) return;
    showLookStep(form, step);
  }
  function renderPhotoStrip(form) {
    const strip = form?.querySelector("[data-curator-photo-strip]");
    const dropzone = form?.querySelector("[data-curator-upload-dropzone]");
    const status = form?.querySelector("[data-curator-photo-status]");
    if (!strip) return;
    const photos = asArray(form._curatorPhotos);
    if (dropzone) dropzone.hidden = photos.length >= 3;
    if (!photos.length) {
      strip.innerHTML = "";
      if (status) status.textContent = "";
      return;
    }
    strip.innerHTML = photos.map((photo, index) => {
      const src = photo.previewUrl || publicImage(photo.path);
      return `<div class="curator-photo-tile" data-photo-index="${index}">
        <div class="curator-photo-thumb">
          <img src="${esc(src)}" width="180" height="240" alt="Foto ${index + 1}" />
          ${index === 0 ? `<span class="curator-photo-badge">Cover</span>` : `<button class="curator-photo-cover-btn" type="button" data-curator-photo-cover="${index}">Jadikan cover</button>`}
          <button class="curator-photo-remove" type="button" data-curator-photo-remove="${index}" aria-label="Hapus foto ${index + 1}">×</button>
        </div>
        <div class="curator-photo-tile-bar">
          <span>${photo.skippedCrop ? "3:4 siap" : `Foto ${index + 1}`}</span>
          ${photo.rawFile || photo.file ? `<button class="curator-photo-crop-btn" type="button" data-curator-photo-crop="${index}">Crop</button>` : ""}
        </div>
      </div>`;
    }).join("");
    if (status) status.textContent = `${photos.length} / 3 foto siap${photos.length > 1 ? " · akan tampil sebagai carousel" : ""}.`;
  }
  function initMultiPhotoGallery(form, editing = null) {
    if (!form) return;
    if (!Array.isArray(form._curatorPhotos)) {
      const source = asArray(editing?.gallery).length
        ? asArray(editing.gallery)
        : (editing?.coverImagePath || editing?.coverImage ? [{ path: editing.coverImagePath || editing.coverImage, aspect: "portrait", alt: editing.coverAlt || "" }] : []);
      form._curatorPhotos = source.slice(0, 3).map((entry) => {
        const item = normaliseGalleryEntry(entry, "portrait");
        return item?.path ? { file: null, rawFile: null, path: item.path, aspect: "portrait", alt: item.alt || "", previewUrl: publicImage(item.path), skippedCrop: true } : null;
      }).filter(Boolean);
    }
    renderPhotoStrip(form);
  }
  async function handleMultiPhotoFiles(form, fileList) {
    const files = [...(fileList || [])].filter(Boolean);
    if (!form || !files.length) return;
    if (!Array.isArray(form._curatorPhotos)) form._curatorPhotos = [];
    const remaining = Math.max(0, 3 - form._curatorPhotos.length);
    if (!remaining) { showToast("Maksimal 3 foto per look."); return; }
    const queue = files.slice(0, remaining);
    if (files.length > remaining) showToast(`Hanya ${remaining} foto tambahan yang diproses (maks. 3 foto).`);
    const status = form.querySelector("[data-curator-photo-status]");
    const dialog = document.getElementById("curatorStudioDialog");
    for (let i = 0; i < queue.length; i += 1) {
      const file = queue[i];
      if (status) status.textContent = `Memproses foto ${form._curatorPhotos.length + 1}…`;
      try {
        const prepared = window.COMOOTDImageCropper?.prepareFile
          ? await window.COMOOTDImageCropper.prepareFile(file, { aspect: "portrait", autoSkipIfMatched: true, host: dialog, label: `foto ${form._curatorPhotos.length + 1}` })
          : { file, rawFile: file, aspect: "portrait", skippedCrop: true };
        if (!prepared) continue;
        const previewUrl = URL.createObjectURL(prepared.file);
        form._curatorPhotos.push({
          file: prepared.file,
          rawFile: prepared.rawFile || file,
          path: "",
          aspect: "portrait",
          alt: "",
          previewUrl,
          skippedCrop: Boolean(prepared.skippedCrop)
        });
        renderPhotoStrip(form);
        window.COMOOTDLookDrafts?.mark?.(form);
      } catch (error) {
        showToast(error?.message || "Foto belum dapat diproses.");
      }
    }
    renderPhotoStrip(form);
  }
  function renderLookReview(form) {
    const payload = collectLookPayload(form);
    const review = form.querySelector('[data-look-step="3"]');
    const total = payload.gallery.length;
    const isCarousel = total > 1;
    review.innerHTML = `<p class="curator-file-note">Pratinjau sebelum terbit. Periksa foto, produk, dan tujuan tautan.</p>
      <div class="curator-review-carousel${isCarousel ? " is-carousel" : ""}" data-review-carousel data-carousel-index="0">
        <div class="curator-review-stage" data-review-stage></div>
        ${isCarousel ? `<button class="look-carousel-nav look-carousel-prev" type="button" data-carousel-move="-1" aria-label="Foto sebelumnya">‹</button><button class="look-carousel-nav look-carousel-next" type="button" data-carousel-move="1" aria-label="Foto berikutnya">›</button><span class="look-carousel-counter" data-carousel-counter>1 / ${total}</span><div class="look-carousel-dots" data-carousel-dots>${payload.gallery.map((_, idx) => `<button type="button" class="look-carousel-dot${idx === 0 ? " is-active" : ""}" data-carousel-dot="${idx}" aria-label="Foto ${idx + 1}"></button>`).join("")}</div>` : ""}
      </div>
      <h4>${esc(payload.title)}</h4>
      <p class="curator-review-meta">${esc(payload.gender)} · ${esc(payload.styles.join(" · "))}</p>
      <ol class="curator-review-items">${payload.items.map((item) => `<li><strong>${esc(item.name)}</strong><p>${esc(categoryLabel(item.category))}</p>${item.marketplaceLinks.map((link) => `<p class="curator-review-url">${esc(link.label)}: ${esc(link.affiliateUrl)}</p>`).join("")}</li>`).join("")}</ol>`;
    const stage = review.querySelector("[data-review-stage]");
    payload.gallery.forEach((entry, idx) => {
      const slide = document.createElement("div");
      slide.className = "look-carousel-slide" + (idx === 0 ? " is-active" : "");
      const img = document.createElement("img");
      img.alt = `Foto ${entry.sortOrder}: ${payload.title}`;
      slide.append(img);
      stage.append(slide);
      if (entry.file) {
        const reader = new FileReader();
        reader.onload = () => { if (img.isConnected) img.src = reader.result; };
        reader.readAsDataURL(entry.file);
      } else img.src = publicImage(entry.path);
    });
  }
  function studioLibraryMarkup() {
    const looks = ownCuratorLooks().sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
    const quota = state.curator?.maxPublishedLooks || DEFAULT_QUOTA;
    const publishDisabled = publishedOwnLookCount() >= quota;
    return `<section class="curator-studio-panel" data-curator-studio-panel="looks"><p class="eyebrow" style="color:var(--clay)">YOUR LOOK LIBRARY</p><h3>Kelola kurasi kamu.</h3><p class="curator-studio-lede">Buat, edit, atau hapus look. Look yang diterbitkan langsung tampil di profil publikmu.</p><div class="curator-library-actions"><button class="button" type="button" data-curator-new-look${publishDisabled ? " disabled title=\"Batas look aktif sudah tercapai\"" : ""}>+ Buat look baru</button><div class="curator-draft-pop" data-draft-pop><button class="curator-pop-trigger" type="button" data-toggle-draft-pop aria-expanded="false" aria-controls="curatorDraftPopover"><svg class="curator-pop-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg><span>Draf</span><b class="curator-pop-badge" data-draft-count>0</b></button><div class="curator-pop-panel" id="curatorDraftPopover" role="region" aria-label="Draf di perangkat ini" hidden><div class="curator-pop-head"><strong>Draf di perangkat ini</strong><button class="curator-pop-close" type="button" data-close-draft-pop aria-label="Tutup draf">×</button></div><div class="curator-pop-body" data-draft-pop-body><p class="curator-pop-empty">Memuat draf…</p></div></div></div></div>
      ${looks.length ? `<div class="curator-studio-library">${looks.map((look) => `<article class="curator-studio-look-row"><div>${publicImage(look.coverImage) ? `<img class="curator-studio-thumb" src="${esc(publicImage(look.coverImage))}" alt="" />` : `<div class="curator-studio-thumb"></div>`}</div><div><h4>${esc(look.title)}</h4><p>${esc(humanDate(look.publishedAt))} · ${look.items.length} produk</p></div><div class="curator-studio-row-actions"><a class="curator-small-button" href="/looks/${encodeURIComponent(look.slug)}">Lihat ↗</a><button class="curator-small-button" type="button" data-edit-curator-look="${esc(look.id)}">Edit</button><button class="curator-small-button danger" type="button" data-delete-curator-look="${esc(look.id)}">Hapus</button></div></article>`).join("")}</div>` : `<div class="curator-studio-placeholder">Belum ada kurasi. Buat look pertamamu sekarang.</div>`}
    </section>`;
  }
  function studioInsightsMarkup() {
    return `<section class="curator-studio-panel" data-curator-studio-panel="analytics"><p class="eyebrow" style="color:var(--clay)">STATISTIK</p><h3>Performa kurasimu</h3><p class="curator-studio-lede">Pantau semua metrik sekaligus atau pilih satu statistik di grafik.</p><div data-insights-dashboard="curator"><div class="insights-loading">Memuat statistik kuratormu…</div></div></section>`;
  }
  function renderStudio(tab = state.studioTab) {
    const dialog = document.getElementById("curatorStudioDialog");
    if (!dialog || !state.curator) return;
    state.studioTab = tab;
    const quota = state.curator.maxPublishedLooks || DEFAULT_QUOTA;
    const count = publishedOwnLookCount();
    const body = state.editingLook ? lookEditorMarkup(state.editingLook) : (tab === "profile" ? profileEditorMarkup(state.curator) : tab === "analytics" ? studioInsightsMarkup() : studioLibraryMarkup());
    window.requestAnimationFrame(() => {
      const labels = { looks:"Koleksi look", profile:"Profil", analytics:"Statistik" };
      dialog.querySelectorAll("[data-curator-studio-tab]").forEach((button) => { button.textContent = labels[button.dataset.curatorStudioTab]; });
      const library = dialog.querySelector('[data-curator-studio-panel="looks"]');
      if (library) {
        library.querySelector("h3").textContent = "Kelola kurasi kamu.";
        library.querySelector(".curator-studio-lede").textContent = "Buat, edit, atau hapus look. Look yang diterbitkan langsung tersedia di profil publik.";
        renderCuratorChecklist(library);
      }
      const form = dialog.querySelector("[data-curator-look-form]");
      initializeLookSteps(form);
      initMultiPhotoGallery(form, state.editingLook);
      const avatarInput = dialog.querySelector("#curatorAvatarInput");
      bindImageCropper(avatarInput, { defaultAspect:"square", lockedAspect:"square", label:"foto profil" });
      if (form) {
        const { _draft, ...base } = state.editingLook || {};
        window.COMOOTDLookDrafts.attach(form, { owner:state.user.id, base, draft:_draft, getFile:preparedImageFile, getAspect:selectedImageAspect, row:productReferenceMarkup, restored:(restoredForm) => {
          renderPhotoStrip(restoredForm);
          updateReferenceControls(restoredForm);
          restoredForm.querySelectorAll('[data-curator-reference-row]').forEach(syncReferenceSource);
          restoredForm.querySelectorAll("[data-curator-choice-picker]").forEach(refreshChoicePicker);
          showLookStep(restoredForm, Math.min(2, Math.max(1, Number(_draft?.step || 1))), false);
        } });
      } else if (tab === "looks") void renderDraftList(dialog);
    });
    dialog.innerHTML = `<button class="icon-button curator-studio-close" type="button" data-close-curator-studio aria-label="Tutup Curator Studio">×</button><div class="curator-studio-shell"><aside class="curator-studio-side"><p class="eyebrow">COMOOTD / CURATOR</p><h2>Studio<br />${esc(state.curator.displayName.split(" ")[0])}</h2><div class="curator-studio-quota"><strong>${count} / ${quota}</strong><span>Look aktif di Starter</span></div><nav class="curator-studio-tabs" aria-label="Menu Curator Studio"><button class="curator-studio-tab${tab === "looks" && !state.editingLook ? " is-active" : ""}" type="button" data-curator-studio-tab="looks">Look library</button><button class="curator-studio-tab${tab === "profile" && !state.editingLook ? " is-active" : ""}" type="button" data-curator-studio-tab="profile">Profile</button><button class="curator-studio-tab${tab === "analytics" && !state.editingLook ? " is-active" : ""}" type="button" data-curator-studio-tab="analytics">Analytics</button></nav></aside><div class="curator-studio-main">${body}</div></div>`;
  }
  async function openStudio() {
    if (!state.user) { showToast("Masuk terlebih dahulu untuk membuka Curator Studio."); openAccount(); return; }
    if (!state.curator?.isActive || !state.curator.handle) { openOnboarding(); return; }
    const dialog = document.getElementById("curatorStudioDialog");
    const owner=state.user.id;
    try { const catalogue=await cloud().loadState({studio:true}); if(state.user?.id!==owner) return; mergeCatalogue(catalogue); }
    catch { showToast("Studio belum berhasil dimuat. Coba lagi."); return; }
    renderStudio("looks");
    if (!dialog.open) dialog.showModal();
    window.setTimeout(() => dialog.querySelector("[data-curator-new-look]")?.focus(), 0);
  }
  function renderCuratorChecklist(panel) {
    const key = `comootd-curator-guide:${state.user.id}`;
    try { if (localStorage.getItem(key) === "hidden") return; } catch {}
    const profileReady = Boolean(state.curator.displayName && state.curator.jobTags?.length);
    const hasLook = publishedOwnLookCount() > 0;
    const guide = document.createElement("section");
    guide.className = "curator-onboarding-checklist";
    guide.setAttribute("aria-label", "Panduan kurator baru");
    guide.innerHTML = `<h4>Mulai sebagai kurator</h4><ol><li><span>${profileReady ? "✓" : "1."} Nama dan tag profil</span><button class="curator-small-button" type="button" data-curator-studio-tab="profile">Lengkapi profil</button></li><li><span>${hasLook ? "✓" : "2."} Terbitkan look pertama</span><button class="curator-small-button" type="button" data-curator-new-look${publishedOwnLookCount() >= (state.curator.maxPublishedLooks || DEFAULT_QUOTA) ? " disabled" : ""}>Buat look</button></li><li><span>3. Periksa tampilan pengunjung</span><a class="curator-small-button" href="/curators/${encodeURIComponent(state.curator.handle)}" target="_blank" rel="noopener">Lihat profil publik ↗</a></li></ol><button type="button" class="curator-small-button" data-dismiss-curator-guide>Sembunyikan panduan</button>`;
    guide.querySelector("[data-dismiss-curator-guide]").onclick = () => { try { localStorage.setItem(key, "hidden"); } catch {} guide.remove(); };
    panel.prepend(guide);
  }
  async function renderDraftList(dialog) {
    const owner = state.user?.id;
    const panel = dialog.querySelector('[data-curator-studio-panel="looks"]');
    if (!panel || !owner) return;
    const popWrap = panel.querySelector("[data-draft-pop]");
    const trigger = popWrap?.querySelector("[data-toggle-draft-pop]");
    const countNode = popWrap?.querySelector("[data-draft-count]");
    const popover = popWrap?.querySelector("#curatorDraftPopover");
    const body = popWrap?.querySelector("[data-draft-pop-body]");
    if (!popWrap || !trigger || !popover || !body) return;
    const setOpen = (open) => {
      popover.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      popWrap.classList.toggle("is-open", open);
    };
    trigger.onclick = (event) => {
      event.stopPropagation();
      setOpen(popover.hidden);
    };
    popWrap.querySelector("[data-close-draft-pop]")?.addEventListener("click", () => setOpen(false));
    panel.addEventListener("click", (event) => {
      if (!popover.hidden && !event.target.closest("[data-draft-pop]")) setOpen(false);
    });
    const populate = async () => {
      try {
        const drafts = await window.COMOOTDLookDrafts.list(owner);
        if (!popWrap.isConnected || state.user?.id !== owner) return;
        if (countNode) countNode.textContent = String(drafts.length);
        trigger.classList.toggle("has-items", drafts.length > 0);
        body.innerHTML = "";
        if (!drafts.length) {
          body.innerHTML = '<p class="curator-pop-empty">Belum ada draf tersimpan di perangkat ini.</p>';
          return;
        }
        drafts.forEach((draft) => {
          const item = document.createElement("div");
          item.className = "curator-pop-item";
          const openBtn = document.createElement("button");
          openBtn.type = "button";
          openBtn.className = "curator-pop-item-open";
          openBtn.innerHTML = `<strong>${esc(draft.title || "Look tanpa judul")}</strong><small>${esc(new Date(draft.updatedAt).toLocaleString("id-ID", { day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit" }))}</small>`;
          openBtn.onclick = () => {
            if (state.user?.id !== owner) return;
            if (draft.base.id && !ownCuratorLooks().some((look) => look.id === draft.base.id)) { showToast("Look asli sudah tidak tersedia. Draf tidak dapat diterbitkan sebagai perubahan."); return; }
            setOpen(false);
            state.editingLook = { ...draft.base, _draft:draft };
            renderStudio("looks");
          };
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "curator-pop-item-del";
          delBtn.setAttribute("aria-label", `Hapus draf ${draft.title || ""}`);
          delBtn.title = "Hapus draf";
          delBtn.textContent = "×";
          delBtn.onclick = async () => {
            try {
              await window.COMOOTDLookDrafts.remove?.(draft.key);
              await populate();
            } catch { showToast("Draf belum dapat dihapus."); }
          };
          item.append(openBtn, delBtn);
          body.append(item);
        });
      } catch {
        body.innerHTML = '<p class="curator-pop-empty">Draf tidak dapat dibaca. Penyimpanan browser mungkin dibatasi.</p>';
        const retry = document.createElement("button");
        retry.type = "button"; retry.className = "curator-small-button"; retry.textContent = "Coba lagi";
        retry.onclick = () => { void populate(); };
        body.append(retry);
      }
    };
    await populate();
  }
  function setFormStatus(target, message, success = false) {
    if (!target) return;
    target.textContent = message || "";
    target.classList.toggle("is-success", Boolean(success));
  }
  function updateReferenceControls(form) {
    const rows = form?.querySelectorAll("[data-curator-reference-row]") || [];
    const count = rows.length;
    const countNode = form?.querySelector("[data-curator-reference-count]");
    if (countNode) countNode.textContent = `${count} / ${MAX_REFERENCES}`;
    form?.querySelector("[data-add-curator-reference]")?.toggleAttribute("disabled", count >= MAX_REFERENCES);
    rows.forEach((row) => {
      labelReferenceFields(row);
      prepareReferenceCard(row);
      const remove = row.querySelector("[data-remove-curator-reference]");
      if (remove) remove.disabled = count <= MIN_REFERENCES;
    });
  }
  function refreshChoicePicker(picker) {
    if (!picker) return;
    const maximum = Number(picker.dataset.maxSelections || 3);
    const active = picker.querySelectorAll("input:checked");
    picker.querySelector("[data-curator-choice-count]")?.replaceChildren(`${active.length} / ${maximum}`);
    picker.querySelectorAll(".curator-choice").forEach((choice) => choice.classList.toggle("is-selected", Boolean(choice.querySelector("input")?.checked)));
  }
  function collectGalleryPayload(form) {
    const photos = asArray(form?._curatorPhotos).slice(0, 3);
    const gallery = photos.map((entry, index) => {
      const normalizedPath = stripPublicMediaPrefix(entry.path || "");
      return {
        sortOrder: index + 1,
        role: index === 0 ? "cover" : "gallery",
        file: entry.file || null,
        aspect: "portrait",
        currentPath: normalizedPath,
        path: normalizedPath,
        alt: entry.alt || ""
      };
    }).filter((entry) => entry.file || entry.path);
    const cover = gallery[0] || null;
    return {
      coverFile: cover?.file || null,
      currentCoverPath: cover?.path || "",
      coverAspect: "portrait",
      galleryFiles: gallery.map((entry) => entry.file).filter(Boolean),
      gallery
    };
  }
  function collectLookPayload(form) {
    const references = [...form.querySelectorAll("[data-curator-reference-row]")].map((row) => {
      const affiliateUrl = compact(row.querySelector("[name=referenceUrl]")?.value);
      const affiliatePlatform = marketplaceFromUrl(affiliateUrl);
      const secondaryUrl = compact(row.querySelector("[name=referenceSecondaryUrl]")?.value);
      let marketplaceLinks = [{ marketplace:affiliatePlatform, affiliateUrl, label:MARKETPLACES[affiliatePlatform]?.label || "Website", isPrimary:true }];
      if (secondaryUrl) {
        const secondaryMarketplace=marketplaceFromUrl(secondaryUrl);
        marketplaceLinks.push({ marketplace:secondaryMarketplace, affiliateUrl:secondaryUrl, label:MARKETPLACES[secondaryMarketplace]?.label || "Website", isPrimary:false });
        const preferred=marketplaceLinks.findIndex((destination)=>destination.marketplace!=="website");
        marketplaceLinks=marketplaceLinks.map((destination,index)=>({...destination,isPrimary:index===(preferred>=0?preferred:0)}));
      }
      const primary=marketplaceLinks.find((destination)=>destination.isPrimary) || marketplaceLinks[0];
      return {
        category: compact(row.querySelector("[name=referenceCategory]")?.value || "other"),
        name: compact(row.querySelector("[name=referenceName]")?.value),
        colorLabel: "",
        price: null,
        affiliatePlatform:primary.marketplace,
        affiliateUrl:primary.affiliateUrl,
        marketplaceLinks
      };
    });
    const galleryPayload = collectGalleryPayload(form);
    return {
      title: compact(form.elements.title?.value),
      excerpt: "",
      gender: compact(form.elements.gender?.value || "Uniseks"),
      tone: DEFAULT_LOOK_TONE,
      styles: normaliseLookStyleTags([...form.querySelectorAll('input[name="styles"]:checked')].map((input) => input.value), 3),
      ...galleryPayload,
      items: references
    };
  }
  function validateLookPayload(payload, editing) {
    if (!payload.title) return "Nama look wajib diisi.";
    if (!payload.styles.length) return "Pilih minimal satu tag style.";
    if (!payload.gallery.length && !editing) return "Tambahkan minimal 1 foto untuk look baru.";
    if ((payload.galleryFiles || []).some((file) => file.size > 20 * 1024 * 1024)) return "Ukuran file sumber maksimal 20 MB per foto.";
    if (payload.items.length < MIN_REFERENCES || payload.items.length > MAX_REFERENCES) return `Tambahkan ${MIN_REFERENCES}–${MAX_REFERENCES} produk ke dalam look.`;
    if (payload.items.some((item) => !item.name || !item.affiliateUrl)) return "Setiap produk membutuhkan nama dan link produk.";
    if (payload.items.some((item) => !item.affiliatePlatform || marketplaceFromUrl(item.affiliateUrl) !== item.affiliatePlatform)) return "Pastikan setiap link tujuan memakai alamat HTTPS publik.";
    if (payload.items.some((item) => item.marketplaceLinks.length > 1 && item.marketplaceLinks[0].marketplace === item.marketplaceLinks[1].marketplace)) return "Link alternatif harus memakai jenis platform yang berbeda.";
    if (payload.items.some((item) => item.marketplaceLinks.some((link) => !link.marketplace || marketplaceFromUrl(link.affiliateUrl) !== link.marketplace))) return "Pastikan setiap link tujuan memakai alamat HTTPS publik.";
    return "";
  }

  async function getCurrentUser() {
    const api = cloud();
    if (!api) return null;
    try {
      if (typeof api.getCurrentUser === "function") {
        const result = await api.getCurrentUser();
        if (result?.user) return result.user;
        if (result?.data?.user) return result.data.user;
        if (result?.id) return result;
      }
      if (typeof api.getSession === "function") {
        const result = await api.getSession();
        return result?.user || result?.data?.session?.user || result?.session?.user || null;
      }
    } catch (error) { console.warn("Unable to read COMOOTD member session", error); }
    return null;
  }
  async function refresh({ quiet = true } = {}) {
    const api = cloud();
    if (!api || typeof api.loadState !== "function") {
      renderHome();
      renderRoute();
      return;
    }
    const version = ++state.refreshVersion;
    try {
      const [catalogue, user] = await Promise.all([api.loadState({ admin: false, studio:Boolean(document.getElementById("curatorStudioDialog")?.open) }), getCurrentUser()]);
      if (version !== state.refreshVersion) return;
      if (state.user?.id && state.user.id !== user?.id) {
        const previousDialog = document.getElementById("curatorStudioDialog");
        await window.COMOOTDLookDrafts.save(previousDialog?.querySelector("[data-curator-look-form]"));
        previousDialog?.close();
        if (previousDialog) previousDialog.innerHTML = "";
        state.editingLook = null;
      }
      state.catalogue = catalogue || { looks: [], curators: [] };
      directoryPages.clear();
      state.user = user;
      state.curator = null;
      state.application = null;
      state.liked = new Set();
      if (user?.id) {
        const jobs = [];
        if (typeof api.getCuratorProfile === "function") jobs.push(api.getCuratorProfile());
        else jobs.push(Promise.resolve(null));
        if (typeof api.loadMyLookLikes === "function") jobs.push(api.loadMyLookLikes());
        else jobs.push(Promise.resolve([]));
        if (typeof api.getCuratorApplication === "function") jobs.push(api.getCuratorApplication());
        else jobs.push(Promise.resolve(null));
        const [curatorRaw, likesRaw, applicationRaw] = await Promise.all(jobs);
        if (version !== state.refreshVersion) return;
        // The adapter returns a wrapper for every signed-in member. Only the
        // nested `curator` value represents an activated Curator profile.
        const curatorSource = curatorRaw?.curator || (curatorRaw?.handle ? curatorRaw : null);
        if (curatorSource) state.curator = normaliseCurator(curatorSource);
        state.application = applicationRaw || null;
        const likeRows = asArray(likesRaw?.likes || likesRaw);
        state.liked = new Set(likeRows.map((entry) => String(entry?.lookId || entry?.look_id || entry)).filter(Boolean));
      }
      renderHome();
      ensureMemberPrompt();
      renderRoute();
    } catch (error) {
      console.warn("Unable to load COMOOTD curator data", error);
      if (!quiet) showToast("Kurasi contributor belum dapat dimuat. Coba lagi sesaat lagi.");
      renderHome();
      renderRoute();
    }
  }
  function ensureMemberPrompt() {
    const slot = document.getElementById("profileCuratorSlot");
    if (!slot) return;
    const roleNode = document.getElementById("profileHubRole");
    const avatarNode = document.getElementById("profileHubAvatar");
    const key = [state.user?.id || "", state.user?.isAdmin ? "1" : "0", state.curator?.isActive ? "1" : "0", state.curator?.handle || "", state.curator?.trustLevel || "", state.curator?.avatarPath || "", state.application?.status || ""].join("|");
    if (slot.dataset.renderedKey === key) return;
    slot.dataset.renderedKey = key;
    if (!state.user) {
      slot.innerHTML = "";
      if (roleNode) delete roleNode.dataset.curatorRole;
      return;
    }
    if (state.curator?.isActive && state.curator?.handle) {
      if (roleNode) {
        roleNode.dataset.curatorRole = "true";
        roleNode.textContent = state.curator.trustLevel === "editorial" ? "Editorial" : state.curator.trustLevel === "verified" ? "Verified Curator" : "Curator";
        roleNode.className = "profile-hub-role is-curator";
      }
      if (avatarNode && state.curator.avatarPath) {
        const src = publicImage(state.curator.avatarPath);
        if (src) avatarNode.innerHTML = `<img src="${esc(src)}" width="48" height="48" alt="" />`;
      }
      slot.innerHTML = `<button class="profile-shortcut-primary" type="button" data-open-curator-studio>Buka Curator Studio</button><a class="profile-shortcut-secondary" href="/curators/${encodeURIComponent(state.curator.handle)}" data-curator-route="${esc(state.curator.handle)}">Lihat profil publik</a>`;
      return;
    }
    if (roleNode) delete roleNode.dataset.curatorRole;
    const pending = state.application?.status === "submitted";
    const adminBtn = state.user.isAdmin ? `<button class="profile-shortcut-primary" type="button" data-profile-open-admin-studio>Buka Admin Studio</button>` : "";
    const curatorBtn = `<button class="${adminBtn ? "profile-shortcut-secondary" : "profile-shortcut-primary"}" type="button" data-open-curator-onboard>${pending ? "Status pengajuan Curator" : "Ajukan diri sebagai Curator"}</button>`;
    slot.innerHTML = `${adminBtn}${curatorBtn}`;
  }
  function updateLookPopularity(id, amount) {
    if (!amount) return;
    const creatorIds = new Set();
    let updatedPopularity = null;
    asArray(state.catalogue.looks).forEach((entry) => {
      if (String(entry.id) === String(id)) {
        entry.popularity = Math.max(0, (Number(entry.popularity) || 0) + amount);
        updatedPopularity = entry.popularity;
        const cid = String(entry.creatorId || entry.creator_id || entry.creator?.userId || "");
        if (cid) creatorIds.add(cid);
      }
    });
    directoryPages.forEach((cached) => {
      asArray(cached?.entries).forEach((entry) => {
        if (String(entry?.id) === String(id)) {
          entry.popularity = Math.max(0, (Number(entry.popularity) || 0) + amount);
          if (updatedPopularity === null) updatedPopularity = entry.popularity;
          const cid = String(entry.creatorId || entry.creator_id || entry.creator?.userId || "");
          if (cid) creatorIds.add(cid);
        }
      });
    });
    if (creatorIds.size) {
      asArray(state.catalogue.curators).forEach((curator) => {
        const cid = String(curator.userId || curator.user_id || curator.id || "");
        if (creatorIds.has(cid) && typeof curator.totalLikes === "number") {
          curator.totalLikes = Math.max(0, curator.totalLikes + amount);
        }
      });
    }
    const layer = document.getElementById("curatorRouteLayer");
    if (layer && state.routeOpen) {
      const liked = state.liked.has(String(id));
      layer.querySelectorAll(`[data-toggle-curator-like="${CSS.escape(String(id))}"]`).forEach((btn) => {
        btn.setAttribute("aria-pressed", String(liked));
      });
      if (updatedPopularity !== null) {
        layer.querySelectorAll(`[data-curator-look-like-count="${CSS.escape(String(id))}"]`).forEach((node) => {
          node.textContent = compactCount(updatedPopularity);
        });
      }
      const renderedHandle = layer.querySelector("[data-curator-profile-handle]")?.dataset.curatorProfileHandle || "";
      const renderedCurator = renderedHandle ? allCurators().find((item) => item.handle === renderedHandle) : null;
      if (renderedCurator && creatorIds.has(renderedCurator.userId)) {
        const likeStat = layer.querySelector('[data-curator-stat="likes"]');
        const totalLikes = renderedCurator.totalLikes ?? curatorLooks(renderedCurator).reduce((total, look) => total + look.popularity, 0);
        if (likeStat) likeStat.textContent = compactCount(totalLikes);
      }
    }
  }
  async function toggleLike(id, button) {
    if (!state.user) { showToast("Masuk terlebih dahulu untuk menyukai kurasi."); openAccount(); return; }
    const api = cloud();
    if (!api || typeof api.toggleLookLike !== "function") { showToast("Fitur like belum siap saat ini."); return; }
    button?.setAttribute("aria-busy", "true");
    try {
      const wasLiked = state.liked.has(String(id));
      const result = await api.toggleLookLike(id);
      const liked = typeof result?.liked === "boolean" ? result.liked : (typeof result?.isLiked === "boolean" ? result.isLiked : !wasLiked);
      if (liked) state.liked.add(String(id)); else state.liked.delete(String(id));
      updateLookPopularity(id, liked === wasLiked ? 0 : (liked ? 1 : -1));
      renderHome();
      renderRoute();
      window.dispatchEvent(new CustomEvent("comootd:like-change", { detail: { source: "curator", lookId: String(id), liked, delta: liked === wasLiked ? 0 : (liked ? 1 : -1) } }));
    } catch (error) {
      showToast(error?.message || "Like belum dapat disimpan. Coba lagi.");
    } finally { button?.removeAttribute("aria-busy"); }
  }
  async function shareUrl(url, title, text) {
    const absolute = new URL(url, location.origin).href;
    try {
      if (navigator.share) { await navigator.share({ title, text, url: absolute }); return; }
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(absolute); showToast("Link sudah disalin."); return; }
      const field = document.createElement("textarea");
      field.value = absolute;
      field.style.position = "fixed";
      document.body.append(field);
      field.select();
      document.execCommand("copy");
      field.remove();
      showToast("Link sudah disalin.");
    } catch (error) {
      if (error?.name !== "AbortError") showToast("Link belum dapat dibagikan. Coba lagi.");
    }
  }

  async function submitOnboarding(form) {
    const api = cloud();
    const status = form.querySelector("[data-curator-onboard-status]");
    const submit = form.querySelector("[type=submit]");
    if (!api || typeof api.submitCuratorApplication !== "function") { setFormStatus(status, "Pengajuan Curator belum tersambung. Coba lagi sesaat lagi."); return; }
    const payload = {
      displayName: compact(form.elements.displayName?.value),
      handle: safeHandle(form.elements.handle?.value),
      profileTags: controlledValuesFromForm(form, "profileTags", curatorProfileTagOptions(), 5),
      bio: compact(form.elements.bio?.value),
      contactEmail: compact(form.elements.contactEmail?.value),
      instagramUrl: compact(form.elements.instagramUrl?.value),
      tiktokUrl: compact(form.elements.tiktokUrl?.value),
      portfolioUrl: compact(form.elements.portfolioUrl?.value),
      motivation: compact(form.elements.motivation?.value)
    };
    if (!/^[a-z0-9]+(?:[a-z0-9_-]*[a-z0-9])?$/.test(payload.handle) || payload.handle.length < 3 || payload.handle.length > 32) { setFormStatus(status, "Handle harus 3–32 karakter dan hanya memakai huruf kecil, angka, _ atau -."); return; }
    submit.disabled = true;
    setFormStatus(status, "Mengirim pengajuan…");
    try {
      await api.submitCuratorApplication(payload);
      setFormStatus(status, "Pengajuan sudah dikirim.", true);
      await refresh({ quiet: false });
      openOnboarding();
      showToast("Pengajuan Curator sudah masuk ke tim COMOOTD.");
    } catch (error) {
      setFormStatus(status, error?.message || "Pengajuan Curator belum dapat dikirim.");
    } finally { submit.disabled = false; }
  }

  async function withdrawApplication(button) {
    const api = cloud();
    if (!api || typeof api.withdrawCuratorApplication !== "function") return;
    button.disabled = true;
    button.textContent = "Membatalkan…";
    try {
      await api.withdrawCuratorApplication();
      await refresh({ quiet:false });
      document.getElementById("curatorOnboardDialog")?.close();
      showToast("Pengajuan Curator dibatalkan.");
    } catch (error) {
      showToast(error?.message || "Pengajuan belum dapat dibatalkan.");
      button.disabled = false;
      button.textContent = "Batalkan pengajuan";
    }
  }
  async function submitProfile(form) {
    const api = cloud();
    const status = form.querySelector("[data-curator-profile-status]");
    const submit = form.querySelector("[type=submit]");
    if (!api || typeof api.saveCuratorProfile !== "function") { setFormStatus(status, "Profil belum tersambung. Coba lagi sesaat lagi."); return; }
    const avatarInput = form.elements.avatarFile;
    const avatarFile = preparedImageFile(avatarInput);
    const heightInput = form.elements.heightCm;
    const weightInput = form.elements.weightKg;
    const heightCm = optionalMetric(heightInput?.value, 100, 250);
    const weightKg = optionalMetric(weightInput?.value, 25, 300, 1);
    const socials = Object.keys(SOCIAL_LABELS).map((platform) => ({ platform, url: compact(form.elements[`social-${platform}`]?.value) })).filter((entry) => entry.url);
    const invalidSocial = socials.find((entry) => !/^https:\/\//i.test(entry.url));
    const payload = {
      displayName: compact(form.elements.displayName?.value),
      handle: safeHandle(form.elements.handle?.value),
      bio: compact(form.elements.bio?.value),
      profileTags: controlledValuesFromForm(form, "profileTags", curatorProfileTagOptions(), 5),
      avatarFile,
      heightCm,
      weightKg,
      bodyMetricsPublic: true,
      socials,
      socialLinks: socials
    };
    if (!payload.displayName || !payload.handle) { setFormStatus(status, "Nama tampil dan handle wajib diisi."); return; }
    if (!/^[a-z0-9]+(?:[a-z0-9_-]*[a-z0-9])?$/.test(payload.handle) || payload.handle.length < 3 || payload.handle.length > 32) { setFormStatus(status, "Handle harus 3–32 karakter dan hanya memakai huruf kecil, angka, _ atau -."); return; }
    if (avatarFile && avatarFile.size > 20 * 1024 * 1024) { setFormStatus(status, "Ukuran file sumber foto profil maksimal 20 MB."); return; }
    if (compact(heightInput?.value) && heightCm === null) { setFormStatus(status, "Tinggi badan harus berada di antara 100–250 cm."); return; }
    if (compact(weightInput?.value) && weightKg === null) { setFormStatus(status, "Berat badan harus berada di antara 25–300 kg."); return; }
    if (invalidSocial) { setFormStatus(status, "Gunakan alamat lengkap yang dimulai dengan https:// untuk social link."); return; }
    submit.disabled = true;
    setFormStatus(status, "Menyimpan profil…");
    try {
      await api.saveCuratorProfile(payload);
      await refresh({ quiet: false });
      renderStudio("profile");
      setFormStatus(document.querySelector("[data-curator-profile-status]"), "Profil berhasil diperbarui.", true);
      showToast("Profil curator disimpan.");
    } catch (error) {
      setFormStatus(status, error?.message || "Profil belum dapat disimpan.");
    } finally { submit.disabled = false; }
  }
  async function submitLook(form) {
    if (form._draftSession?.publishing) return;
    if (Number(form.dataset.currentStep || 1) !== 3) { goLookStep(form, Number(form.dataset.currentStep || 1) + 1); return; }
    if (!validateLookStep(form, 1) || !validateLookStep(form, 2)) return;
    const api = cloud();
    const status = form.querySelector("[data-curator-look-status]");
    const submit = form.querySelector("[type=submit]");
    const editId = compact(form.dataset.curatorEditId);
    try {
      const payload = collectLookPayload(form);
      const validation = validateLookPayload(payload, Boolean(editId));
      if (validation) { setFormStatus(status, validation); return; }
      if (!api || (editId ? typeof api.updateCuratorLook !== "function" : typeof api.createCuratorLook !== "function")) { setFormStatus(status, "Look belum tersambung. Coba lagi sesaat lagi."); return; }
      if (submit) submit.disabled = true;
      if (form._draftSession) form._draftSession.publishing = true;
      form.inert = true;
      if (form._draftSession) await window.COMOOTDLookDrafts.save(form);
      setFormStatus(status, "Mengunggah foto dan menyimpan look… Jangan tutup halaman.");
      if (editId) await api.updateCuratorLook({ id: editId, ...payload });
      else await api.createCuratorLook(payload);
      try { await window.COMOOTDLookDrafts.finish(form); } catch { showToast("Look terbit, tetapi draf lokal belum dapat dibersihkan. Jangan terbitkan draf yang sama lagi."); }
      state.editingLook = null;
      await refresh({ quiet: false });
      renderStudio("looks");
      showToast(editId ? "Look diperbarui." : "Look langsung diterbitkan.");
    } catch (error) {
      setFormStatus(status, error?.message || "Look belum dapat disimpan.");
    } finally { form.inert = false; if (form._draftSession) form._draftSession.publishing = false; if (submit) submit.disabled = false; }
  }
  async function deleteLook(id, trigger) {
    const api = cloud();
    const look = ownCuratorLooks().find((entry) => entry.id === String(id));
    if (!look || !api || typeof api.deleteCuratorLook !== "function") return;
    if (trigger?.dataset.archiveConfirmed !== "true") {
      trigger.dataset.archiveConfirmed = "true";
      trigger.textContent = "Konfirmasi hapus?";
      trigger.classList.add("is-confirming");
      showToast(`Klik sekali lagi untuk menghapus permanen “${look.title}”.`);
      window.setTimeout(() => {
        if (!trigger?.isConnected || trigger.dataset.archiveConfirmed !== "true") return;
        delete trigger.dataset.archiveConfirmed;
        trigger.textContent = "Hapus";
        trigger.classList.remove("is-confirming");
      }, 6000);
      return;
    }
    trigger.disabled = true;
    trigger.textContent = "Menghapus…";
    try {
      await api.deleteCuratorLook(look.id);
      state.catalogue.looks = asArray(state.catalogue.looks).filter((entry) => String(entry?.id) !== look.id);
      await refresh({ quiet: false });
      renderStudio("looks");
      showToast("Kurasi dihapus permanen.");
    } catch (error) {
      trigger.disabled = false;
      delete trigger.dataset.archiveConfirmed;
      trigger.textContent = "Hapus";
      trigger.classList.remove("is-confirming");
      showToast(error?.message || "Kurasi belum dapat dihapus.");
    }
  }

  async function onClick(event) {
    const pageLink=event.target.closest("#curatorRouteLayer [data-directory-page]");
    if(pageLink){
      if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({},"",pageLink.getAttribute("href")); renderRoute(); return;
    }
    const toggleReference = event.target.closest('[data-reference-toggle],[data-reference-done]');
    if (toggleReference) {
      const row = toggleReference.closest('[data-curator-reference-row]');
      const editor = row.querySelector('[data-reference-editor]');
      if (!editor.hidden) {
        const invalid = [...editor.querySelectorAll('input,select')].find((control) => !control.checkValidity());
        if (invalid) { revealInvalidControl(invalid); return; }
      }
      setReferenceExpanded(row, editor.hidden);
      row.querySelector('[data-reference-toggle]').focus();
      return;
    }
    const activeForm = document.querySelector("#curatorStudioDialog [data-curator-look-form]");
    if (event.target.closest("[data-close-curator-studio],[data-curator-studio-tab],[data-cancel-curator-edit]")) {
      if (!await window.COMOOTDLookDrafts.leave(activeForm)) return;
    }
    if (event.target.closest("[data-add-curator-reference],[data-remove-curator-reference],[data-look-step-go],[data-look-step-next],[data-look-step-back]")) {
      queueMicrotask(() => window.COMOOTDLookDrafts.mark(activeForm));
    }
    const routeLink = event.target.closest("[data-curator-route]");
    if (routeLink) { event.preventDefault(); document.getElementById("memberModal")?.close?.(); goToCurator(routeLink.dataset.curatorRoute); return; }
    if (event.target.closest("[data-curator-directory]")) { event.preventDefault(); goToDirectory(); return; }
    if (event.target.closest("[data-close-curator-route]")) { closeRoute({ navigate: true }); return; }
    if (event.target.closest("[data-open-curator-onboard]")) { document.getElementById("memberModal")?.close?.(); openOnboarding(); return; }
    if (event.target.closest("[data-open-curator-account]")) { openAccount(); return; }
    if (event.target.closest("[data-open-curator-studio]")) { document.getElementById("memberModal")?.close?.(); openStudio(); return; }
    if (event.target.closest("[data-close-curator-onboard]")) { document.getElementById("curatorOnboardDialog")?.close(); return; }
    const withdraw = event.target.closest("[data-withdraw-curator-application]");
    if (withdraw) { withdrawApplication(withdraw); return; }
    if (event.target.closest("[data-close-curator-studio]")) { document.getElementById("curatorStudioDialog")?.close(); return; }
    const studioTab = event.target.closest("[data-curator-studio-tab]");
    const stepButton = event.target.closest("[data-look-step-go],[data-look-step-next],[data-look-step-back]");
    if (stepButton) {
      const form = stepButton.closest("form");
      const next = stepButton.dataset.lookStepGo ? Number(stepButton.dataset.lookStepGo) : Number(form.dataset.currentStep) + (stepButton.hasAttribute("data-look-step-back") ? -1 : 1);
      goLookStep(form, next);
      return;
    }
    const photoRemove = event.target.closest("[data-curator-photo-remove]");
    if (photoRemove) {
      const form = photoRemove.closest("form");
      const idx = Number(photoRemove.dataset.curatorPhotoRemove);
      if (form && Array.isArray(form._curatorPhotos) && idx >= 0 && idx < form._curatorPhotos.length) {
        const [removed] = form._curatorPhotos.splice(idx, 1);
        if (removed?.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(removed.previewUrl);
        renderPhotoStrip(form);
        window.COMOOTDLookDrafts?.mark?.(form);
      }
      return;
    }
    const photoCover = event.target.closest("[data-curator-photo-cover]");
    if (photoCover) {
      const form = photoCover.closest("form");
      const idx = Number(photoCover.dataset.curatorPhotoCover);
      if (form && Array.isArray(form._curatorPhotos) && idx > 0 && idx < form._curatorPhotos.length) {
        const [picked] = form._curatorPhotos.splice(idx, 1);
        form._curatorPhotos.unshift(picked);
        renderPhotoStrip(form);
        window.COMOOTDLookDrafts?.mark?.(form);
      }
      return;
    }
    const photoCrop = event.target.closest("[data-curator-photo-crop]");
    if (photoCrop) {
      const form = photoCrop.closest("form");
      const idx = Number(photoCrop.dataset.curatorPhotoCrop);
      const entry = form?._curatorPhotos?.[idx];
      if (entry && (entry.rawFile || entry.file) && window.COMOOTDImageCropper?.prepareFile) {
        const dialog = document.getElementById("curatorStudioDialog");
        try {
          const result = await window.COMOOTDImageCropper.prepareFile(entry.rawFile || entry.file, { aspect: "portrait", autoSkipIfMatched: false, host: dialog, label: `foto ${idx + 1}` });
          if (result) {
            if (entry.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(entry.previewUrl);
            entry.file = result.file;
            entry.previewUrl = URL.createObjectURL(result.file);
            entry.skippedCrop = false;
            renderPhotoStrip(form);
            window.COMOOTDLookDrafts?.mark?.(form);
          }
        } catch (error) { showToast(error?.message || "Foto belum dapat di-crop."); }
      }
      return;
    }
    const reviewCarouselMove = event.target.closest("[data-review-carousel] [data-carousel-move], [data-review-carousel] [data-carousel-dot]");
    if (reviewCarouselMove) {
      const wrap = reviewCarouselMove.closest("[data-review-carousel]");
      const slides = [...(wrap?.querySelectorAll(".look-carousel-slide") || [])];
      if (slides.length > 1) {
        const current = Number(wrap.dataset.carouselIndex || 0);
        const next = reviewCarouselMove.hasAttribute("data-carousel-dot")
          ? Number(reviewCarouselMove.dataset.carouselDot)
          : (current + Number(reviewCarouselMove.dataset.carouselMove) + slides.length) % slides.length;
        wrap.dataset.carouselIndex = String(next);
        slides.forEach((s, i) => s.classList.toggle("is-active", i === next));
        wrap.querySelectorAll("[data-carousel-dot]").forEach((d, i) => d.classList.toggle("is-active", i === next));
        const counter = wrap.querySelector("[data-carousel-counter]");
        if (counter) counter.textContent = `${next + 1} / ${slides.length}`;
      }
      return;
    }
    if (studioTab) { state.editingLook = null; renderStudio(studioTab.dataset.curatorStudioTab); return; }
    if (event.target.closest("[data-curator-new-look]")) { state.editingLook = { items: [{}] }; renderStudio("looks"); return; }
    if (event.target.closest("[data-cancel-curator-edit]")) { state.editingLook = null; renderStudio("looks"); return; }
    const edit = event.target.closest("[data-edit-curator-look]");
    if (edit) { state.editingLook = ownCuratorLooks().find((look) => look.id === String(edit.dataset.editCuratorLook)) || null; if (state.editingLook) renderStudio("looks"); return; }
    const removeReference = event.target.closest("[data-remove-curator-reference]");
    if (removeReference) { const form = removeReference.closest("form"); const rows = form?.querySelectorAll("[data-curator-reference-row]") || []; if (rows.length > MIN_REFERENCES) { removeReference.closest("[data-curator-reference-row]")?.remove(); updateReferenceControls(form); } return; }
    if (event.target.closest("[data-add-curator-reference]")) { const form = event.target.closest("form"); const list = form?.querySelector("[data-curator-reference-list]"); if (list && list.querySelectorAll("[data-curator-reference-row]").length < MAX_REFERENCES) { list.insertAdjacentHTML("beforeend", productReferenceMarkup({}, list.children.length)); updateReferenceControls(form); } return; }
    const remove = event.target.closest("[data-delete-curator-look]");
    if (remove) { void deleteLook(remove.dataset.deleteCuratorLook, remove); return; }
    const like = event.target.closest("[data-toggle-curator-like]");
    if (like) { event.preventDefault(); event.stopPropagation(); toggleLike(like.dataset.toggleCuratorLike, like); return; }
    const toggleCuratorFilters = event.target.closest("[data-toggle-curator-filters]");
    if (toggleCuratorFilters) {
      curatorFiltersOpen = !curatorFiltersOpen;
      const panel = document.querySelector("#curatorRouteLayer [data-curator-filters-panel]");
      if (panel) panel.hidden = !curatorFiltersOpen;
      const advCount = (curatorFilters.tag !== "all" ? 1 : 0) + (curatorFilters.sort !== "popular" ? 1 : 0);
      toggleCuratorFilters.setAttribute("aria-expanded", String(curatorFiltersOpen));
      toggleCuratorFilters.classList.toggle("is-active", curatorFiltersOpen || advCount > 0);
      return;
    }
    const quickTag = event.target.closest("[data-curator-quick-tag]");
    if (quickTag) {
      event.preventDefault();
      const val = quickTag.dataset.curatorQuickTag || "all";
      curatorFilters.tag = (val !== "all" && curatorFilters.tag === val) ? "all" : val;
      pagination.writeFilters(curatorFilters, curatorFilterDefaults);
      renderRoute();
      return;
    }
    const resetCuratorFilters = event.target.closest("[data-reset-curator-filters]");
    if (resetCuratorFilters) {
      Object.assign(curatorFilters, curatorFilterDefaults);
      pagination.writeFilters(curatorFilters, curatorFilterDefaults);
      renderRoute();
      document.querySelector('#curatorRouteLayer [data-curator-directory-filter="q"]')?.focus();
      return;
    }
    const stylePill = event.target.closest("[data-curator-profile-style]");
    if (stylePill) {
      event.preventDefault();
      profileFilters.style = stylePill.dataset.curatorProfileStyle || "all";
      pagination.writeFilters(profileFilters, profileFilterDefaults);
      renderRoute();
      return;
    }
    const openLookLink = event.target.closest("[data-curator-open-look]");
    if (openLookLink) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button === 1) return;
      event.preventDefault();
      const lookId = String(openLookLink.dataset.curatorOpenLook || "");
      if (!lookId) return;
      const returnPath = location.pathname + location.search;
      routeScroll.set(returnPath, document.getElementById("curatorRouteLayer")?.scrollTop || 0);
      window.dispatchEvent(new CustomEvent("comootd:open-curator-look", { detail: { id: lookId, returnPath } }));
      return;
    }
    const shareCurator = event.target.closest("[data-share-curator]");
    if (shareCurator) { const curator = allCurators().find((item) => item.handle === shareCurator.dataset.shareCurator); if (curator) shareUrl(`${ROUTE_ROOT}/${curator.handle}`, `${curator.displayName} | COMOOTD`, `Lihat kurasi ${curator.displayName} di COMOOTD.`); return; }
    const shareLook = event.target.closest("[data-share-curator-look]");
    if (shareLook) { const look = allLooks().find((item) => item.id === String(shareLook.dataset.shareCuratorLook)); if (look) shareUrl(`/looks/${look.slug}`, `${look.title} | COMOOTD`, `Lihat kurasi ${look.title} di COMOOTD.`); }
  }
  function onSubmit(event) {
    const onboard = event.target.closest("[data-curator-onboard-form]");
    if (onboard) { event.preventDefault(); submitOnboarding(onboard); return; }
    const profile = event.target.closest("[data-curator-profile-form]");
    if (profile) { event.preventDefault(); submitProfile(profile); return; }
    const look = event.target.closest("[data-curator-look-form]");
    if (look) { event.preventDefault(); submitLook(look); }
  }
  function onChange(event) {
    const sourceSelect = event.target.closest("[data-curator-reference-source]");
    if (sourceSelect) {
      syncReferenceSource(sourceSelect.closest("[data-curator-reference-row]"));
      return;
    }
    const librarySelect = event.target.closest("[data-curator-library-product]");
    if (librarySelect) {
      const product = asArray(state.catalogue.products).find((entry) => String(entry.id) === librarySelect.value);
      if (!product) return;
      const row = librarySelect.closest("[data-curator-reference-row]");
      const reference = normaliseReference(product);
      const values = { referenceName:reference.name, referenceCategory:reference.category, referenceUrl:reference.affiliateUrl, referenceSecondaryUrl:reference.marketplaceLinks.find((link) => !link.isPrimary)?.affiliateUrl || "" };
      Object.entries(values).forEach(([name,value]) => { const control = row.querySelector(`[name="${name}"]`); if (control) { control.value = value; if (name === "referenceCategory" && !control.value) control.value = "other"; } });
      return;
    }
    const multiPhotoInput = event.target.closest("[data-curator-gallery-multi]");
    if (multiPhotoInput) {
      const form = multiPhotoInput.closest("form");
      const files = [...(multiPhotoInput.files || [])];
      multiPhotoInput.value = "";
      void handleMultiPhotoFiles(form, files);
      return;
    }
    const directoryFilter = event.target.closest("[data-curator-directory-filter]");
    if (directoryFilter) {
      curatorFilters[directoryFilter.dataset.curatorDirectoryFilter] = directoryFilter.value;
      pagination.writeFilters(curatorFilters,curatorFilterDefaults);
      renderRoute();
      return;
    }
    const metricsVisibility = event.target.closest("[data-curator-metrics-visibility] input[type=checkbox]");
    if (metricsVisibility) {
      metricsVisibility.closest(".curator-choice")?.classList.toggle("is-selected", metricsVisibility.checked);
      return;
    }
    const input = event.target.closest("[data-curator-choice-picker] input[type=checkbox]");
    if (!input) return;
    const picker = input.closest("[data-curator-choice-picker]");
    const maximum = Number(picker?.dataset.maxSelections || 3);
    const selected = [...picker.querySelectorAll("input:checked")];
    if (selected.length > maximum) {
      input.checked = false;
      showToast(`Pilih maksimal ${maximum} tag.`);
    }
    refreshChoicePicker(picker);
  }
  let curatorSearchTimer = 0;
  function onInput(event) {
    const input = event.target.closest('[data-curator-directory-filter="q"]');
    if (!input) return;
    curatorFilters.q = input.value;
    pagination.writeFilters(curatorFilters,curatorFilterDefaults);
    clearTimeout(curatorSearchTimer);
    curatorSearchTimer = window.setTimeout(renderRoute, 180);
  }
  function onKeydown(event) {
    if (document.getElementById("curatorStudioDialog")?.open) return;
    if (document.querySelector("dialog[open]")) return;
    if (event.key === "Escape" && state.routeOpen) {
      event.preventDefault();
      closeRoute({ navigate: true });
    }
  }
  function installStudioCapture() {
    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("#studioButton, #mobileStudioButton");
      // Admin Studio must always retain its own entry point. Curator Studio
      // only captures this action for an activated profile with a public handle.
      if (!trigger || !state.user || state.user.isAdmin || !state.curator?.isActive || !state.curator?.handle) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      openStudio();
    }, true);
  }
  function installMemberPromptObserver() {
    const observer = new MutationObserver(() => ensureMemberPrompt());
    observer.observe(document.body, { childList: true, subtree: true });
  }
  function start() {
    ensureLayers();
    document.addEventListener("click", onClick);
    document.addEventListener("submit", onSubmit);
    document.addEventListener("change", onChange);
    document.addEventListener("input", onInput);
    document.addEventListener("keydown", onKeydown);
    ["comootd:image-ready", "comootd:image-clear", "comootd:image-error"].forEach((name) => document.addEventListener(name, (event) => {
      if (name === "comootd:image-clear") delete event.target._draftPhoto;
      window.COMOOTDLookDrafts.mark(event.target.closest("[data-curator-look-form]"));
    }));
    window.addEventListener("popstate", renderRoute);
    window.addEventListener("comootd:route-return", () => {
      const route = routeInfo();
      if (route.type === "none") return;
      const routePath = location.pathname + location.search;
      if (state.routeOpen && state.renderedRoutePath === routePath) {
        const curator = route.type === "profile" ? allCurators().find((entry) => entry.handle === route.handle) : null;
        syncRouteMetadata(route, curator);
        return;
      }
      renderRoute();
    });
    window.addEventListener("comootd:like-change", (event) => {
      const detail = event?.detail || {};
      if (detail.source === "curator" || !detail.lookId) return;
      const id = String(detail.lookId);
      if (detail.liked) state.liked.add(id); else state.liked.delete(id);
      updateLookPopularity(id, Number(detail.delta || 0));
      renderHome();
      if (routeInfo().type !== "none") renderRoute();
    });
    window.addEventListener("comootd:retention-change", (event) => {
      const followed = new Set((event?.detail?.followedCuratorIds || []).map(String));
      let countChanged = false;
      if (state.followedCuratorIds) {
        asArray(state.catalogue.curators).forEach((curator) => {
          const curatorId = String(curator.userId || curator.user_id || curator.id || "");
          const wasFollowed = state.followedCuratorIds.has(curatorId);
          const isFollowed = followed.has(curatorId);
          if (wasFollowed === isFollowed) return;
          const nextCount = Math.max(0, Number(curator.followerCount ?? curator.follower_count ?? 0) + (isFollowed ? 1 : -1));
          curator.followerCount = nextCount;
          curator.follower_count = nextCount;
          countChanged = true;
        });
      }
      state.followedCuratorIds = followed;
      if (countChanged) { renderHome(); renderRoute(); return; }
      document.querySelectorAll("[data-retention-follow]").forEach((button) => {
        const active = followed.has(String(button.dataset.retentionFollow));
        button.classList.toggle("is-followed", active);
        button.setAttribute("aria-pressed", String(active));
        button.textContent = active ? "Mengikuti ✓" : "Ikuti";
      });
    });
    window.addEventListener("comootd:close-curator-route", () => closeRoute({ navigate: false }));
    installStudioCapture();
    installMemberPromptObserver();
    const api = cloud();
    try { if (typeof api?.onAuthStateChange === "function") api.onAuthStateChange(() => window.setTimeout(() => refresh({ quiet: true }), 0)); } catch (error) { console.warn("Unable to subscribe to curator session", error); }
    refresh({ quiet: true });
  }

  window.COMOOTDCurator = { refresh, openStudio, openOnboarding, goToCurator, goToDirectory };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();


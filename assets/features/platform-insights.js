(() => {
  "use strict";

  const SESSION_KEY = "comootd-analytics-session";
  const ATTRIBUTION_KEY = "comootd-analytics-attribution";
  const once = new Set();
  let inventorySearchTimer = 0;

  const METRIC_SETS = {
    curator: [
      { key: "views", totalKey: "lookViews", label: "Look views", color: "#111111" },
      { key: "clicks", totalKey: "productClicks", label: "Klik produk", color: "#FBBF24" },
      { key: "shares", totalKey: "shares", label: "Bagikan", color: "#8A5A00" },
      { key: "profile_views", totalKey: "profileViews", label: "Profil", color: "#4B5563" },
      { key: "sessions", totalKey: "uniqueSessions", label: "Sesi", color: "#9CA3AF" }
    ],
    admin: [
      { key: "page_views", totalKey: "pageViews", label: "Page views", color: "#111111" },
      { key: "views", totalKey: "lookViews", label: "Look views", color: "#4B5563" },
      { key: "clicks", totalKey: "productClicks", label: "Klik produk", color: "#FBBF24" },
      { key: "shares", totalKey: "shares", label: "Bagikan", color: "#8A5A00" },
      { key: "sessions", totalKey: "uniqueSessions", label: "Sesi", color: "#9CA3AF" }
    ]
  };

  function sessionId() {
    try {
      let value = sessionStorage.getItem(SESSION_KEY);
      if (!value) {
        value = crypto.randomUUID();
        sessionStorage.setItem(SESSION_KEY, value);
      }
      return value;
    } catch {
      return crypto.randomUUID();
    }
  }

  function currentAttribution() {
    const params = new URLSearchParams(location.search);
    let referrerHost = "";
    try { referrerHost = document.referrer ? new URL(document.referrer).hostname : ""; } catch { /* empty */ }
    const utmSource = params.get("utm_source") || "";
    const source = utmSource || (referrerHost ? referrerHost.replace(/^www\./, "") : "direct");
    return {
      source,
      referrerHost,
      utmSource,
      utmMedium: params.get("utm_medium") || "",
      utmCampaign: params.get("utm_campaign") || ""
    };
  }

  function attribution() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(ATTRIBUTION_KEY) || "null");
      if (saved && typeof saved === "object") return saved;
      const value = currentAttribution();
      sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(value));
      return value;
    } catch { return currentAttribution(); }
  }

  async function track(eventType, targetType = "site", targetId = null, dedupeKey = "") {
    const cloud = window.SISIPCloud;
    if (!window.COMOOTDPrivacy?.allowsAnalytics?.()) return false;
    if (!cloud?.isConfigured?.() || typeof cloud.recordAnalyticsEvent !== "function") return false;
    const key = dedupeKey || `${eventType}:${targetType}:${targetId || "site"}`;
    if (once.has(key)) return false;
    once.add(key);
    try {
      return await cloud.recordAnalyticsEvent({ eventType, targetType, targetId, sessionId:sessionId(), ...attribution() });
    } catch {
      return false;
    }
  }

  function inspectProfile() {
    const profile = document.querySelector("[data-insight-curator-id]");
    const id = profile?.dataset.insightCuratorId;
    if (id) void track("curator_profile_view", "curator", id);
  }

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[char]);
  const number = (value) => new Intl.NumberFormat("id-ID").format(Number(value || 0));

  function metricsForRole(role) {
    return role === "admin" ? METRIC_SETS.admin : METRIC_SETS.curator;
  }

  function formatDayLabel(eventDay) {
    const date = new Date(`${eventDay}T00:00:00`);
    return Number.isNaN(date.getTime())
      ? String(eventDay || "")
      : new Intl.DateTimeFormat("id-ID", { day:"2-digit", month:"short" }).format(date);
  }

  function barsMarkup(rows, labelKey, valueKey, secondaryKey = "", secondaryLabel = "") {
    const list = Array.isArray(rows) ? rows : [];
    if (!list.length) return `<div class="insights-empty">Belum cukup data pada periode ini.</div>`;
    const max = Math.max(...list.map((row) => Number(row[valueKey] || 0)), 1);
    return `<div class="insights-bars">${list.map((row) => `<div class="insights-bar"><span>${escapeHtml(row[labelKey] || "Direct")}${secondaryKey ? `<small>${number(row[secondaryKey])} ${escapeHtml(secondaryLabel)}</small>` : ""}</span><span class="insights-bar-track"><i style="--bar:${Math.max(3, Math.round(Number(row[valueKey] || 0) / max * 100))}%"></i></span><strong>${number(row[valueKey])}</strong></div>`).join("")}</div>`;
  }

  function readoutMarkup(rows, activeSeries, selectedIndex, activeMetric, totals, days) {
    if (selectedIndex >= 0 && rows[selectedIndex]) {
      const row = rows[selectedIndex];
      const dayLabel = formatDayLabel(row.event_day);
      const chips = activeSeries.map((metric) => `<span class="insights-readout-chip"><i style="background:${metric.color}"></i>${escapeHtml(metric.label)} <b>${number(row[metric.key])}</b></span>`).join("");
      return `<div class="insights-chart-readout" data-chart-readout><strong>${escapeHtml(dayLabel)}</strong><div class="insights-readout-chips">${chips}</div></div>`;
    }
    if (activeMetric === "all") {
      const sum = activeSeries.reduce((acc, metric) => acc + Number(totals?.[metric.totalKey] || 0), 0);
      return `<div class="insights-chart-readout" data-chart-readout><strong>Semua statistik · ${number(days)} hari</strong><div class="insights-readout-chips"><span class="insights-readout-chip">Total interaksi <b>${number(sum)}</b></span><span class="insights-readout-hint">Ketuk titik untuk detail harian</span></div></div>`;
    }
    const metric = activeSeries[0];
    const total = Number(totals?.[metric.totalKey] || 0);
    const peak = rows.reduce((best, row) => Math.max(best, Number(row[metric.key] || 0)), 0);
    return `<div class="insights-chart-readout" data-chart-readout><strong><i class="insights-readout-dot" style="background:${metric.color}"></i>${escapeHtml(metric.label)} · ${number(days)} hari</strong><div class="insights-readout-chips"><span class="insights-readout-chip">Total <b>${number(total)}</b></span><span class="insights-readout-chip">Puncak harian <b>${number(peak)}</b></span></div></div>`;
  }

  function trendMarkup(rows, role, activeMetric = "all", totals = {}, days = 30, selectedIndex = -1) {
    const list = Array.isArray(rows) ? rows : [];
    const allMetrics = metricsForRole(role);
    const activeSeries = activeMetric === "all"
      ? allMetrics
      : allMetrics.filter((metric) => metric.key === activeMetric);
    const series = activeSeries.length ? activeSeries : allMetrics;
    const header = readoutMarkup(list, series, selectedIndex, activeMetric, totals, days);

    if (!list.length) {
      return `${header}<div class="insights-empty">Belum ada data harian pada periode ini.</div>`;
    }

    const width = 620;
    const height = 204;
    const padLeft = 34;
    const padRight = 14;
    const padTop = 16;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const maxRaw = Math.max(...list.flatMap((row) => series.map((metric) => Number(row[metric.key] || 0))), 1);
    const yMax = maxRaw <= 4 ? 4 : Math.ceil(maxRaw / 4) * 4;
    const yMid = Math.round(yMax / 2);

    const xFor = (index) => list.length === 1
      ? padLeft + plotW / 2
      : padLeft + (index / (list.length - 1)) * plotW;
    const yFor = (val) => padTop + plotH - (Number(val || 0) / yMax) * plotH;

    const gridLines = [
      { value: yMax, y: padTop },
      { value: yMid, y: padTop + plotH / 2 },
      { value: 0, y: padTop + plotH }
    ].map((line) => `<g class="insights-svg-grid"><line x1="${padLeft}" y1="${line.y.toFixed(1)}" x2="${width - padRight}" y2="${line.y.toFixed(1)}"/><text x="${padLeft - 7}" y="${(line.y + 3.5).toFixed(1)}" text-anchor="end">${number(line.value)}</text></g>`).join("");

    const labelStep = Math.max(1, Math.ceil(list.length / 6));
    const xLabels = list.map((row, index) => {
      const show = index === 0 || index === list.length - 1 || index % labelStep === 0;
      if (!show) return "";
      const x = xFor(index);
      const anchor = index === 0 && list.length > 1 ? "start" : (index === list.length - 1 && list.length > 1 ? "end" : "middle");
      return `<text class="insights-svg-xlabel" x="${x.toFixed(1)}" y="${height - 7}" text-anchor="${anchor}">${escapeHtml(formatDayLabel(row.event_day))}</text>`;
    }).join("");

    const paths = series.map((metric, sIdx) => {
      const points = list.map((row, index) => ({ x: xFor(index), y: yFor(row[metric.key]) }));
      const polyline = points.map((pt, index) => `${index === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");
      const showArea = series.length === 1 || sIdx === 0;
      const areaPath = showArea && points.length > 1
        ? `<path class="insights-svg-area" d="${polyline} L${points[points.length - 1].x.toFixed(1)},${(padTop + plotH).toFixed(1)} L${points[0].x.toFixed(1)},${(padTop + plotH).toFixed(1)} Z" fill="${metric.color}" fill-opacity="${series.length === 1 ? "0.14" : "0.06"}"/>`
        : "";
      const lineStroke = points.length > 1
        ? `<path class="insights-svg-line" d="${polyline}" stroke="${metric.color}" stroke-width="${series.length === 1 ? "2.6" : "2.1"}"/>`
        : "";
      const dots = points.map((pt, index) => {
        const isSelected = index === selectedIndex;
        const showDot = isSelected || list.length <= 14 || series.length === 1;
        if (!showDot) return "";
        const r = isSelected ? 4.8 : (series.length === 1 ? 3.2 : 2.6);
        return `<circle class="insights-svg-dot${isSelected ? " is-active" : ""}" cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${r}" fill="${metric.color}" stroke="#ffffff" stroke-width="1.5"/>`;
      }).join("");
      return `<g data-series="${escapeHtml(metric.key)}">${areaPath}${lineStroke}${dots}</g>`;
    }).join("");

    const guideX = selectedIndex >= 0 && list[selectedIndex] ? xFor(selectedIndex) : null;
    const guideLine = guideX !== null
      ? `<line class="insights-svg-cursor" x1="${guideX.toFixed(1)}" y1="${padTop}" x2="${guideX.toFixed(1)}" y2="${(padTop + plotH).toFixed(1)}"/>`
      : "";

    const sliceWidth = list.length === 1 ? plotW : plotW / Math.max(list.length - 1, 1);
    const hitTargets = list.map((row, index) => {
      const cx = xFor(index);
      const x = Math.max(padLeft, cx - sliceWidth / 2);
      const w = Math.min(width - padRight - x, sliceWidth);
      const summary = series.map((m) => `${m.label}: ${number(row[m.key])}`).join(" · ");
      return `<rect class="insights-svg-hit" data-chart-day-index="${index}" x="${x.toFixed(1)}" y="${padTop}" width="${Math.max(10, w).toFixed(1)}" height="${plotH}" tabindex="0" role="button" aria-label="${escapeHtml(formatDayLabel(row.event_day))} · ${escapeHtml(summary)}"><title>${escapeHtml(formatDayLabel(row.event_day))} · ${escapeHtml(summary)}</title></rect>`;
    }).join("");

    const legend = `<div class="insights-legend">${series.map((metric) => `<button type="button" class="insights-legend-item${activeMetric === metric.key ? " is-active" : ""}" data-insights-metric="${escapeHtml(metric.key)}"><i style="background:${metric.color}"></i><span>${escapeHtml(metric.label)}</span></button>`).join("")}</div>`;

    return `${header}<div class="insights-chart-stage" data-insights-chart-stage><svg class="insights-svg-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik statistik harian">${gridLines}${guideLine}${paths}${xLabels}${hitTargets}</svg></div>${legend}`;
  }

  function campaignBuilderMarkup() {
    return `<section class="insights-campaign-builder-inner"><p class="microcopy">Tambahkan penanda traffic untuk Instagram, TikTok, WhatsApp, atau campaign lain. Link hanya dapat diarahkan ke halaman COMOOTD.</p><form data-campaign-builder><label>Halaman tujuan<input name="destination" type="url" value="${escapeHtml(`${location.origin}/looks/`)}" required /></label><div class="insights-campaign-fields"><label>Source<input name="source" value="instagram" maxlength="100" required /></label><label>Medium<input name="medium" value="social" maxlength="100" required /></label><label>Campaign<input name="campaign" placeholder="Contoh: clean_august" maxlength="120" required /></label></div><div class="insights-campaign-presets"><button type="button" data-campaign-source="instagram">Instagram</button><button type="button" data-campaign-source="tiktok">TikTok</button><button type="button" data-campaign-source="whatsapp">WhatsApp</button><button type="button" data-campaign-source="newsletter">Newsletter</button></div><div class="insights-campaign-output"><input data-campaign-output readonly aria-label="Link campaign" placeholder="Link tracking akan muncul di sini" /><button class="small-button" type="submit">Buat &amp; salin</button></div><p class="microcopy" data-campaign-status aria-live="polite"></p></form></section>`;
  }

  function buildCampaignUrl(form) {
    const data = new FormData(form);
    const url = new URL(String(data.get("destination") || "").trim(), location.origin);
    if (url.origin !== location.origin) throw new Error("Gunakan halaman tujuan di website COMOOTD.");
    for (const [key, field] of [["utm_source","source"],["utm_medium","medium"],["utm_campaign","campaign"]]) {
      const value = String(data.get(field) || "").trim().replace(/\s+/g, "_").toLowerCase();
      if (!value) throw new Error("Lengkapi source, medium, dan nama campaign.");
      url.searchParams.set(key, value);
    }
    return url.toString();
  }

  async function copyText(value) {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value);
    const input = document.createElement("textarea");
    input.value = value; input.style.cssText = "position:fixed;left:-9999px;opacity:0"; document.body.append(input); input.select(); document.execCommand("copy"); input.remove();
  }

  function linkHealthRows(health) {
    if (Array.isArray(health?.inventory?.rows)) {
      return health.inventory.rows.map((link) => ({ ...link, targetType:link.targetType || link.target_type }));
    }
    return [...(health?.productLinks || []).map((link) => ({ ...link, targetType:"product_link", title:link.products?.name || "Produk COMOOTD", context:link.products?.slug || "" })), ...(health?.curatorLinks || []).map((link) => ({ ...link, targetType:"curator_link", title:link.look_curation_items?.name || "Produk dalam look", context:link.look_curation_items?.looks?.title || "" }))];
  }

  function linkHealthLookup(health) {
    const lookup = new Map();
    linkHealthRows(health).forEach((link) => {
      lookup.set(`${link.targetType}:${link.id}`, link);
      if (link.product_id) lookup.set(`product:${link.product_id}`, link);
      if (link.curator_item_id) lookup.set(`curator_item:${link.curator_item_id}`, link);
    });
    return lookup;
  }

  function reportsMarkup(health) {
    const open = (Array.isArray(health?.reports) ? health.reports : []).filter((report) => report.status === "open");
    if (!open.length) return `<div class="insights-empty">Tidak ada laporan tautan yang perlu ditangani.</div>`;
    const lookup = linkHealthLookup(health);
    return `<div class="insights-report-list">${open.map((report) => { const link=lookup.get(`${report.target_type}:${report.target_id}`); return `<article class="insights-report" data-report-row="${escapeHtml(report.id)}"><strong>${escapeHtml(report.reason.replaceAll("_", " "))}</strong><p class="microcopy">${escapeHtml(link?.title || report.target_type)}${link?.context ? ` · ${escapeHtml(link.context)}` : ""}${link?.marketplace ? ` · ${escapeHtml(link.marketplace.replace("_", " "))}` : ""}</p>${link?.affiliate_url ? `<code>${escapeHtml(link.affiliate_url)}</code>` : ""}${report.message ? `<p>${escapeHtml(report.message)}</p>` : ""}<input type="url" data-report-url placeholder="Link pengganti (untuk Update)" /><div class="insights-report-actions"><button type="button" data-link-action="updated" data-report-id="${escapeHtml(report.id)}">Update link</button><button type="button" data-link-action="disabled" data-report-id="${escapeHtml(report.id)}">Nonaktifkan</button><button type="button" data-link-action="resolved" data-report-id="${escapeHtml(report.id)}">Selesai</button><button type="button" data-link-action="dismissed" data-report-id="${escapeHtml(report.id)}">Abaikan</button></div></article>`; }).join("")}</div>`;
  }

  function linkHealthMarkup(health) {
    const links = linkHealthRows(health);
    const inventoryState = health?.inventory || {};
    const counts = inventoryState.counts || { active:0, reported:0, disabled:0 };
    if (!inventoryState.counts) links.forEach((link) => { counts[link.status] = (counts[link.status] || 0) + 1; });
    const page = Math.max(1, Number(inventoryState.page || 1));
    const pageSize = Math.max(1, Number(inventoryState.pageSize || 25));
    const total = Math.max(0, Number(inventoryState.total ?? links.length));
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const query = String(inventoryState.query || "");
    const status = String(inventoryState.status || "all");
    const marketplace = String(inventoryState.marketplace || "all");
    const inventory = links.length ? `<div class="insights-link-inventory">${links.map((link) => `<article class="insights-link-row"><div><strong>${escapeHtml(link.title)}</strong><p>${escapeHtml(link.context || (link.targetType === "product_link" ? "Katalog produk" : "Look Curator"))} · ${escapeHtml(String(link.marketplace || "platform").replace("_", " "))}${link.is_primary ? " · utama" : ""}</p><code>${escapeHtml(link.affiliate_url)}</code></div><span class="insights-link-state is-${escapeHtml(link.status || "active")}">${escapeHtml(link.status || "active")}</span></article>`).join("")}</div>` : `<div class="insights-empty">Belum ada link tujuan yang dapat dikelola.</div>`;
    const history = (health?.history || []).slice(0, 12);
    const historyMarkup = history.length ? `<ul class="insights-history">${history.map((item) => `<li><strong>${escapeHtml(String(item.action || "updated").replace("_", " "))}</strong><span>${escapeHtml(String(item.marketplace || "marketplace").replace("_", " "))}</span><small>${escapeHtml(new Intl.DateTimeFormat("id-ID", { dateStyle:"medium", timeStyle:"short" }).format(new Date(item.created_at)))}</small></li>`).join("")}</ul>` : `<div class="insights-empty">Belum ada riwayat perubahan link.</div>`;
    const inventoryOpen = inventoryState.open ? " open" : "";
    const historyOpen = inventoryState.historyOpen ? " open" : "";
    return `<div class="insights-link-health-summary"><div><strong>${number(counts.active)}</strong><span>Link aktif</span></div><div><strong>${number(counts.reported)}</strong><span>Perlu diperiksa</span></div><div><strong>${number(counts.disabled)}</strong><span>Dinonaktifkan</span></div></div><details class="insights-inventory-panel" data-link-inventory-disclosure${inventoryOpen}><summary><span><strong>Inventaris link</strong><small>${number(total)} hasil · ${number(pageSize)} per halaman</small></span><span aria-hidden="true">+</span></summary><div class="insights-inventory-body"><div class="insights-inventory-toolbar"><label class="is-search"><span>Cari link</span><input type="search" data-link-inventory-query value="${escapeHtml(query)}" placeholder="Nama produk, look, atau URL" /></label><label><span>Status</span><select data-link-inventory-filter="status"><option value="all">Semua status</option><option value="active"${status === "active" ? " selected" : ""}>Aktif</option><option value="reported"${status === "reported" ? " selected" : ""}>Perlu diperiksa</option><option value="disabled"${status === "disabled" ? " selected" : ""}>Dinonaktifkan</option></select></label><label><span>Platform</span><select data-link-inventory-filter="marketplace"><option value="all">Semua platform</option><option value="shopee"${marketplace === "shopee" ? " selected" : ""}>Shopee</option><option value="tiktok_shop"${marketplace === "tiktok_shop" ? " selected" : ""}>TikTok Shop</option><option value="website"${marketplace === "website" ? " selected" : ""}>Website</option></select></label></div>${inventory}<nav class="insights-inventory-pagination" aria-label="Halaman inventaris link"><button type="button" data-link-page="${Math.max(1,page-1)}"${page <= 1 ? " disabled" : ""}>← Sebelumnya</button><span>Halaman ${number(page)} / ${number(totalPages)}</span><button type="button" data-link-page="${Math.min(totalPages,page+1)}"${page >= totalPages ? " disabled" : ""}>Berikutnya →</button></nav></div></details><details class="insights-inventory-panel is-history" data-link-history-disclosure${historyOpen}><summary><span><strong>Riwayat terbaru</strong><small>${number(history.length)} perubahan terakhir</small></span><span aria-hidden="true">+</span></summary><div class="insights-inventory-body">${historyMarkup}</div></details>`;
  }

  function renderChartRegion(root) {
    const state = root?._insightsState;
    if (!state) return;
    const { analytics, role, days, metric, selectedIndex } = state;
    const chartBox = root.querySelector("[data-insights-chart-box]");
    if (chartBox) {
      chartBox.innerHTML = trendMarkup(analytics.daily, role, metric, analytics.totals || {}, days, selectedIndex);
    }
    root.querySelectorAll("[data-insights-metric]").forEach((button) => {
      const isSelected = button.dataset.insightsMetric === metric;
      button.classList.toggle("is-active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function renderDashboardView(root) {
    const state = root?._insightsState;
    if (!state) return;
    const { analytics, health, role, days, metric, selectedIndex } = state;
    const totals = analytics?.totals || {};
    const metrics = metricsForRole(role);
    const totalAll = metrics.reduce((sum, item) => sum + Number(totals[item.totalKey] || 0), 0);
    const primaryRows = role === "admin" ? analytics.topCurators : analytics.topLooks;
    const primaryLabel = role === "admin" ? "display_name" : "title";
    const primaryValue = role === "admin" ? "events" : "views";
    const openReportsCount = (Array.isArray(health?.reports) ? health.reports : []).filter((r) => r.status === "open").length;
    const linkTotal = Number(health?.inventory?.total ?? linkHealthRows(health).length);
    const performanceOpen = root.dataset.perfOpen === "true" ? " open" : "";
    const campaignOpen = root.dataset.campaignOpen === "true" ? " open" : "";
    const linksOpen = (root.dataset.linksOpen === "true" || root.dataset.linkInventoryOpen === "true" || root.dataset.linkHistoryOpen === "true" || openReportsCount > 0) ? " open" : "";

    const metricPills = [
      `<button type="button" class="insights-metric-pill is-all${metric === "all" ? " is-active" : ""}" data-insights-metric="all" aria-pressed="${metric === "all"}"><span>Semua</span><strong>${number(totalAll)}</strong></button>`,
      ...metrics.map((item) => `<button type="button" class="insights-metric-pill${metric === item.key ? " is-active" : ""}" data-insights-metric="${escapeHtml(item.key)}" aria-pressed="${metric === item.key}"><span><i style="background:${item.color}"></i>${escapeHtml(item.label)}</span><strong>${number(totals[item.totalKey])}</strong></button>`)
    ].join("");

    root.innerHTML = `<div class="insights-dashboard insights-dashboard--compact">
      <section class="insights-card insights-unified-card">
        <div class="insights-unified-head">
          <div class="insights-period-pills" role="group" aria-label="Periode statistik">
            ${[7, 30, 90].map((d) => `<button type="button" class="insights-period-pill${days === d ? " is-active" : ""}" data-insights-period="${d}">${d}H</button>`).join("")}
            <select class="insights-days-select-sr" data-insights-days aria-label="Pilih periode"><option value="7"${days===7?" selected":""}>7 hari</option><option value="30"${days===30?" selected":""}>30 hari</option><option value="90"${days===90?" selected":""}>90 hari</option></select>
          </div>
          <button class="insights-refresh-btn" type="button" data-refresh-insights aria-label="Muat ulang statistik" title="Muat ulang">↻ Refresh</button>
        </div>
        <div class="insights-metric-strip" role="group" aria-label="Pilih metrik grafik">${metricPills}</div>
        <div class="insights-chart-box" data-insights-chart-box>${trendMarkup(analytics.daily, role, metric, totals, days, selectedIndex)}</div>
      </section>
      <details class="insights-disclosure" data-insights-disclosure="perf"${performanceOpen}>
        <summary><span><strong>${role === "admin" ? "Curator & Sumber Traffic" : "Performa Look & Sumber Traffic"}</strong><small>${number((primaryRows || []).length)} teratas · ${number((analytics.sources || []).length)} sumber</small></span><span class="insights-disclosure-icon" aria-hidden="true">+</span></summary>
        <div class="insights-disclosure-body">
          <div class="insights-grid">
            <div class="insights-subblock"><h5>${role === "admin" ? "Curator teratas" : "Look paling banyak dilihat"}</h5>${barsMarkup(primaryRows,primaryLabel,primaryValue,"clicks","klik produk")}</div>
            <div class="insights-subblock"><h5>Sumber traffic</h5>${barsMarkup(analytics.sources,"source","events")}</div>
          </div>
          <div class="insights-grid">
            <div class="insights-subblock"><h5>Campaign teratas</h5>${barsMarkup(analytics.campaigns,"campaign","events")}</div>
            <div class="insights-subblock"><h5>Medium</h5>${barsMarkup(analytics.mediums,"medium","events")}</div>
          </div>
        </div>
      </details>
      <details class="insights-disclosure" data-insights-disclosure="campaign"${campaignOpen}>
        <summary><span><strong>Buat link campaign (UTM)</strong><small>Lacak klik dari IG, TikTok, WA</small></span><span class="insights-disclosure-icon" aria-hidden="true">+</span></summary>
        <div class="insights-disclosure-body">${campaignBuilderMarkup()}</div>
      </details>
      <details class="insights-disclosure" data-insights-disclosure="links"${linksOpen}>
        <summary><span><strong>Kesehatan link &amp; Laporan</strong><small>${number(linkTotal)} link${openReportsCount ? ` · ${number(openReportsCount)} laporan terbuka` : " · semua aman"}</small></span><span class="insights-disclosure-icon" aria-hidden="true">+</span></summary>
        <div class="insights-disclosure-body">
          ${linkHealthMarkup(health)}
          <div class="insights-subblock"><h5>Laporan tautan</h5>${reportsMarkup(health)}</div>
        </div>
      </details>
    </div>`;
  }

  async function hydrateDashboard(root, force = false) {
    if (!root || (root.dataset.loaded === "true" && !force)) return;
    if (root.dataset.loading === "true") {
      if (force) root.dataset.refreshPending="true";
      return;
    }
    const cloud = window.SISIPCloud;
    const role = root.dataset.insightsDashboard;
    if (!cloud?.isConfigured?.()) {
      root.dataset.loaded = "true";
      root.innerHTML = `<div class="insights-empty">Analytics aktif setelah aplikasi terhubung ke Supabase.</div>`;
      return;
    }
    root.dataset.loading = "true";
    const days = Number(root.dataset.days || root.querySelector("[data-insights-days]")?.value || 30);
    const inventoryOptions = {
      page:Number(root.dataset.linkPage || 1), pageSize:25,
      query:String(root.dataset.linkQuery || ""),
      status:String(root.dataset.linkStatus || "all"),
      marketplace:String(root.dataset.linkMarketplace || "all")
    };
    try {
      const [analytics, health] = await Promise.all([
        role === "admin" ? cloud.loadAdminAnalytics(days) : cloud.loadMyAnalytics(days),
        typeof cloud.loadLinkHealth === "function" ? cloud.loadLinkHealth(inventoryOptions) : cloud.loadLinkReports().then((reports) => ({ reports, curatorLinks:[], productLinks:[], history:[] }))
      ]);
      if (health?.inventory) Object.assign(health.inventory, inventoryOptions, { open:root.dataset.linkInventoryOpen === "true", historyOpen:root.dataset.linkHistoryOpen === "true" });
      const prevMetric = root._insightsState?.metric || "all";
      root._insightsState = { analytics: analytics || {}, health: health || {}, role, days, metric: prevMetric, selectedIndex: -1 };
      renderDashboardView(root);
      root.dataset.loaded = "true";
      root.dataset.days = String(days);
    } catch (error) {
      root.dataset.loaded = "true";
      root.innerHTML = `<div class="insights-empty">Analytics belum tersedia di environment ini. Pastikan migration Fase 4 sudah diterapkan.<br><small>${escapeHtml(error?.message || "")}</small></div>`;
    } finally {
      root.dataset.loading="false";
      if (root.dataset.refreshPending === "true") {
        root.dataset.refreshPending="false";
        root.dataset.loaded="false";
        void hydrateDashboard(root,true);
      }
    }
  }

  function ensureReportDialog() {
    let dialog = document.getElementById("comootdLinkReportDialog");
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.id = "comootdLinkReportDialog";
    dialog.className = "link-report-dialog";
    dialog.innerHTML = `<form class="link-report-form" data-link-report-form><h3>Laporkan tautan</h3><p class="microcopy">Laporan akan masuk ke curator pemilik atau admin COMOOTD.</p><label>Masalah<select name="reason"><option value="broken">Link tidak dapat dibuka</option><option value="wrong_product">Produk berbeda</option><option value="out_of_stock">Stok habis</option><option value="price_mismatch">Harga sangat berbeda</option><option value="unsafe">Terlihat tidak aman</option><option value="other">Lainnya</option></select></label><label>Catatan (opsional)<textarea name="message" maxlength="500" rows="4"></textarea></label><p data-report-status class="microcopy"></p><div class="link-report-actions"><button class="small-button muted" type="button" data-close-link-report>Batal</button><button class="small-button" type="submit">Kirim laporan</button></div></form>`;
    document.body.append(dialog);
    return dialog;
  }

  function injectReportButtons() {
    document.querySelectorAll(".look-item a[data-insight-target][data-insight-id],.product-detail a[data-insight-target][data-insight-id]").forEach((link) => {
      const targetType = link.dataset.reportTarget || link.dataset.insightTarget;
      const targetId = link.dataset.reportId || link.dataset.insightId;
      if (link.dataset.reportInjected || !targetId) return;
      const lookRow = link.closest(".look-item");
      link.dataset.reportInjected = "true";
      if (lookRow && lookRow.querySelector(".link-report-button")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.reportLink = "true";
      button.dataset.reportTarget = targetType;
      button.dataset.reportId = targetId;
      if (lookRow) {
        button.className = "link-report-button link-report-button--icon";
        button.setAttribute("aria-label", "Laporkan link");
        button.setAttribute("title", "Laporkan link");
        button.innerHTML = '<svg class="link-report-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4v16M5 5h11l-2.2 4L16 13H5"/></svg>';
        const container = lookRow.querySelector(".marketplace-destinations");
        if (container) container.append(button);
        else link.insertAdjacentElement("afterend", button);
      } else {
        button.className = "link-report-button";
        button.textContent = "Laporkan link";
        link.insertAdjacentElement("afterend", button);
      }
    });
  }

  function hydrateDynamicUi() {
    inspectProfile();
    injectReportButtons();
    document.querySelectorAll("[data-insights-dashboard]").forEach((root) => {
      const adminPanel=root.closest(".studio-panel");
      if (adminPanel && !adminPanel.classList.contains("is-active")) return;
      void hydrateDashboard(root);
    });
  }

  document.addEventListener("click", async (event) => {
    const metricBtn = event.target.closest("[data-insights-metric]");
    if (metricBtn) {
      const root = metricBtn.closest("[data-insights-dashboard]");
      if (root?._insightsState) {
        const nextMetric = metricBtn.dataset.insightsMetric;
        root._insightsState.metric = root._insightsState.metric === nextMetric && nextMetric !== "all" ? "all" : nextMetric;
        root._insightsState.selectedIndex = -1;
        renderChartRegion(root);
      }
      return;
    }
    const periodBtn = event.target.closest("[data-insights-period]");
    if (periodBtn) {
      const root = periodBtn.closest("[data-insights-dashboard]");
      if (root) {
        root.dataset.days = periodBtn.dataset.insightsPeriod;
        root.dataset.loaded = "false";
        void hydrateDashboard(root, true);
      }
      return;
    }
    const chartPoint = event.target.closest("[data-chart-day-index]");
    if (chartPoint) {
      const root = chartPoint.closest("[data-insights-dashboard]");
      if (root?._insightsState) {
        const idx = Number(chartPoint.dataset.chartDayIndex);
        root._insightsState.selectedIndex = root._insightsState.selectedIndex === idx ? -1 : idx;
        renderChartRegion(root);
      }
      return;
    }
    const affiliate = event.target.closest("a[data-insight-target][data-insight-id]");
    if (affiliate) {
      const contextLook = affiliate.dataset.insightContextLook;
      void track("product_click", contextLook ? "look" : affiliate.dataset.insightTarget, contextLook || affiliate.dataset.insightId, `${Date.now()}:${contextLook || affiliate.dataset.insightId}`);
    }
    const lookShare = event.target.closest("[data-share-look],[data-share-curator-look]");
    if (lookShare) void track("look_share", "look", lookShare.dataset.shareLook || lookShare.dataset.shareCuratorLook, `${Date.now()}:share-look`);
    const productShare = event.target.closest("[data-share-product]");
    if (productShare) void track("product_share", "product", productShare.dataset.shareProduct, `${Date.now()}:share-product`);
    const reportButton = event.target.closest("[data-report-link]");
    if (reportButton) {
      const dialog = ensureReportDialog();
      dialog.dataset.targetType = reportButton.dataset.reportTarget;
      dialog.dataset.targetId = reportButton.dataset.reportId;
      dialog.querySelector("[data-report-status]").textContent = "";
      dialog.showModal();
    }
    if (event.target.closest("[data-close-link-report]")) ensureReportDialog().close();
    const refresh = event.target.closest("[data-refresh-insights]");
    if (refresh) { const root=refresh.closest("[data-insights-dashboard]"); if(root){root.dataset.loaded="false";void hydrateDashboard(root,true);} }
    const pageButton = event.target.closest("[data-link-page]");
    if (pageButton && !pageButton.disabled) {
      const root=pageButton.closest("[data-insights-dashboard]");
      if (root) {
        root.dataset.linkPage=pageButton.dataset.linkPage || "1";
        root.dataset.loaded="false";
        void hydrateDashboard(root,true);
      }
    }
    const action = event.target.closest("[data-link-action]");
    if (action) {
      const root=action.closest("[data-insights-dashboard]");
      const row=action.closest("[data-report-row]");
      const replacement=row?.querySelector("[data-report-url]")?.value || "";
      action.disabled=true;
      try { await window.SISIPCloud.resolveLinkReport(action.dataset.reportId,action.dataset.linkAction,replacement); root.dataset.loaded="false"; await hydrateDashboard(root,true); }
      catch(error){ action.disabled=false; window.alert(error?.message || "Laporan belum dapat diperbarui."); }
    }
    const insightsTab=event.target.closest('[data-studio-tab="insights"],[data-curator-studio-tab="analytics"]');
    if(insightsTab) setTimeout(()=>document.querySelectorAll("[data-insights-dashboard]").forEach((root)=>void hydrateDashboard(root,true)),0);
    const sourcePreset=event.target.closest("[data-campaign-source]");
    if(sourcePreset){const form=sourcePreset.closest("[data-campaign-builder]");if(form){form.elements.source.value=sourcePreset.dataset.campaignSource;form.elements.medium.value=sourcePreset.dataset.campaignSource==="newsletter"?"email":sourcePreset.dataset.campaignSource==="whatsapp"?"messaging":"social";}}
  }, true);

  document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const hit = event.target.closest?.("[data-chart-day-index]");
    if (!hit) return;
    const root = hit.closest("[data-insights-dashboard]");
    if (!root?._insightsState) return;
    const idx = Number(hit.dataset.chartDayIndex);
    if (root._insightsState.selectedIndex === idx) return;
    root._insightsState.selectedIndex = idx;
    renderChartRegion(root);
  });

  document.addEventListener("change", (event) => {
    const range = event.target.closest("[data-insights-days]");
    if (range) {
      const root=range.closest("[data-insights-dashboard]");
      root.dataset.days=range.value; root.dataset.loaded="false"; void hydrateDashboard(root,true);
      return;
    }
    const filter = event.target.closest("[data-link-inventory-filter]");
    if (filter) {
      const root=filter.closest("[data-insights-dashboard]");
      if (!root) return;
      if (filter.dataset.linkInventoryFilter === "status") root.dataset.linkStatus=filter.value;
      if (filter.dataset.linkInventoryFilter === "marketplace") root.dataset.linkMarketplace=filter.value;
      root.dataset.linkPage="1";
      root.dataset.loaded="false";
      void hydrateDashboard(root,true);
    }
  });

  document.addEventListener("input", (event) => {
    const query=event.target.closest("[data-link-inventory-query]");
    if (!query) return;
    const root=query.closest("[data-insights-dashboard]");
    if (!root) return;
    clearTimeout(inventorySearchTimer);
    inventorySearchTimer=setTimeout(() => {
      root.dataset.linkQuery=query.value;
      root.dataset.linkPage="1";
      root.dataset.loaded="false";
      void hydrateDashboard(root,true);
    }, 320);
  });

  document.addEventListener("toggle", (event) => {
    const inventory=event.target.closest?.("[data-link-inventory-disclosure]");
    const history=event.target.closest?.("[data-link-history-disclosure]");
    const section=event.target.closest?.("[data-insights-disclosure]");
    const details=inventory || history || section;
    const root=details?.closest("[data-insights-dashboard]");
    if (!root) return;
    if (inventory) root.dataset.linkInventoryOpen=String(inventory.open);
    if (history) root.dataset.linkHistoryOpen=String(history.open);
    if (section) {
      const key = section.dataset.insightsDisclosure;
      if (key === "perf") root.dataset.perfOpen = String(section.open);
      if (key === "campaign") root.dataset.campaignOpen = String(section.open);
      if (key === "links") root.dataset.linksOpen = String(section.open);
    }
  }, true);

  document.addEventListener("submit", async (event) => {
    const campaignForm=event.target.closest("[data-campaign-builder]");
    if(campaignForm){
      event.preventDefault(); const output=campaignForm.querySelector("[data-campaign-output]"); const status=campaignForm.querySelector("[data-campaign-status]");
      try{const value=buildCampaignUrl(campaignForm);output.value=value;await copyText(value);status.textContent="Link campaign dibuat dan disalin.";}
      catch(error){status.textContent=error?.message||"Link campaign belum dapat dibuat.";}
      return;
    }
    const form=event.target.closest("[data-link-report-form]");
    if(!form)return;
    event.preventDefault();
    const dialog=ensureReportDialog(); const status=form.querySelector("[data-report-status]"); const submit=form.querySelector("button[type=submit]");
    submit.disabled=true; status.textContent="Mengirim laporan…";
    try { await window.SISIPCloud.reportLink(dialog.dataset.targetType,dialog.dataset.targetId,new FormData(form).get("reason"),new FormData(form).get("message")); status.textContent="Laporan terkirim. Terima kasih."; form.reset(); setTimeout(()=>dialog.close(),700); }
    catch(error){ status.textContent=error?.message || "Masuk terlebih dahulu untuk mengirim laporan."; }
    finally { submit.disabled=false; }
  });

  window.COMOOTDInsights = { track };
  void track("page_view", "site", null, `page:${location.pathname}:${location.search}`);
  window.addEventListener("comootd:privacy-change", () => {
    if (window.COMOOTDPrivacy?.allowsAnalytics?.()) void track("page_view", "site", null, `consented-page:${location.pathname}:${location.search}`);
  });
  hydrateDynamicUi();
  new MutationObserver(hydrateDynamicUi).observe(document.documentElement, { childList:true, subtree:true });
})();
